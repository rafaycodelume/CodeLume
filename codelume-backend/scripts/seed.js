import { readFile } from "node:fs/promises";
import { getDatabase, closeDatabase } from "../src/database.js";

const pages = JSON.parse(await readFile(new URL("../data/sql-preview.json", import.meta.url), "utf8"));
const db = await getDatabase();
try {
  await db.collection("catalog").updateOne(
    { id: "sql-codex" },
    { $setOnInsert: { id: "sql-codex", title: "SQL Codex", price: 7, currency: "USDT", pagesCount: 40, previewPages: 3, status: "available" } },
    { upsert: true }
  );
  for (const page of pages) {
    await db.collection("lesson_previews").updateOne(
      { productId: "sql-codex", number: page.number },
      { $setOnInsert: { ...page, productId: "sql-codex" } }, { upsert: true }
    );
  }
  console.log("Public catalog and free previews seeded.");
} finally {
  await closeDatabase();
}
