// The founder's side of what is there already: a copy removed, and a copy updated, page after page.
import assert from "node:assert/strict";
import { test } from "node:test";
import { opened } from "./paging.ts";
import { ADDRESS } from "./putting.ts";
import { there } from "./world.ts";

// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("a founder removes a copy: nothing goes before its name is typed, nor again after a stop", async () => {
  const { account, mine, left, tab, allows, ends } = opened();
  assert.ok((await ends()).finished?.whole);
  account.put("harbor-notes", null);
  account.holds.files.set("harbor-captured", ["captured/one", "captured/two"]);
  const first = tab();
  await first.begin(() => {}, null);
  first.looksAtThere();
  await first.asksPermission();
  const flow = await allows();
  assert.deepEqual([flow.state.kept.at, flow.copies.map(({ name }) => name)], ["held", ["harbor"]]);

  await flow.seesRemoval("harbor");
  assert.equal(flow.state.kept.at, "remove");
  assert.deepEqual(there(flow.state.removal).fileStores[0], {
    name: "harbor-captured",
    files: { known: true, value: { number: 2, isAll: true } },
  });
  const workers = account.workers.size;
  await flow.removes("habor");
  const { fault, going, kept } = flow.state;
  assert.equal(fault !== null && fault !== "unreached" ? fault.code : null, "name_not_typed");
  assert.deepEqual([going, kept.isRemoving, account.workers.size], [null, false, workers]);

  // The permission ends once some of it is gone.
  let isEnded = false;
  await flow.begin(() => {
    if (isEnded || (flow.state.going?.gone.length ?? 0) === 0) return;
    isEnded = true;
    mine.cookies.delete("__Host-civicsmith-permission");
  }, null);
  await flow.removes("harbor");
  assert.ok(isEnded);
  assert.deepEqual([flow.state.kept.at, flow.state.askedFor, flow.state.kept.isRemoving], ["allow", "ended", true]);
  assert.ok(account.workers.has("harbor"));

  await flow.asksPermission();
  assert.equal(left.length, 2);
  const last = await allows();
  assert.deepEqual([last.state.kept.at, last.state.going], ["remove", null], "what is left is shown");
  assert.ok(account.workers.has("harbor"), "and nothing more went by coming back");
  await last.removes("harbor");
  assert.equal(last.state.kept.at, "removed");
  assert.deepEqual([[...account.workers.keys()], account.holds.stores], [["harbor-notes"], []]);
  const told = there(last.state.going);
  assert.deepEqual([told.left, told.isLater, told.gone.includes("harbor")], [[], true, true]);
});

// canon:hz5wpf — An update installs exactly the release an administrator chose in the instance's settings, and no other
// canon:hmxbe5 — Update your team's Civicsmith
test("a founder updates the copy that the page was opened for, to the release named and no other", async () => {
  const { left, tab, allows, ends } = opened("1.4.0");
  assert.ok((await ends()).finished?.whole);
  const first = tab("update", { version: "1.4.0", name: "harbor" });
  await first.begin(() => {}, null);
  assert.deepEqual([first.state.kept.at, first.state.kept.isChosen], ["update", true]);
  await first.updates([]);
  assert.equal(first.state.kept.at, "allow");
  await first.asksPermission();
  const flow = await allows("update");
  assert.ok(left.length === 1);
  assert.deepEqual([flow.state.kept.at, flow.state.kept.name], ["check", "harbor"]);
  await flow.check();
  assert.equal(flow.state.checked?.ready, true);
  await flow.install();
  const { kept, finished } = flow.state;
  assert.deepEqual([kept.at, kept.address, finished?.whole, finished?.release], ["done", ADDRESS, true, "1.4.0"]);
  assert.deepEqual([finished?.before, finished?.once], [{ known: true, value: "1.3.0" }, null]);

  // One that names another release begins anew, and goes on with nothing of this one.
  const other = tab("update", { version: "1.5.0", name: "harbor" });
  await other.begin(() => {}, null);
  assert.deepEqual(
    [other.state.kept.at, other.state.kept.version, other.state.kept.isBegun],
    ["update", "1.5.0", false],
  );
});
