import { Router } from "express";
import { prisma } from "../lib/prisma";
import { apiKeyAuth } from "../middleware/auth";
import { notifyWebhooks } from "../lib/webhooks";

export const saidasRouter = Router();

saidasRouter.use(apiKeyAuth);

saidasRouter.get("/", async (_req, res) => {
  const saidas = await prisma.saida.findMany({ orderBy: { date: "desc" } });
  res.json(saidas);
});

saidasRouter.get("/:id", async (req, res) => {
  const saida = await prisma.saida.findUnique({
    where: { id: req.params.id },
  });
  if (!saida) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(saida);
});

saidasRouter.post("/", async (req, res) => {
  const { amount, description, date, category } = req.body;
  if (!amount || !description || !date) {
    res.status(400).json({ error: "amount, description, date required" });
    return;
  }
  const saida = await prisma.saida.create({
    data: {
      amount: parseFloat(amount),
      description,
      date: new Date(date),
      category: category || null,
    },
  });
  notifyWebhooks("saida.created", saida).catch(() => {});
  res.status(201).json(saida);
});

saidasRouter.put("/:id", async (req, res) => {
  const { amount, description, date, category } = req.body;
  const saida = await prisma.saida.update({
    where: { id: req.params.id },
    data: {
      ...(amount != null && { amount: parseFloat(amount) }),
      ...(description != null && { description }),
      ...(date != null && { date: new Date(date) }),
      ...(category != null && { category }),
    },
  }).catch(() => null);
  if (!saida) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(saida);
});

saidasRouter.delete("/:id", async (req, res) => {
  await prisma.saida.delete({ where: { id: req.params.id } }).catch(() => null);
  res.status(204).send();
});
