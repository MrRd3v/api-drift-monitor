import { Queue } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis(
  process.env.REDIS_URL || {
    host: "localhost",
    port: 6379,
    maxRetriesPerRequest: null,
  },
  process.env.REDIS_URL ? { maxRetriesPerRequest: null } : undefined
);

export const endpointScannerQueue = new Queue("endpoint-scanner", {
  connection,
});
