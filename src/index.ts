import "dotenv/config";
import express from "express";
import { entradasRouter } from "./routes/entradas";
import { saidasRouter } from "./routes/saidas";
import { importRouter } from "./routes/import";
import { webhooksRouter } from "./routes/webhooks";
import { apiKeysRouter } from "./routes/api-keys";
import { financialRouter } from "./routes/financial";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.use("/api/entradas", entradasRouter);
app.use("/api/saidas", saidasRouter);
app.use("/api/import", importRouter);
app.use("/api/webhooks", webhooksRouter);
app.use("/api/api-keys", apiKeysRouter);
app.use("/api/financial", financialRouter);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

export default app;
