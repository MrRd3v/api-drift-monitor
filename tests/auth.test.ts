import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Request, Response, NextFunction } from "express";
import { authenticateApiKey } from "../src/middlewares/auth";

describe("auth middleware - authenticateApiKey", () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;
  const originalEnv = process.env.API_KEY_SECRET;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.API_KEY_SECRET = "secret-123";
    req = {
      headers: {},
    };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    next = vi.fn();
  });

  afterEach(() => {
    process.env.API_KEY_SECRET = originalEnv;
  });

  it("should return 401 if x-api-key header is missing", () => {
    authenticateApiKey(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "Acceso denegado: API Key inválida" });
    expect(next).not.toHaveBeenCalled();
  });

  it("should return 401 if x-api-key header does not match API_KEY_SECRET", () => {
    req.headers = { "x-api-key": "wrong-secret" };

    authenticateApiKey(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "Acceso denegado: API Key inválida" });
    expect(next).not.toHaveBeenCalled();
  });

  it("should call next() if x-api-key header matches API_KEY_SECRET", () => {
    req.headers = { "x-api-key": "secret-123" };

    authenticateApiKey(req as Request, res as Response, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});
