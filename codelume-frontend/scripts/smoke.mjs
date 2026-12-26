import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { createServer } from "node:http";
const token = randomUUID(), owner = randomUUID();
const hashes = new Map();
function execute([command, key, field, value]) {
  if (command === "GET") return hashes.get(key)?.get("value") ?? null;
  if (command === "SET") {
    if (field === "NX") throw new Error("Invalid SET");
    if (value === "NX" && hashes.has(key)) return null;
    hashes.set(key, new Map([["value", field]])); return "OK";
  }
  if (command === "DEL") return hashes.delete(key) ? 1 : 0;
  if (command === "EXPIRE") return 1;
  if (command === "INCR") {
    const n = Number(hashes.get(key)?.get("value") || 0) + 1;
    hashes.set(key, new Map([["value", n]])); return n;
  }
  if (!hashes.has(key)) hashes.set(key, new Map());
  const hash = hashes.get(key);
  if (command === "HGET") return hash.get(field) ?? null;
  if (command === "HGETALL") return [...hash.entries()].flat();
  if (command === "HDEL") return hash.delete(field) ? 1 : 0;
  if (command === "HSET") { hash.set(field, value); return 1; }
  throw new Error("Unsupported mock command");
}
const redis = createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  try {
    const command = JSON.parse(body);
    const result = req.url === "/multi-exec"
      ? command.map(cmd => ({ result: execute(cmd) }))
      : { result: execute(command) };
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(result));
  } catch {
    res.writeHead(400, { "content-type": "application/json" }).end(JSON.stringify({ error: "Invalid command" }));
  }
});
let redisEnv = {};
if (process.env.SMOKE_REDIS === "1") {
  await new Promise(resolve => redis.listen(0, "127.0.0.1", resolve));
  redisEnv = { VERCEL: "1", UPSTASH_REDIS_REST_URL: `http://127.0.0.1:${redis.address().port}`, UPSTASH_REDIS_REST_TOKEN: "test" };
}
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--port", "3187", "--hostname", "127.0.0.1"], {
  env: { ...process.env, CODELUME_ADMIN_TOKEN: token, CODELUME_DATABASE: ":memory:", ...redisEnv }, stdio: "pipe"
});
let output = "";
child.stdout.on("data", b => output += b);
child.stderr.on("data", b => output += b);
const base = "http://127.0.0.1:3187";
const origin = process.env.SMOKE_REDIS === "1" ? base.replace("http:", "https:") : base;
async function call(action, args = {}, admin = "", id = owner, cookie = "") {
  return fetch(base + "/api/actions", { method: "POST", headers: {
    "content-type": "application/json", "x-client-id": id, "x-admin-token": admin,
    origin, ...(cookie ? { cookie } : {})
  }, body: JSON.stringify({ action, args }), signal: AbortSignal.timeout(5000) });
}
async function auth(mode, email, password, cookie = "") {
  return fetch(base + "/api/auth", {
    method: "POST", headers: { "content-type": "application/json", origin, "x-client-id": owner, ...(cookie ? { cookie } : {}) },
    body: JSON.stringify({ mode, email, password })
  });
}
try {
  let ready = false;
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(base, { signal: AbortSignal.timeout(1000) }); if (r.ok) { ready = true; break; } } catch {}
    await new Promise(r => setTimeout(r, 500));
  }
  assert(ready, "Server did not start: " + output);
  assert.equal((await call("lessons.get")).status, 403);
  assert.equal((await call("records.create", { collection: "codelume_access", value: {
    name: "Test Learner", email: "test@example.com", txId: "test-transaction"
  } })).status, 401);
  assert.equal((await call("records.create", { collection: "codelume_state", value: {
    completed: [1], bookmarks: [2], lastPage: 2
  } })).status, 200);
  const registered = await auth("register", "learner@example.com", "long-test-password");
  assert.equal(registered.status, 200);
  const cookie = registered.headers.getSetCookie()[0].split(";")[0];
  assert.match(registered.headers.getSetCookie()[0], /HttpOnly/i);
  const state = await (await call("records.list", { collection: "codelume_state" }, "", randomUUID(), cookie)).json();
  assert.deepEqual(state.data.records[0].value.bookmarks, [2]);
  const request = await call("records.create", { collection: "codelume_access", value: {
    name: "Test Learner", email: "test@example.com", txId: "test-transaction", productId: "sql-interview"
  } }, "", owner, cookie);
  assert.equal(request.status, 200);
  const { data } = await request.json();
  assert.equal((await call("access.approve", { id: data.id })).status, 403);
  assert.equal((await call("access.approve", { id: data.id }, token)).status, 200);
  const lessons = await (await call("lessons.get", {}, "", owner, cookie)).json();
  assert.equal(lessons.data.pages.length, 40);
  assert.equal((await call("lessons.get", {}, "", randomUUID())).status, 403);
  assert.equal((await call("lessons.get", {}, "", randomUUID(), cookie)).status, 200);
  assert.equal((await auth("login", "learner@example.com", "incorrect-password")).status, 401);
  const login = await auth("login", "learner@example.com", "long-test-password");
  assert.equal(login.status, 200);
  const loginCookie = login.headers.getSetCookie()[0].split(";")[0];
  const logout = await fetch(base + "/api/auth", { method: "DELETE", headers: { origin, cookie: loginCookie } });
  assert.equal(logout.status, 200);
  assert.equal((await call("lessons.get", {}, "", owner, loginCookie)).status, 401);
  console.log("Production page, access control, and account smoke tests passed.");
} finally { child.kill(); if (redis.listening) redis.close(); }
