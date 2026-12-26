import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
const token = randomUUID(), owner = randomUUID();
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--port", "3187", "--hostname", "127.0.0.1"], {
  env: { ...process.env, CODELUME_ADMIN_TOKEN: token, CODELUME_DATABASE: ":memory:" }, stdio: "pipe"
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
} finally { child.kill(); }
