import express from "express";
import cors from "cors";
import { webhookRouter } from "./routes/webhooks.js";
import { sentryRouter } from "./routes/sentry.js";
import { driftsRouter } from "./routes/drifts.js";
import * as dotenv from "dotenv";
import "./jobs/worker.js";

dotenv.config();

const app = express();

app.use(cors());

// Mount the Stripe webhook at /api/webhooks/stripe.
// (webhookRouter defines POST /stripe internally, so mounting it on /api/webhooks resolves to /api/webhooks/stripe)
app.use("/api/webhooks", webhookRouter);

// Since webhookRouter handles raw requests on its own for Stripe signature validation,
// we apply express.json() for other routes after mounting Stripe webhooks.
app.use(express.json());

// Mount the drifts router at /api/drifts.
app.use("/api/drifts", driftsRouter);

// Mount the Sentry webhook at /sentry-webhook.
// (sentryRouter defines POST /sentry-webhook, so mounting it on root resolves to /sentry-webhook)
app.use(sentryRouter);

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server is running and listening on port ${port}`);
});

export default app;
