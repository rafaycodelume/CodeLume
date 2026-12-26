import express from "express";
import { getDatabase, closeDatabase } from "./database.js";

const app = express();
app.disable("x-powered-by");

app.get("/", (_req, res) => res.json({ name: "CodeLume Backend", version: "1.0.0" }));
app.get("/health", async (_req, res) => {
  try {
    const db = await getDatabase();
    await db.command({ ping: 1 });
    res.json({ status: "ok" });
  } catch {
    res.status(503).json({ status: "unavailable" });
  }
});
app.get("/api/catalog", async (_req, res) => {
  try {
    const db = await getDatabase();
    const products = await db.collection("catalog").find({}, { projection: { _id: 0 } }).toArray();
    res.json({ products });
  } catch {
    res.status(503).json({ error: "Catalog unavailable" });
  }
});
const port = Number(process.env.PORT || 3001);
const server = app.listen(port, () => console.log("CodeLume Backend listening on port " + port));
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => server.close(async () => { await closeDatabase(); process.exit(0); }));
}
