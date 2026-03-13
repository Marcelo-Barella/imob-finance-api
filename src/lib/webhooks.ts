import { prisma } from "./prisma";
import crypto from "crypto";

export async function notifyWebhooks(event: string, payload: unknown): Promise<void> {
  const webhooks = await prisma.webhook.findMany({
    where: { active: true, events: { contains: event } },
  });
  for (const wh of webhooks) {
    const body = JSON.stringify({ event, payload, timestamp: new Date().toISOString() });
    const signature = wh.secret
      ? crypto.createHmac("sha256", wh.secret).update(body).digest("hex")
      : null;
    fetch(wh.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Event": event,
        ...(signature && { "X-Webhook-Signature": signature }),
      },
      body,
    }).catch(() => {});
  }
}
