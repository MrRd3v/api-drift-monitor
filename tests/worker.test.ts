import { describe, it, expect, vi, beforeEach } from "vitest";

const { prismaMock, workerState } = vi.hoisted(() => {
  return {
    prismaMock: {
      endpoint: {
        findUnique: vi.fn(),
      },
      schemaSnapshot: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
    },
    workerState: {
      processor: null as any,
    }
  };
});

vi.mock("@prisma/client", () => ({
  PrismaClient: class {
    endpoint = prismaMock.endpoint;
    schemaSnapshot = prismaMock.schemaSnapshot;
  },
}));

// Mock de dependencias externas
vi.mock("bullmq", () => ({
  Queue: vi.fn(),
  Worker: class {
    constructor(name: string, processor: any) {
      workerState.processor = processor;
    }
  },
}));

vi.mock("ioredis", () => ({
  default: class {
    on = vi.fn();
  },
}));

// Mock de nuestros servicios
vi.mock("../src/services/diffEngine", () => ({
  compareSchemas: vi.fn(),
}));

vi.mock("../src/services/aiAnalyzer", () => ({
  analyzeSchemaDiff: vi.fn(),
}));

// Importamos para disparar la creación del worker
import "../src/jobs/worker";
import { compareSchemas } from "../src/services/diffEngine";
import { analyzeSchemaDiff } from "../src/services/aiAnalyzer";

describe("Worker - endpoint-scanner", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should process a job, detect changes and save analysis", async () => {
    const endpointId = "uuid-123";
    
    prismaMock.endpoint.findUnique.mockResolvedValue({
      id: endpointId,
      url: "http://example.com",
    });

    prismaMock.schemaSnapshot.findFirst.mockResolvedValue(null);

    (compareSchemas as any).mockReturnValue({
      hasChanges: true,
      addedFields: ["status"],
      removedFields: [],
      typeChanges: []
    });

    (analyzeSchemaDiff as any).mockReturnValue({
      severity: "NON_BREAKING",
      summary: "Field added",
      recommendedAction: "None"
    });

    const mockJob = {
      data: { endpointId },
      id: "job-1"
    } as any;

    expect(workerState.processor).toBeDefined();
    const result = await workerState.processor(mockJob);

    expect(result.success).toBe(true);
    expect(result.changed).toBe(true);
    expect(prismaMock.schemaSnapshot.create).toHaveBeenCalled();
  });
});
