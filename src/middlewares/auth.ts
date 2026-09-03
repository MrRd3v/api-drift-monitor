import { Request, Response, NextFunction } from "express";

export function authenticateApiKey(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const apiKey = req.headers["x-api-key"];

  if (!apiKey || apiKey !== process.env.API_KEY_SECRET) {
    res.status(401).json({ error: "Acceso denegado: API Key inválida" });
    return;
  }

  next();
}
