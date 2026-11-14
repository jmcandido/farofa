import "fake-indexeddb/auto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { load, save, replace, database, watch } from "../lib/storage.ts";
import { makeBackup } from "../lib/backup.ts";
test("IndexedDB persiste, separa ambientes, rejeita revisão obsoleta e restaura atomicamente", async () => {
  await database.delete();
  await database.open();
  const original = await load("official"),
    demo = await load("demo");
  assert.equal(original.state.matches.length, 0);
  assert.equal(demo.state.matches.length, 2);
  const saved = await save("official", original.state.revision, {
    type: "match",
    phase: "qualifier",
    a: "A",
    b: "B",
  });
  assert.equal((await load("official")).savedAt, saved.savedAt);
  await assert.rejects(
    save("official", 0, { type: "veto", match: "match-1", map: "map0" }),
  );
  assert.equal((await load("official")).state.matches[0].veto.length, 0);
  await assert.rejects(
    replace("official", saved.state.revision, makeBackup(demo.state, "demo")),
  );
  assert.equal((await load("official")).state.draw.length, 3);
  const bad = makeBackup(saved.state, "official");
  bad.state.players[0].team = "INVALID";
  await assert.rejects(replace("official", saved.state.revision, bad));
  assert.deepEqual((await load("official")).state, saved.state);
  const fresh = await replace("official", saved.state.revision, null, true);
  assert.equal(fresh.state.matches.length, 0);
  const restored = await replace(
    "official",
    fresh.state.revision,
    makeBackup(saved.state, "official"),
  );
  assert.deepEqual(restored.state.draw, ["A", "B", "C"]);
  assert.equal(restored.state.matches.length, 1);
  database.close();
  await database.open();
  assert.equal((await load("official")).state.matches.length, 1);
  assert.equal((await load("demo")).state.matches.length, 2);
  await database.delete();
});

test(
  "assinatura reativa inicializa fora do liveQuery e observa gravações",
  { timeout: 3000 },
  async () => {
    await database.open();
    let stop = () => {};
    const first = await new Promise<number>((resolve, reject) => {
      stop = watch("official", (row) => resolve(row.state.revision), reject);
    });
    stop();
    assert.equal(first, 0);
    let nextStop = () => {};
    const changed = new Promise<number>((resolve, reject) => {
      nextStop = watch(
        "official",
        (row) => {
          if (row.state.revision > 0) resolve(row.state.revision);
        },
        reject,
      );
    });
    await save("official", 0, {
      type: "match",
      phase: "qualifier",
      a: "C",
      b: "A",
    });
    assert.equal(await changed, 1);
    nextStop();
    await database.delete();
  },
);
