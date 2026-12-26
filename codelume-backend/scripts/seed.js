import { getDatabase, closeDatabase } from "../src/database.js";

const db = await getDatabase();
try {
  await db.collection("catalog").updateOne(
    { id: "sql-codex" },
    {
      $setOnInsert: { id: "sql-codex", title: "SQL Codex", price: 7, currency: "USDT", pagesCount: 40, status: "available" },
      $set: { previewPages: 0 }
    },
    { upsert: true }
  );
  console.log("Catalog seeded.");
} finally {
  await closeDatabase();
}
