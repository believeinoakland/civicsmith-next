// The founder's side of an install: the pages one after another, against the program itself and Cloudflare as these
// tests keep it. The pages are drawn by `ui/shell` in a browser, which isn't here.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { State } from "../src/page/flow.ts";
import { opened } from "./paging.ts";
import { ADDRESS } from "./putting.ts";
import { there } from "./world.ts";

const CHOSEN = { name: "harbor", profiles: [], aiPrograms: [], forCopy: false };

// canon:7n78m9 — Create your Civicsmith team
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
test("a founder installs, one tab alone working, and a permission that ends is asked for again", async () => {
  const { mine, kept, left, tab, allows } = opened();
  const first = tab();
  await first.begin(() => {}, null);
  assert.equal(first.state.kept.at, "ask");
  first.goes("choices");
  first.chooses(CHOSEN);
  assert.equal(first.state.kept.at, "sure");
  first.goes("allow");
  await first.asksPermission();

  // In the middle of the work a second tab is opened, and then the permission is gone.
  const second = tab();
  let barred: State["barred"] = null;
  const flow = await allows();
  assert.equal(flow.state.kept.at, "check", "the one account there is, which holds nothing");
  await flow.check();
  assert.equal(flow.state.checked?.ready, true);
  let isTried = false;
  await flow.begin(() => {
    if (isTried || flow.state.steps.length < 3) return;
    isTried = true;
    void second.begin(() => {
      if (second.state.barred === null) return;
      barred = second.state.barred;
      mine.cookies.delete("__Host-civicsmith-permission");
    }, null);
  }, null);
  await flow.check();
  await flow.install();
  assert.equal(barred, "elsewhere");
  assert.deepEqual([flow.state.kept.at, flow.state.askedFor, flow.state.finished], ["allow", "ended", null]);

  await flow.asksPermission();
  const last = await allows();
  const { kept: chosen, finished } = last.state;
  assert.deepEqual([chosen.at, finished?.whole, chosen.address], ["done", true, ADDRESS]);
  const once = there(finished?.once);
  assert.ok(![...kept.values(), ...left].join().includes(once.password), "the password is kept nowhere");

  // The tab that was barred still stands at the work, which has ended since.
  await second.work();
  assert.deepEqual([second.state.kept.at, second.state.finished], ["done", null], "and has no second password drawn");

  const later = tab();
  await later.begin(() => {}, null);
  assert.deepEqual([later.state.kept.at, later.state.finished], ["done", null], "and is not shown again");
});
