import { Router } from "express";
import { prisma } from "../lib/prisma";
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";

export const apiKeysRouter = Router();

apiKeysRouter.get("/", async (_req, res) => {
  const keys = await prisma.apiKey.findMany({
    select: { id: true, name: true, createdAt: true },
  });
  res.json(keys);
});

apiKeysRouter.post("/", async (req, res) => {
  const { name } = req.body;
  if (!name) {
    res.status(400).json({ error: "name required" });
    return;
  }
  const rawKey = `imob_${uuidv4().replace(/-/g, "")}`;
  const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");
  await prisma.apiKey.create({
    data: { name, keyHash },
  });
  res.status(201).json({ key: rawKey, name, warning: "Store the key securely; it will not be shown again" });
});

apiKeysRouter.delete("/:id", async (req, res) => {
  await prisma.apiKey.delete({ where: { id: req.params.id } }).catch(() => null);
  res.status(204).send();
});
