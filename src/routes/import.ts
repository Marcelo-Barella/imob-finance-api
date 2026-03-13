import { Router } from "express";
import multer from "multer";
import * as XLSX from "xlsx";
import { parse } from "csv-parse/sync";
import { prisma } from "../lib/prisma";
import { apiKeyAuth } from "../middleware/auth";
import { notifyWebhooks } from "../lib/webhooks";

const upload = multer({ storage: multer.memoryStorage() });
export const importRouter = Router();

importRouter.use(apiKeyAuth);

function parseRow(row: Record<string, unknown>): { amount: number; description: string; date: Date; category?: string } | null {
  const amount = parseFloat(String(row.amount ?? row.valor ?? row.value ?? row.quantia ?? 0));
  const description = String(row.description ?? row.descricao ?? row.desc ?? "");
  const dateStr = String(row.date ?? row.data ?? row.dt ?? "");
  if (!amount || !description || !dateStr) return null;
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return null;
  const category = row.category ?? row.categoria ?? row.cat;
  return {
    amount,
    description,
    date,
    category: category != null ? String(category) : undefined,
  };
}

importRouter.post("/csv", upload.single("file"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }
  const type = (req.body.type || "entradas") as string;
  const content = req.file.buffer.toString("utf-8");
  const records = parse(content, { columns: true, skip_empty_lines: true }) as Record<string, unknown>[];
  const rows = records.map(parseRow).filter(Boolean) as { amount: number; description: string; date: Date; category?: string }[];
  let created = 0;
  for (const row of rows) {
    if (type === "entradas") {
      await prisma.entrada.create({
        data: { ...row, source: "csv_import" },
      });
    } else {
      await prisma.saida.create({ data: row });
    }
    created++;
  }
  await notifyWebhooks(type === "entradas" ? "entradas.imported" : "saidas.imported", { count: created });
  res.json({ imported: created, type });
});

importRouter.post("/excel", upload.single("file"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }
  const type = (req.body.type || "entradas") as string;
  const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const records = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];
  const rows = records.map(parseRow).filter(Boolean) as { amount: number; description: string; date: Date; category?: string }[];
  let created = 0;
  for (const row of rows) {
    if (type === "entradas") {
      await prisma.entrada.create({
        data: { ...row, source: "excel_import" },
      });
    } else {
      await prisma.saida.create({ data: row });
    }
    created++;
  }
  await notifyWebhooks(type === "entradas" ? "entradas.imported" : "saidas.imported", { count: created });
  res.json({ imported: created, type });
});

importRouter.post("/api", async (req, res) => {
  const { type, items } = req.body;
  if (!type || !Array.isArray(items)) {
    res.status(400).json({ error: "type and items array required" });
    return;
  }
  const valid = type === "entradas" ? "entradas" : "saidas";
  let created = 0;
  for (const item of items) {
    const row = parseRow(item);
    if (!row) continue;
    if (valid === "entradas") {
      await prisma.entrada.create({
        data: { ...row, source: "api_import" },
      });
    } else {
      await prisma.saida.create({ data: row });
    }
    created++;
  }
  await notifyWebhooks(valid === "entradas" ? "entradas.imported" : "saidas.imported", { count: created });
  res.json({ imported: created, type: valid });
});
