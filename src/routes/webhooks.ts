import express, { Request, Response, Router } from "express";
import Stripe from "stripe";
import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2023-10-16" as any,
});

export const webhookRouter = Router();

webhookRouter.post(
  "/stripe",
  express.raw({ type: "application/json" }),
  async (req: Request, res: Response): Promise<void> => {
    const sig = req.headers["stripe-signature"];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";

    if (!sig || !webhookSecret) {
      res.status(400).send("Webhook Secret or Signature missing");
      return;
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        webhookSecret
      );
    } catch (err: any) {
      res.status(400).send(`Webhook Error: ${err.message}`);
      return;
    }

    try {
      switch (event.type) {
        case "customer.subscription.updated": {
          const subscription = event.data.object as Stripe.Subscription;
          const stripeCustomerId = typeof subscription.customer === "string" 
            ? subscription.customer 
            : subscription.customer.id;

          const isCanceled = subscription.status === "canceled" || subscription.status === "unpaid";
          const tier = isCanceled ? "FREE" : (subscription.metadata?.tier || "PRO");

          await prisma.user.updateMany({
            where: { stripeCustomerId },
            data: { subscriptionTier: tier },
          });
          break;
        }

        case "customer.subscription.deleted": {
          const subscription = event.data.object as Stripe.Subscription;
          const stripeCustomerId = typeof subscription.customer === "string" 
            ? subscription.customer 
            : subscription.customer.id;

          await prisma.user.updateMany({
            where: { stripeCustomerId },
            data: { subscriptionTier: "FREE" },
          });
          break;
        }

        default:
          break;
      }

      res.status(200).json({ received: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
);
