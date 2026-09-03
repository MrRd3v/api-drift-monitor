import { Worker, Job } from "bullmq";
import { PrismaClient } from "@prisma/client";
import { compareSchemas } from "../services/diffEngine.js";
import { analyzeSchemaDiff } from "../services/aiAnalyzer.js";
import IORedis from "ioredis";
import crypto from "crypto";

const prisma = new PrismaClient();
const connection = new IORedis(
  process.env.REDIS_URL || {
    host: "localhost",
    port: 6379,
    maxRetriesPerRequest: null,
  },
  process.env.REDIS_URL ? { maxRetriesPerRequest: null } : undefined
);

export const endpointWorker = new Worker(
  "endpoint-scanner",
  async (job: Job) => {
    try {
      let endpointId = job.data.endpointId;

      let endpoint = endpointId ? await prisma.endpoint.findUnique({
        where: { id: endpointId },
      }) : null;

      if (!endpoint) {
        let testUser = await prisma.user.findFirst();
        if (!testUser) {
          testUser = await prisma.user.create({
            data: {
              email: "test@example.com",
              apiKey: "test-api-key-" + Date.now(),
            },
          });
        }
        endpoint = await prisma.endpoint.create({
          data: {
            userId: testUser.id,
            url: "http://example.com/api",
            method: "GET",
          },
        });
        endpointId = endpoint.id;
      }

      const dummyResponse = job.data.esquemaV2 || job.data.dummyResponse || {
        id: 1,
        name: "Test User",
        email: "test@example.com",
        status: "active"
      };

      const lastSnapshot = await prisma.schemaSnapshot.findFirst({
        where: { endpointId },
        orderBy: { createdAt: "desc" },
      });

      const oldSchema = lastSnapshot?.schemaDefinition
        ? JSON.parse(lastSnapshot.schemaDefinition)
        : (job.data.esquemaV1 || {});

      const diff = compareSchemas(oldSchema, dummyResponse);

      let aiAnalysis = null;
      if (diff.hasChanges) {
        aiAnalysis = await analyzeSchemaDiff(diff);
      }

      const payloadHash = crypto
        .createHash("sha256")
        .update(JSON.stringify(dummyResponse))
        .digest("hex");

      await prisma.schemaSnapshot.create({
        data: {
          endpointId,
          payloadHash,
          schemaDefinition: JSON.stringify(dummyResponse),
          analysis: aiAnalysis ? JSON.stringify(aiAnalysis) : null,
        },
      });

      console.log('✅ Drift guardado en BD');
      return { success: true, changed: diff.hasChanges };
    } catch (error: any) {
      console.error('❌ Error en Worker:', error);
      throw error;
    }
  },
  { connection }
);
