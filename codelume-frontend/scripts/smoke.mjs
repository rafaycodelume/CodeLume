import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { createServer } from "node:http";
const token = randomUUID(), owner = randomUUID();
const hashes = new Map();
function execute([command, key, field, value]) {
  if (!hashes.has(key)) hashes.set(key, new Map());
  const hash = hashes.get(key);
  if (command === "HGET") return hash.get(field) ?? null;
  if (command === "HGETALL") return [...hash.entries()].flat();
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
async function call(action, args = {}, admin = "", id = owner) {
  return fetch(base + "/api/actions", { method: "POST", headers: {
    "content-type": "application/json", "x-client-id": id, "x-admin-token": admin
  }, body: JSON.stringify({ action, args }), signal: AbortSignal.timeout(5000) });
}
try {
  let ready = false;
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(base, { signal: AbortSignal.timeout(1000) }); if (r.ok) { ready = true; break; } } catch {}
    await new Promise(r => setTimeout(r, 500));
  }
  assert(ready, "Server did not start: " + output);
  assert.equal((await call("lessons.get")).status, 403);
  const request = await call("records.create", { collection: "codelume_access", value: {
    name: "Test Learner", email: "test@example.com", txId: "test-transaction", productId: "sql-interview"
  } });
  assert.equal(request.status, 200);
  const { data } = await request.json();
  assert.equal((await call("access.approve", { id: data.id })).status, 403);
  assert.equal((await call("access.approve", { id: data.id }, token)).status, 200);
  const lessons = await (await call("lessons.get")).json();
  assert.equal(lessons.data.pages.length, 40);
  assert.equal((await call("lessons.get", {}, "", randomUUID())).status, 403);
  console.log("Production page and access-control smoke tests passed.");
} finally { child.kill(); if (redis.listening) redis.close(); }
