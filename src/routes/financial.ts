import { Router } from "express";
import { prisma } from "../lib/prisma";
import { apiKeyAuth } from "../middleware/auth";

export const financialRouter = Router();

financialRouter.use(apiKeyAuth);

financialRouter.get("/summary", async (_req, res) => {
  const [entradasAgg, saidasAgg] = await Promise.all([
    prisma.entrada.aggregate({ _sum: { amount: true } }),
    prisma.saida.aggregate({ _sum: { amount: true } }),
  ]);
  const totalEntradas = entradasAgg._sum.amount ?? 0;
  const totalSaidas = saidasAgg._sum.amount ?? 0;
  res.json({
    totalEntradas,
    totalSaidas,
    balance: totalEntradas - totalSaidas,
  });
});

financialRouter.get("/by-category", async (req, res) => {
  const type = req.query.type as string;
  if (type === "entradas") {
    const rows = await prisma.entrada.groupBy({
      by: ["category"],
      _sum: { amount: true },
      where: { category: { not: null } },
    });
    res.json(rows.map((r) => ({ category: r.category, total: r._sum.amount ?? 0 })));
  } else if (type === "saidas") {
    const rows = await prisma.saida.groupBy({
      by: ["category"],
      _sum: { amount: true },
      where: { category: { not: null } },
    });
    res.json(rows.map((r) => ({ category: r.category, total: r._sum.amount ?? 0 })));
  } else {
    res.status(400).json({ error: "type must be entradas or saidas" });
  }
});
