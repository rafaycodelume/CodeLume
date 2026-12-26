import { createHash, randomBytes, randomUUID, scrypt as derive, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { localDatabase, redis, useRedis } from "./records";

const scrypt = promisify(derive);
const hash = value => createHash("sha256").update(value).digest("hex");
export const SESSION_COOKIE = "codelume_session";
export const SESSION_SECONDS = 60 * 60 * 24 * 30;

function authDb() {
  const db = localDatabase();
  db.exec(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, email TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS auth_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL);`);
  return db;
}
async function passwordHash(password) {
  const salt = randomBytes(16).toString("hex");
  const digest = await scrypt(password, salt, 64);
  return `${salt}:${digest.toString("hex")}`;
}
async function verifyPassword(password, stored) {
  const [salt, digest] = (stored || "").split(":");
  const calculated = await scrypt(password, salt || "00000000000000000000000000000000", 64);
  const expected = Buffer.from(digest || "00".repeat(64), "hex");
  return calculated.length === expected.length && timingSafeEqual(calculated, expected);
}
const userKey = email => `codelume:auth:user:${hash(email)}`;
export async function registerUser(email, password) {
  const user = { id: randomUUID(), email, password: await passwordHash(password) };
  if (useRedis()) {
    const result = await redis(["SET", userKey(email), JSON.stringify(user), "NX"]);
    return result ? user : null;
  }
  const result = authDb().prepare("INSERT OR IGNORE INTO users VALUES (?, ?, ?)").run(user.id, email, user.password);
  return result.changes ? user : null;
}
export async function loginUser(email, password) {
  let user;
  if (useRedis()) {
    const raw = await redis(["GET", userKey(email)]);
    user = raw ? (typeof raw === "string" ? JSON.parse(raw) : raw) : null;
  } else {
    user = authDb().prepare("SELECT * FROM users WHERE email = ?").get(email);
  }
  return await verifyPassword(password, user?.password) ? user : null;
}
export async function createSession(user) {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hash(token);
  const session = { id: user.id, email: user.email };
  if (useRedis()) {
    await redis(["SET", `codelume:auth:session:${tokenHash}`, JSON.stringify(session), "EX", SESSION_SECONDS]);
  } else {
    authDb().prepare("INSERT INTO sessions VALUES (?, ?, ?, ?)").run(tokenHash, user.id, user.email, Date.now() + SESSION_SECONDS * 1000);
  }
  return token;
}
export async function getSession(token) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const tokenHash = hash(token);
  if (useRedis()) {
    const raw = await redis(["GET", `codelume:auth:session:${tokenHash}`]);
    return raw ? (typeof raw === "string" ? JSON.parse(raw) : raw) : null;
  }
  const row = authDb().prepare("SELECT user_id AS id, email FROM sessions WHERE token = ? AND expires > ?").get(tokenHash, Date.now());
  return row || null;
}
export async function revokeSession(token) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return;
  const tokenHash = hash(token);
  if (useRedis()) await redis(["DEL", `codelume:auth:session:${tokenHash}`]);
  else authDb().prepare("DELETE FROM sessions WHERE token = ?").run(tokenHash);
}
export async function allowAuthAttempt(identifier, limit) {
  const bucket = Math.floor(Date.now() / 900000);
  const key = `codelume:auth:limit:${hash(identifier)}:${bucket}`;
  if (useRedis()) {
    const [count] = await redis([["INCR", key], ["EXPIRE", key, 900]], true);
    return count <= limit;
  }
  const row = authDb().prepare("INSERT INTO auth_limits VALUES (?, 1) ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count").get(key);
  return row.count <= limit;
}
export function sameOrigin(request) {
  try {
    const origin = new URL(request.headers.get("origin") || "");
    return origin.host === request.headers.get("host") && (!process.env.VERCEL || origin.protocol === "https:");
  } catch { return false; }
}
