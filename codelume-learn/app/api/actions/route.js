import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { SQL_PAGES } from "../../../lib/sql-lessons";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const collections = new Set(["codelume_products", "codelume_waitlist", "codelume_access", "codelume_state"]);
let db;
function database() {
  if (!db) {
    const dir = join(process.cwd(), ".data");
    mkdirSync(dir, { recursive: true });
    db = new DatabaseSync(process.env.CODELUME_DATABASE === ":memory:" ? ":memory:" : join(dir, "learn.sqlite"));
    db.exec("PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, collection TEXT NOT NULL, owner TEXT NOT NULL, value TEXT NOT NULL, created INTEGER NOT NULL)");
  }
  return db;
}
function authorized(token) {
  const expected = process.env.CODELUME_ADMIN_TOKEN;
  if (!expected || !token) return false;
  const a = Buffer.from(token), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
const fail = (error, status = 400) => NextResponse.json({ error }, { status });
export async function POST(request) {
  const owner = request.headers.get("x-client-id") || "";
  const token = request.headers.get("x-admin-token") || "";
  const admin = authorized(token);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(owner)) return fail("Invalid client session.", 401);
  if (token && !admin) return fail("Invalid admin token.", 401);
  let body;
  try { body = await request.json(); } catch { return fail("Invalid request."); }
  const { action, args } = body || {};
  if (action === "lessons.get") {
    try {
      const rows = database().prepare("SELECT value FROM records WHERE collection = 'codelume_access' AND owner = ?").all(owner);
      const approved = rows.some(r => {
        const value = JSON.parse(r.value);
        return value.productId === "sql-interview" && value.status === "Approved";
      });
      return approved ? NextResponse.json({ data: { pages: SQL_PAGES } }) : fail("Full access has not been approved.", 403);
    } catch { return fail("Storage is unavailable.", 500); }
  }
  if (action === "access.approve") {
    if (!admin) return fail("Admin access required.", 403);
    try {
      const store = database();
      const row = store.prepare("SELECT value FROM records WHERE id = ? AND collection = 'codelume_access'").get(String(args?.id || ""));
      if (!row) return fail("Request not found.", 404);
      const value = { ...JSON.parse(row.value), status: "Approved" };
      store.prepare("UPDATE records SET value = ? WHERE id = ?").run(JSON.stringify(value), String(args.id));
      return NextResponse.json({ data: { id: args.id, value } });
    } catch { return fail("Storage is unavailable.", 500); }
  }
  if (!args || !collections.has(args.collection)) return fail("Unknown collection.");
  const { collection } = args;
  try {
    const store = database();
    if (action === "records.list") {
      const rows = collection === "codelume_products" || (admin && collection !== "codelume_state")
        ? store.prepare("SELECT id, value FROM records WHERE collection = ? ORDER BY created").all(collection)
        : store.prepare("SELECT id, value FROM records WHERE collection = ? AND owner = ? ORDER BY created").all(collection, owner);
      return NextResponse.json({ data: { records: rows.map(r => ({ id: r.id, value: JSON.parse(r.value) })) } });
    }
    if (!args.value || typeof args.value !== "object" || Array.isArray(args.value) || JSON.stringify(args.value).length > 16000) return fail("Invalid record.");
    if (collection === "codelume_products" && !admin) return fail("Admin access required.", 403);
    const value = args.value;
    if (collection === "codelume_access" && (!value.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email || "") || !value.txId?.trim())) return fail("Enter a valid name, email and transaction ID.");
    if (collection === "codelume_access") value.status = "Pending Approval";
    if (action === "records.create") {
      const id = randomUUID();
      store.prepare("INSERT INTO records VALUES (?, ?, ?, ?, ?)").run(id, collection, owner, JSON.stringify(value), Date.now());
      return NextResponse.json({ data: { id, value } });
    }
    if (action === "records.replace" && collection === "codelume_state") {
      const result = store.prepare("UPDATE records SET value = ? WHERE id = ? AND collection = ? AND owner = ?").run(JSON.stringify(value), String(args.id), collection, owner);
      if (!result.changes) return fail("Record not found.", 404);
      return NextResponse.json({ data: { id: args.id, value } });
    }
    return fail("Unsupported action.");
  } catch {
    return fail("Storage is unavailable. Please try again.", 500);
  }
}
