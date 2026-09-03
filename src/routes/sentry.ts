import { Request, Response, Router } from "express";
import * as fs from "fs/promises";
import * as path from "path";

export const sentryRouter = Router();

sentryRouter.post("/sentry-webhook", async (req: Request, res: Response): Promise<void> => {
  try {
    const event = req.body?.event || req.body;
    
    // Extract info from Sentry webhook payload structure
    const title = event?.title || event?.message || "Unknown Error";
    const exception = event?.exception?.values?.[0] || event?.exception || {};
    const stacktrace = exception?.stacktrace || {};
    const frames = stacktrace?.frames || [];
    const latestFrame = frames[frames.length - 1] || {};

    const errorInfo = {
      title,
      message: exception?.value || title,
      file: latestFrame?.filename || event?.culprit || "unknown_file.ts",
      line: latestFrame?.lineno || 0,
      function: latestFrame?.function || "anonymous",
      stacktrace: frames.length > 0 ? frames : (event?.culprit ? [{ filename: event.culprit }] : []),
      timestamp: new Date().toISOString(),
    };

    const filePath = path.join(process.cwd(), "latest_crash.json");
    await fs.writeFile(filePath, JSON.stringify(errorInfo, null, 2), "utf-8");

    res.status(200).json({ success: true, fileWritten: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
