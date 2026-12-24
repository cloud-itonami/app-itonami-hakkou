// Drives the actions exactly as the page does: app-def.js action -> run(store, input).
import { test } from "node:test";
import assert from "node:assert/strict";

type Result = Record<string, any>;
interface AppAction {
  name: string;
  fields: Array<{ name: string }>;
  run: (store: unknown, input: unknown) => Promise<Result>;
}

const dist = (file: string) => import(new URL(`../dist/${file}`, import.meta.url).href);
const { app } = (await dist("app-def.js")) as { app: { actions: AppAction[] } };
const { LocalStore } = (await dist("local-store.js")) as { LocalStore: new (o: { did: string }) => unknown };

function page() {
  const store = new LocalStore({ did: "did:example:t" });
  return async (name: string, input: Record<string, unknown>): Promise<Result> => {
    const action = app.actions.find((a) => a.name === name);
    assert.ok(action, `no action ${name}`);
    const fields = action.fields.map((f) => f.name);
    for (const key of Object.keys(input)) assert.ok(fields.includes(key), `${name} has no field ${key}`);
    return action.run(store, input);
  };
}

const ferment = (fermentId: string) => ({
  fermentId, agentDid: "did:example:a", inputKind: "text", inputRef: "ref:1", outputKind: "summary",
});
const batch = (batchId: string) => ({
  batchId, batchType: "miso", startDate: "2026-01-01", targetEndDate: "2026-06-01",
});

test("a started ferment moves to running and done, and the page shows it", async () => {
  const run = page();
  assert.equal((await run("startFerment", ferment("f1"))).status, "started");
  assert.equal((await run("getFerment", { fermentId: "f1" })).ferment.status, "pending");
  assert.equal((await run("updateFermentStatus", { fermentId: "f1", status: "running" })).status, "updated");
  assert.equal((await run("getFerment", { fermentId: "f1" })).ferment.status, "running");
  assert.equal((await run("updateFermentStatus", { fermentId: "f1", status: "done", resultRef: "ref:2" })).status, "updated");
  const { ferment: f } = await run("getFerment", { fermentId: "f1" });
  assert.equal(f.status, "done");
  assert.equal(f.resultRef, "ref:2");
  assert.ok(f.completedAt);
});

test("a ferment can fail with a reason", async () => {
  const run = page();
  await run("startFerment", ferment("f1"));
  await run("updateFermentStatus", { fermentId: "f1", status: "running" });
  await run("updateFermentStatus", { fermentId: "f1", status: "failed", errorReason: "too warm" });
  const { ferment: f } = await run("getFerment", { fermentId: "f1" });
  assert.equal(f.status, "failed");
  assert.equal(f.errorReason, "too warm");
  assert.ok(f.failedAt);
});

test("a wrong ferment id changes nothing", async () => {
  const run = page();
  await run("startFerment", ferment("f-1"));
  await run("registerBatch", batch("b-1"));
  // "f.1" has the same record key as "f-1"; "b-1" is a batch.
  for (const fermentId of ["nope", "f.1", "F-1", "b-1"]) {
    assert.equal((await run("updateFermentStatus", { fermentId, status: "running" })).status, "fermentNotFound", fermentId);
  }
  assert.equal((await run("updateFermentStatus", { status: "running" })).status, "rejected");
  assert.equal((await run("getFerment", { fermentId: "f-1" })).ferment.status, "pending");
  assert.equal((await run("getBatch", { batchId: "b-1" })).batch.status, "pending");
});

test("an unknown status or a skipped step is refused", async () => {
  const run = page();
  await run("startFerment", ferment("f1"));
  const set = (status: string) => run("updateFermentStatus", { fermentId: "f1", status });
  for (const status of ["finished", "toString"]) assert.equal((await set(status)).error, "invalidStatus", status);
  for (const status of ["pending", "done", "failed"]) assert.equal((await set(status)).error, "invalidStatusTransition", status);
  await set("running");
  assert.equal((await set("pending")).error, "invalidStatusTransition");
  await set("done");
  for (const status of ["running", "failed"]) assert.equal((await set(status)).error, "invalidStatusTransition", status);
  assert.equal((await run("getFerment", { fermentId: "f1" })).ferment.status, "done");
});

test("the batch action moves the batch only", async () => {
  const run = page();
  await run("startFerment", ferment("x-1"));
  await run("registerBatch", batch("x-1"));
  const set = (batchId: string) => run("updateBatchStatus", { statusUpdateId: "u1", batchId, newStatus: "running" });
  assert.equal((await set("x.1")).error, "batchNotFound");
  assert.equal((await set("x-1")).status, "updated");
  assert.equal((await run("getBatch", { batchId: "x-1" })).batch.status, "running");
  assert.equal((await run("getFerment", { fermentId: "x-1" })).ferment.status, "pending");
});
