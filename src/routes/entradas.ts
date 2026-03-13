import { Router } from "express";
import { prisma } from "../lib/prisma";
import { apiKeyAuth } from "../middleware/auth";
import { notifyWebhooks } from "../lib/webhooks";

export const entradasRouter = Router();

entradasRouter.use(apiKeyAuth);

entradasRouter.get("/", async (_req, res) => {
  const entradas = await prisma.entrada.findMany({ orderBy: { date: "desc" } });
  res.json(entradas);
});

entradasRouter.get("/:id", async (req, res) => {
  const entrada = await prisma.entrada.findUnique({
    where: { id: req.params.id },
  });
  if (!entrada) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(entrada);
});

entradasRouter.post("/", async (req, res) => {
  const { amount, description, date, category, source } = req.body;
  if (!amount || !description || !date) {
    res.status(400).json({ error: "amount, description, date required" });
    return;
  }
  const entrada = await prisma.entrada.create({
    data: {
      amount: parseFloat(amount),
      description,
      date: new Date(date),
      category: category || null,
      source: source || null,
    },
  });
  notifyWebhooks("entrada.created", entrada).catch(() => {});
  res.status(201).json(entrada);
});

entradasRouter.put("/:id", async (req, res) => {
  const { amount, description, date, category, source } = req.body;
  const entrada = await prisma.entrada.update({
    where: { id: req.params.id },
    data: {
      ...(amount != null && { amount: parseFloat(amount) }),
      ...(description != null && { description }),
      ...(date != null && { date: new Date(date) }),
      ...(category != null && { category }),
      ...(source != null && { source }),
    },
  }).catch(() => null);
  if (!entrada) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(entrada);
});

entradasRouter.delete("/:id", async (req, res) => {
  await prisma.entrada.delete({ where: { id: req.params.id } }).catch(() => null);
  res.status(204).send();
});
