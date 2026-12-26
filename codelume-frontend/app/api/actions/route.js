import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { SQL_PAGES } from "../../../lib/sql-lessons";
import { listRecords, getRecord, createRecord, updateRecord } from "../../../lib/records";
import { getSession, SESSION_COOKIE, sameOrigin } from "../../../lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const collections = new Set(["codelume_products", "codelume_waitlist", "codelume_access", "codelume_state"]);
function authorized(token) {
  const expected = process.env.CODELUME_ADMIN_TOKEN;
  if (!expected || !token) return false;
  const a = Buffer.from(token), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
const fail = (error, status = 400) => NextResponse.json({ error }, { status });
const success = data => NextResponse.json({ data });

export async function POST(request) {
  let owner = request.headers.get("x-client-id") || "";
  const token = request.headers.get("x-admin-token") || "";
  const admin = authorized(token);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(owner)) return fail("Invalid client session.", 401);
  if (token && !admin) return fail("Invalid admin token.", 401);
  let body;
  try { body = await request.json(); } catch { return fail("Invalid request."); }
  const { action, args } = body || {};
  try {
    const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;
    let session = null;
    if (sessionToken) {
      if (!sameOrigin(request)) return fail("Invalid request origin.", 403);
      session = await getSession(sessionToken);
      if (!session) return fail("Your session expired. Please sign in again.", 401);
      owner = "user:" + session.id;
    }
    if (action === "lessons.get") {
      const records = await listRecords("codelume_access", owner);
      const approved = records.some(r => r.value.productId === "sql-interview" && r.value.status === "Approved");
      return approved ? success({ pages: SQL_PAGES }) : fail("Full access has not been approved.", 403);
    }
    if (action === "access.approve") {
      if (!admin) return fail("Admin access required.", 403);
      const record = await getRecord("codelume_access", String(args?.id || ""));
      if (!record) return fail("Request not found.", 404);
      const updated = await updateRecord("codelume_access", record.id, { ...record.value, status: "Approved" });
      return success({ id: updated.id, value: updated.value });
    }
    if (!args || !collections.has(args.collection)) return fail("Unknown collection.");
    const { collection } = args;
    if (action === "records.list") {
      const all = collection === "codelume_products" || (admin && collection !== "codelume_state");
      const records = await listRecords(collection, all ? null : owner);
      return success({ records: records.map(({ id, value }) => ({ id, value })) });
    }
    if (!args.value || typeof args.value !== "object" || Array.isArray(args.value) || JSON.stringify(args.value).length > 16000) return fail("Invalid record.");
    if (collection === "codelume_products" && !admin) return fail("Admin access required.", 403);
    const value = { ...args.value };
    if (collection === "codelume_access") {
      if (action === "records.create" && !session) return fail("Sign in to request access.", 401);
      if (typeof value.name !== "string" || !value.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email || "") || typeof value.txId !== "string" || !value.txId.trim()) return fail("Enter a valid name, email and transaction ID.");
      if (session) value.email = session.email;
      value.status = "Pending Approval";
    }
    if (action === "records.create") {
      const record = await createRecord(collection, owner, value);
      return success({ id: record.id, value: record.value });
    }
    if (action === "records.replace" && collection === "codelume_state") {
      const record = await updateRecord(collection, String(args.id), value, owner);
      return record ? success({ id: record.id, value }) : fail("Record not found.", 404);
    }
    return fail("Unsupported action.");
  } catch {
    return fail("Storage is unavailable. Please try again.", 503);
  }
}
