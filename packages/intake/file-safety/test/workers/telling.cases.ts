// What file safety puts before members and administrators, to whom, and when each leaves.
import assert from "node:assert/strict";
import type { ReadItem } from "@civicsmith/kernel-notice";
import { casesObject } from "@civicsmith/workers-test/cases";
import { askDeeperCheck, releaseHold, takeBackRelease } from "../../contract.ts";
import {
  CATALOG,
  type CallerName,
  CLEAN,
  foundAs,
  HOUR,
  PAGE,
  TIPS,
  WEEK,
  type World,
  warnedOf,
  world,
} from "./support.ts";

const HOST = { host: "scan.city.example" };
const of = async (w: World, who: CallerName, name: string): Promise<readonly ReadItem[]> =>
  (await w.items(who)).filter(({ kind }) => String(kind.name) === name);
const says = (items: readonly ReadItem[]) => items.map(({ summary, detail }) => [summary.code, detail.code]);
const acts = (item: ReadItem | undefined) => item?.options.map(({ op }) => String(op.name));

export const Cases = casesObject({
  // canon:ms6qtr — When a finding holds a file, the members who can see it are told once, naming no one
  "a hold placed is told once to all who see the file, naming nobody, and says how it stands": async (state, env) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "bad", foundAs("Win.Test", "Win.Two"));
    w.scanner.say("clamav", "odd", warnedOf("Odd"));
    const document = await w.scanned("ann", "bad", { limitedTo: [TIPS], name: "Budget.pdf" });
    const [item, ...more] = await of(w, "bo", "scan_hold_placed");
    assert.equal(more.length, 0);
    assert.deepEqual([item?.subject.id, item?.subject.title, item?.addressed], [document, "Budget.pdf", "all_who_see"]);
    assert.deepEqual(item?.summary, {
      code: "threat_found",
      values: { engine: "clamav", finding: "Win.Test", findings: 2 },
    });
    assert.deepEqual(acts(item), ["file_safety_of", "release_hold"]);
    assert.ok(!JSON.stringify(item).includes('"ann"'));
    assert.deepEqual(await of(w, "cy", "scan_hold_placed"), []);
    assert.deepEqual(await of(w, "run", "scan_hold_placed"), []);
    await w.pass(WEEK);
    assert.equal((await of(w, "bo", "scan_hold_placed")).length, 1, "found again, it is no new item");

    const [hold] = (await w.shown("ann", document)).holds;
    for (const who of ["ann", "bo"] as const)
      await w.done(who, releaseHold, { hold: hold?.hold ?? "", reason: "I looked" });
    const [released] = await of(w, "bo", "scan_hold_placed");
    assert.deepEqual(
      [released?.id, released?.detail.code, acts(released)],
      [item?.id, "hold_released", ["file_safety_of"]],
    );
    await w.done("ann", takeBackRelease, { hold: hold?.hold ?? "", reason: "no" });
    assert.deepEqual(
      (await of(w, "bo", "scan_hold_placed")).map(({ id }) => id),
      [item?.id],
    );

    await w.scanned("ann", "odd");
    assert.deepEqual(says(await of(w, "cy", "scan_hold_placed")), [["warned", "hold_stands"]]);
    w.scanner.say("clamav", "odd", CLEAN);
    await w.pass(WEEK);
    assert.deepEqual(says(await of(w, "cy", "scan_hold_placed")), [["warned", "warning_ended"]]);
  },

  // canon:a7gg5j — A hold is released by two different members, each with a reason
  "a hold with one word asks the others who see it for a second, until it is given, taken back or has lapsed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "bad", foundAs("Win.Test"));
    const document = await w.scanned("ann", "bad", { limitedTo: [TIPS] });
    const hold = (await w.shown("ann", document)).holds[0]?.hold ?? "";
    const give = (who: CallerName) => w.done(who, releaseHold, { hold, reason: "it is ours" });
    const waits = (who: CallerName) => of(w, who, "second_word_waited_for");
    assert.deepEqual(await waits("bo"), []);
    await give("ann");
    const [item] = await waits("bo");
    assert.deepEqual([item?.summary.values.by, item?.summary.values.reason], ["ann", "it is ours"]);
    assert.deepEqual(item?.door !== "general_resolve" && item?.door?.map(({ op, on }) => [op.name, on?.id]), [
      ["release_hold", hold],
    ]);
    assert.deepEqual([await waits("ann"), await waits("cy")], [[], []]);
    await w.done("ann", takeBackRelease, { hold, reason: "wait" });
    assert.deepEqual(await waits("bo"), []);
    await give("dee");
    assert.notEqual((await waits("bo"))[0]?.id, item?.id, "another word is another item");
    w.here.gone.add("dee");
    assert.deepEqual(await waits("bo"), []);
    await give("ann");
    await give("bo");
    assert.deepEqual([await waits("bo"), await waits("ann")], [[], []]);
  },

  // canon:zwx918 — A document from a site known to be bad is still captured, as high risk, and opens first in the safe view
  "the member a file was captured for, alone, is told once that its every address is listed": async (state, env) => {
    const w = await world(state, env);
    await w.tool("cloudflare-intel");
    w.scanner.list(PAGE);
    const document = await w.fetched("bo", PAGE, "the minutes");
    await w.settle();
    const [item] = await of(w, "bo", "address_listed");
    assert.deepEqual([item?.subject.id, item?.addressed], [document, [{ to: "member", member: "bo" }]]);
    assert.deepEqual(await of(w, "ann", "address_listed"), []);
    await w.pass(WEEK + HOUR);
    assert.deepEqual(
      (await of(w, "bo", "address_listed")).map(({ id }) => id),
      [item?.id],
    );
  },

  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  // canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
  "administrators are told of a tool in trouble while it lasts, once for each time, and of nothing it was sent": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const tool = await w.tool("metadefender-core", { ...HOST, everyFile: true, monthlyBudget: 2 });
    const trouble = (who: CallerName = "adm") => of(w, who, "security_tool_in_trouble");
    assert.deepEqual(await trouble(), []);
    w.scanner.answers.scanWith = { ok: false, code: "private-mode-not-honored" };
    const document = await w.scanned("ann", "a file", { name: "secret name" });
    const [off] = await trouble();
    assert.deepEqual([off?.summary.code, acts(off)], ["switched_off", ["test_security_tool", "remove_security_tool"]]);
    assert.ok(!JSON.stringify(off).includes(document) && !JSON.stringify(off).includes("secret"));
    assert.deepEqual(await trouble("ann"), []);
    const { testSecurityTool } = await import("../../contract.ts");
    await w.done("adm", testSecurityTool, { tool: tool.tool });
    assert.deepEqual(await trouble(), []);
    await w.scanned("ann", "another file");
    // Its budget was two calls, both made: it is off, and that is what is told.
    assert.deepEqual(
      (await trouble()).map(({ summary }) => summary.code),
      ["switched_off"],
    );
    assert.notEqual((await trouble())[0]?.id, off?.id, "off a second time is another item");
    delete w.scanner.answers.scanWith;
    await w.done("adm", testSecurityTool, { tool: tool.tool });
    const [spent] = await trouble();
    assert.deepEqual([spent?.summary.code, acts(spent)], ["budget_spent", ["remove_security_tool"]]);
    w.clock.advance(10 * 24 * HOUR);
    assert.deepEqual(await trouble(), [], "a new month has a budget of its own");
    w.scanner.answers.tools = { ...CATALOG, offered: [] };
    await w.scanned("ann", "a third file");
    assert.deepEqual(
      (await trouble()).map(({ summary }) => summary.code),
      ["not_offered"],
    );
  },

  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  "a copy the scanner could not delete is a to-do for administrators, by its random name alone": async (state, env) => {
    const w = await world(state, env);
    const core = await w.tool("metadefender-core", HOST);
    w.scanner.answers.scanWith = ({ target }) => ({
      ok: true,
      verdicts: [{ ...w.scanner.verdict("metadefender-core", target.digest, CLEAN), copyLeft: "blob-7f3a" }],
    });
    const document = await w.scanned("ann", "a file");
    await w.done("ann", askDeeperCheck, { document, file: null, tools: [core.tool] });
    await w.settle();
    const [item] = await of(w, "adm", "copy_left_behind");
    assert.deepEqual(
      [item?.subject.id, item?.door, item?.addressed],
      ["blob-7f3a", "general_resolve", [{ to: "administrators" }]],
    );
    assert.ok(!JSON.stringify(item).includes(document));
    assert.deepEqual(await of(w, "ann", "copy_left_behind"), []);
  },

  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  "a page of items is read on from though its last item has gone since": async (state, env) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "*", foundAs("Win.Test"));
    const holds: string[] = [];
    for (const body of ["one", "two", "three"]) {
      const document = await w.scanned("ann", body);
      const hold = (await w.shown("ann", document)).holds[0]?.hold ?? "";
      await w.done("ann", releaseHold, { hold, reason: "it is ours" });
      holds.push(hold);
      w.clock.advance(HOUR);
    }
    const page = (after: string | null) => w.itemsAfter("bo", "second_words", after, 1);
    const first = await page(null);
    assert.deepEqual(
      first.items.map(({ subject }) => subject.id),
      [holds[0]],
    );
    await w.done("bo", releaseHold, { hold: holds[0] ?? "", reason: "so it is" });
    const second = await page(first.next);
    assert.deepEqual(
      second.items.map(({ subject }) => subject.id),
      [holds[1]],
    );
    // One whose document was expunged leaves no row at all.
    const { expungeDocument } = await import("@civicsmith/intake-withholding");
    const { standingHolds } = await import("../../contract.ts");
    const { items } = await w.done("ann", standingHolds, { after: null, limit: 9 });
    const document = items.find(({ hold }) => hold === holds[1])?.document ?? "";
    await w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "it must go" });
    const third = await page(second.next);
    assert.deepEqual([third.items.map(({ subject }) => subject.id), third.next], [[holds[2]], null]);
    await assert.rejects(page("no position"), /position_malformed/);
  },
});
