import { describe, it, expect, vi, beforeEach } from "vitest";
import { analyzeSchemaDiff } from "../src/services/aiAnalyzer";

// Mock the Gemini SDK
vi.mock("@google/generative-ai", () => {
  const generateContentMock = vi.fn().mockResolvedValue({
    response: {
      text: () => JSON.stringify({
        severity: "BREAKING",
        summary: "Detected breaking changes in schema",
        recommendedAction: "Update client models immediately"
      })
    }
  });

  const getGenerativeModelMock = vi.fn().mockReturnValue({
    generateContent: generateContentMock
  });

  // Use a class to satisfy 'new GoogleGenerativeAI'
  return {
    GoogleGenerativeAI: class {
      getGenerativeModel = getGenerativeModelMock;
    }
  };
});

describe("aiAnalyzer - analyzeSchemaDiff", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should correctly process a diff and return the expected AI analysis structure", async () => {
    const mockDiff = {
      hasChanges: true,
      addedFields: [],
      removedFields: ["user.password"],
      typeChanges: [
        { path: "id", oldType: "number", newType: "string" }
      ]
    };

    const analysis = await analyzeSchemaDiff(mockDiff);

    // Verify structure
    expect(analysis).toHaveProperty("severity");
    expect(analysis).toHaveProperty("summary");
    expect(analysis).toHaveProperty("recommendedAction");

    // Verify specific mock data
    expect(analysis.severity).toBe("BREAKING");
    expect(analysis.summary).toBe("Detected breaking changes in schema");
    expect(typeof analysis.recommendedAction).toBe("string");
  });
});
