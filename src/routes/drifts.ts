import { Request, Response, Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateApiKey } from "../middlewares/auth";

const prisma = new PrismaClient();
export const driftsRouter = Router();

driftsRouter.get("/", authenticateApiKey, async (req: Request, res: Response): Promise<void> => {
  try {
    const snapshots = await prisma.schemaSnapshot.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        endpoint: true
      }
    });
    res.status(200).json(snapshots);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
