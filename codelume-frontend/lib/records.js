import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

let sqlite;
export function localDatabase() {
  if (!sqlite) {
    const memory = process.env.CODELUME_DATABASE === ":memory:";
    if (!memory) mkdirSync(join(process.cwd(), ".data"), { recursive: true });
    sqlite = new DatabaseSync(memory ? ":memory:" : join(process.cwd(), ".data", "learn.sqlite"));
    sqlite.exec("PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, collection TEXT NOT NULL, owner TEXT NOT NULL, value TEXT NOT NULL, created INTEGER NOT NULL)");
  }
  return sqlite;
}

function redisConfig() {
  return {
    url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
  };
}
export function useRedis() {
  const { url, token } = redisConfig();
  if (url && token) return true;
  if (process.env.VERCEL || url || token) throw new Error("Configure the Redis REST URL and token.");
  return false;
}
export async function redis(command, transaction = false) {
  const { url, token } = redisConfig();
  const response = await fetch(url.replace(/\/$/, "") + (transaction ? "/multi-exec" : ""), {
    method: "POST", cache: "no-store",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(command), signal: AbortSignal.timeout(10000)
  });
  const data = await response.json();
  if (!response.ok || data.error || (Array.isArray(data) && data.some(item => item.error))) {
    throw new Error("Redis request failed.");
  }
  return transaction ? data.map(item => item.result) : data.result;
}
const key = (collection, owner) => `codelume:records:${collection}${owner ? `:${owner}` : ""}`;
const decode = value => typeof value === "string" ? JSON.parse(value) : value;

export async function listRecords(collection, owner = null) {
  if (useRedis()) {
    const result = await redis(["HGETALL", key(collection, owner)]);
    const values = Array.isArray(result)
      ? result.filter((_, i) => i % 2 === 1).map(decode)
      : Object.values(result || {}).map(decode);
    return values.sort((a, b) => a.created - b.created);
  }
  const db = localDatabase();
  const rows = owner
    ? db.prepare("SELECT * FROM records WHERE collection = ? AND owner = ? ORDER BY created").all(collection, owner)
    : db.prepare("SELECT * FROM records WHERE collection = ? ORDER BY created").all(collection);
  return rows.map(row => ({ ...row, value: JSON.parse(row.value) }));
}

export async function getRecord(collection, id) {
  if (useRedis()) {
    const value = await redis(["HGET", key(collection), id]);
    return value ? decode(value) : null;
  }
  const row = localDatabase().prepare("SELECT * FROM records WHERE collection = ? AND id = ?").get(collection, id);
  return row ? { ...row, value: JSON.parse(row.value) } : null;
}

async function save(collection, record, create) {
  if (useRedis()) {
    const encoded = JSON.stringify(record);
    await redis([
      ["HSET", key(collection), record.id, encoded],
      ["HSET", key(collection, record.owner), record.id, encoded]
    ], true);
    return;
  }
  const db = localDatabase();
  if (create) {
    db.prepare("INSERT INTO records VALUES (?, ?, ?, ?, ?)").run(record.id, collection, record.owner, JSON.stringify(record.value), record.created);
  } else {
    db.prepare("UPDATE records SET value = ? WHERE id = ? AND collection = ?").run(JSON.stringify(record.value), record.id, collection);
  }
}
export async function createRecord(collection, owner, value) {
  const record = { id: randomUUID(), owner, value, created: Date.now() };
  await save(collection, record, true);
  return record;
}
export async function updateRecord(collection, id, value, owner = null) {
  const record = await getRecord(collection, id);
  if (!record || (owner && record.owner !== owner)) return null;
  record.value = value;
  await save(collection, record, false);
  return record;
}

export async function moveGuestRecords(guest, user) {
  if (!guest || guest === user) return;
  for (const collection of ["codelume_state", "codelume_access", "codelume_waitlist"]) {
    const existing = collection === "codelume_state" ? await listRecords(collection, user) : [];
    for (const record of await listRecords(collection, guest)) {
      if (existing.length) continue;
      const moved = { ...record, owner: user };
      if (useRedis()) {
        const encoded = JSON.stringify(moved);
        await redis([
          ["HSET", key(collection), record.id, encoded],
          ["HSET", key(collection, user), record.id, encoded],
          ["HDEL", key(collection, guest), record.id]
        ], true);
      } else {
        localDatabase().prepare("UPDATE records SET owner = ? WHERE id = ? AND owner = ?").run(user, record.id, guest);
      }
    }
  }
}
