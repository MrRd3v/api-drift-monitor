import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";

const { sentryNodeMock, fsPromisesMock } = vi.hoisted(() => ({
  sentryNodeMock: {
    init: vi.fn(),
    captureException: vi.fn().mockReturnValue("mock-event-id-123"),
  },
  fsPromisesMock: {
    writeFile: vi.fn().mockResolvedValue(undefined),
  },
}));

vi.mock("@sentry/node", () => sentryNodeMock);
vi.mock("fs/promises", () => fsPromisesMock);

import { captureException } from "../src/services/sentry";
import { sentryRouter } from "../src/routes/sentry";

const app = express();
app.use(express.json());
app.use(sentryRouter);

describe("Sentry Service and Webhook Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("captureException should correctly call Sentry SDK and return eventId", () => {
    const error = new Error("Sentry test error");
    const eventId = captureException(error);

    expect(sentryNodeMock.captureException).toHaveBeenCalledWith(error);
    expect(eventId).toBe("mock-event-id-123");
  });

  it("POST /sentry-webhook should parse alert JSON, extract details, and save to latest_crash.json", async () => {
    const mockSentryPayload = {
      event: {
        title: "Database connection failed",
        culprit: "src/jobs/worker.ts",
        exception: {
          values: [
            {
              type: "Error",
              value: "Connection timed out",
              stacktrace: {
                frames: [
                  {
                    filename: "src/jobs/worker.ts",
                    function: "process",
                    lineno: 42,
                  },
                ],
              },
            },
          ],
        },
      },
    };

    const res = await request(app)
      .post("/sentry-webhook")
      .send(mockSentryPayload);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, fileWritten: true });
    
    expect(fsPromisesMock.writeFile).toHaveBeenCalledWith(
      expect.stringContaining("latest_crash.json"),
      expect.stringContaining("src/jobs/worker.ts"),
      "utf-8"
    );

    // Verify extracted values are formatted inside written content
    const writeCallArg = fsPromisesMock.writeFile.mock.calls[0][1] as string;
    const writtenData = JSON.parse(writeCallArg);
    expect(writtenData.title).toBe("Database connection failed");
    expect(writtenData.file).toBe("src/jobs/worker.ts");
    expect(writtenData.line).toBe(42);
    expect(writtenData.function).toBe("process");
  });
});
