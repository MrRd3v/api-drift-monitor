import { Request, Response, Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateApiKey } from "../middlewares/auth";

const prisma = new PrismaClient();
export const driftsRouter = Router();

driftsRouter.get("/", authenticateApiKey, async (req: Request, res: Response): Promise<void> => {
  try {
    const snapshots = await prisma.schemaSnapshot.findMany({
      orderBy: { createdAt: "desc" },
    });
    const snapshotsWithEndpoint = await Promise.all(
      snapshots.map(async (snapshot) => {
        const endpoint = await prisma.endpoint.findUnique({
          where: { id: snapshot.endpointId },
        });
        return { ...snapshot, endpoint };
      })
    );
    res.status(200).json(snapshotsWithEndpoint);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
