import * as Sentry from "@sentry/node";
import * as dotenv from "dotenv";

dotenv.config();

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0,
});

export function captureException(error: Error): string {
  const eventId = Sentry.captureException(error);
  return typeof eventId === "string" ? eventId : String(eventId || "");
}
