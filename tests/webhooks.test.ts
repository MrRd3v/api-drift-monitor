import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";

const { constructEventMock, prismaUserMock } = vi.hoisted(() => ({
  constructEventMock: vi.fn(),
  prismaUserMock: {
    updateMany: vi.fn(),
  },
}));

vi.mock("stripe", () => {
  return {
    default: class {
      webhooks = {
        constructEvent: constructEventMock,
      };
    },
  };
});

vi.mock("@prisma/client", () => ({
  PrismaClient: class {
    user = prismaUserMock;
  },
}));

import { webhookRouter } from "../src/routes/webhooks";

const app = express();
app.use(express.json());
app.use(webhookRouter);

describe("Stripe Webhook route - POST /stripe", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_secret";
  });

  it("should return 400 if Stripe signature header is missing", async () => {
    const res = await request(app)
      .post("/stripe")
      .send({});

    expect(res.status).toBe(400);
    expect(res.text).toContain("Webhook Secret or Signature missing");
  });

  it("should return 400 if constructEvent throws an error (invalid signature)", async () => {
    constructEventMock.mockImplementation(() => {
      throw new Error("Invalid signature");
    });

    const res = await request(app)
      .post("/stripe")
      .set("stripe-signature", "invalid_sig")
      .send({});

    expect(res.status).toBe(400);
    expect(res.text).toContain("Webhook Error: Invalid signature");
  });

  it("should process customer.subscription.updated and update subscriptionTier to PRO", async () => {
    const mockEvent = {
      type: "customer.subscription.updated",
      data: {
        object: {
          customer: "cus_12345",
          status: "active",
        },
      },
    };

    constructEventMock.mockReturnValue(mockEvent);
    prismaUserMock.updateMany.mockResolvedValue({ count: 1 });

    const res = await request(app)
      .post("/stripe")
      .set("stripe-signature", "valid_sig")
      .send(mockEvent);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ received: true });
    expect(prismaUserMock.updateMany).toHaveBeenCalledWith({
      where: { stripeCustomerId: "cus_12345" },
      data: { subscriptionTier: "PRO" },
    });
  });

  it("should process customer.subscription.deleted and update subscriptionTier to FREE", async () => {
    const mockEvent = {
      type: "customer.subscription.deleted",
      data: {
        object: {
          customer: "cus_12345",
          status: "canceled",
        },
      },
    };

    constructEventMock.mockReturnValue(mockEvent);
    prismaUserMock.updateMany.mockResolvedValue({ count: 1 });

    const res = await request(app)
      .post("/stripe")
      .set("stripe-signature", "valid_sig")
      .send(mockEvent);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ received: true });
    expect(prismaUserMock.updateMany).toHaveBeenCalledWith({
      where: { stripeCustomerId: "cus_12345" },
      data: { subscriptionTier: "FREE" },
    });
  });
});
