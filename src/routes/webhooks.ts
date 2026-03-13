import { Router } from "express";
import { prisma } from "../lib/prisma";
import { apiKeyAuth } from "../middleware/auth";
import crypto from "crypto";

export const webhooksRouter = Router();

webhooksRouter.use(apiKeyAuth);

webhooksRouter.get("/", async (_req, res) => {
  const webhooks = await prisma.webhook.findMany();
  res.json(webhooks.map((w) => ({ ...w, secret: undefined })));
});

webhooksRouter.post("/", async (req, res) => {
  const { url, events, secret } = req.body;
  if (!url || !events) {
    res.status(400).json({ error: "url and events required" });
    return;
  }
  const eventsStr = Array.isArray(events) ? events.join(",") : String(events);
  const webhook = await prisma.webhook.create({
    data: {
      url,
      events: eventsStr,
      secret: secret || null,
    },
  });
  res.status(201).json({ ...webhook, secret: webhook.secret ? "***" : undefined });
});

webhooksRouter.patch("/:id", async (req, res) => {
  const { url, events, secret, active } = req.body;
  const webhook = await prisma.webhook.update({
    where: { id: req.params.id },
    data: {
      ...(url != null && { url }),
      ...(events != null && { events: Array.isArray(events) ? events.join(",") : String(events) }),
      ...(secret != null && { secret }),
      ...(active != null && { active }),
    },
  }).catch(() => null);
  if (!webhook) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json({ ...webhook, secret: webhook.secret ? "***" : undefined });
});

webhooksRouter.delete("/:id", async (req, res) => {
  await prisma.webhook.delete({ where: { id: req.params.id } }).catch(() => null);
  res.status(204).send();
});
