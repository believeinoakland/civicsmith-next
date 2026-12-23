// What capture tells the packages above of the documents it holds: many at once for a call; with no sight, the facts a
// search keeps, the feed of what changed of them, and what a sweep and a watch ask; and what their orders say of
// formats and of archives.
import assert from "node:assert/strict";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { askHold } from "@civicsmith/kernel-store";
import { looksUnder, registerAuthority } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  arrivalsOf,
  askForCapture,
  broughtByMember,
  type CaptureOutcome,
  captureUnder,
  cutPaidAddress,
  type DocumentFacts,
  documentFacts,
  documentsAt,
  expungeDocument,
  factsChanged,
  heldDocuments,
  recordSourceStatus,
  registerDocumentForgetter,
  restoreDocuments,
  retireDocument,
  type StandingOrder,
  setAsideDocuments,
  stillWaiting,
} from "../../contract.ts";
import { zip } from "./archives.ts";
import { FACT, GIVEN, html, id, MINUTE, NOTHING, PAGE, pkg, stand, TIPS, value, type World, world } from "./support.ts";

const text = (body: string) => ({ headers: { "content-type": "text/plain" }, body });
const SWEEP = { directed: "act", kind: "sweep", act: id("SWEEP-1") } as const;

/** Captures an address under a sweep, as the scheduler, whose turn it is. */
async function swept(w: World, given: Partial<StandingOrder> = {}): Promise<CaptureOutcome> {
  stand(w, "sweep", "SWEEP-1", "bo");
  return value(
    await captureUnder(w.capturing, await w.as("scheduler"), {
      address: PAGE,
      directedBy: SWEEP,
      look: { kind: "sweep", act: SWEEP.act },
      page: "as_served",
      weighing: null,
      purpose: NOTHING,
      archiveSave: "declined",
      formats: null,
      archives: "not_yet",
      ...given,
    }),
  );
}

const facts = (w: World, ...documents: readonly string[]) => documentFacts(w.capturing, documents.map(id));
/** The documents the feed tells of after a position, with where to read on from. */
function changed(w: World, after: Parameters<typeof factsChanged>[1]) {
  const told = factsChanged(w.capturing, after, 50);
  return { documents: told.changed.map(({ document }) => String(document)), next: told.next };
}

export const Cases = casesObject({
  "many documents are read at once as each is alone, and one the call may not see is nothing": async (state, env) => {
    const w = await world(state, env);
    const open = value(await w.bring("ann", "one")).document;
    const limited = value(await w.bring("ann", "two", { limitedTo: [TIPS] })).document;
    const cy = heldDocuments(w.capturing, await w.as("cy"), [limited, open, id("INFO-none")]);
    assert.deepEqual(cy, [null, await w.heldBy("cy", open), null]);
    const bo = heldDocuments(w.capturing, await w.as("bo"), [limited, open]);
    assert.deepEqual(
      bo.map((one) => one?.document),
      [limited, open],
    );
    const many = Array.from({ length: 201 }, () => open);
    const ctx = await w.as("bo");
    assert.equal(heldDocuments(w.capturing, ctx, many.slice(1)).length, 200);
    assert.throws(() => heldDocuments(w.capturing, ctx, many), TypeError);
    for (const read of [documentFacts, stillWaiting]) assert.throws(() => read(w.capturing, many), TypeError);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document's facts are told with no sight, as they stand, and still while it is being removed": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { forgetters: ["slice-operations"], unready: true });
    let asked: readonly (DocumentFacts | null)[] = [];
    value(
      registerDocumentForgetter(w.capturing, pkg("slice-operations"), (_tx, document) => {
        asked = documentFacts(w.capturing, [document]);
      }),
    );
    const limited = value(await w.bring("ann", "two", { limitedTo: [TIPS] })).document;
    const [one, none] = facts(w, limited, "INFO-none");
    const { entered } = await w.heldBy("ann", limited);
    assert.deepEqual(one, {
      document: limited,
      name: "minutes.txt",
      address: null,
      addressCut: false,
      state: "collected",
      setAside: false,
      entered,
      limitedTo: [TIPS],
    });
    assert.equal(none, null);
    w.net.on(PAGE, text("the minutes"));
    const { document } = await w.captured("bo", PAGE);
    await w.vouch("ann", document);
    assert.deepEqual([facts(w, document)[0]?.address, facts(w, document)[0]?.state], [PAGE, "verified"]);
    await w.done("ann", retireDocument, { document, reason: "replaced" });
    assert.equal(facts(w, document)[0]?.state, "retired");
    const before = facts(w, limited);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document: limited, ground, reason: "found out" });
    assert.deepEqual(asked, before);
    assert.deepEqual(facts(w, limited), [null]);
  },

  // canon:g38qjw — The change feed is emitted from the first version
  "what changes of a document with no write to its bundle is told once, at its last change": async (state, env) => {
    const w = await world(state, env);
    const document = value(await w.bring("ann", "one")).document;
    w.net.on(PAGE, text("the minutes"));
    const page = await w.captured("ann", PAGE);
    assert.deepEqual(changed(w, null), { documents: [], next: null }, "an entry is in the record's own feed");
    await w.done("ann", setAsideDocuments, { documents: [document], reason: "not now" });
    const first = changed(w, null);
    assert.deepEqual(first.documents, [document]);
    assert.equal((await w.capture("bo", PAGE)).outcome, "already_held");
    await w.done("ann", restoreDocuments, { documents: [document], reason: "now" });
    assert.deepEqual(changed(w, first.next).documents, [page.document, document]);
    let last = changed(w, null).next;
    const status = async (said: "unchanged" | "modified") => {
      const ctx = await w.as("bo");
      value(w.inTx("bo", (tx) => recordSourceStatus(w.capturing, tx, ctx, page.document, said)));
      const told = changed(w, last);
      last = told.next;
      return told.documents;
    };
    assert.deepEqual([await status("unchanged"), await status("unchanged")], [[page.document], []]);
    assert.deepEqual(await status("modified"), [page.document]);
    const paid = "https://service.example.com/found/9?q=what+she+asked";
    w.net.on(paid, text("a result"));
    const result = await w.captured("ann", paid);
    const ctx = await w.as("ann");
    const arrived = arrivalsOf(w.capturing, result.document)[0]?.at as Instant;
    assert.deepEqual(documentsAt(w.capturing, `${paid}#part`), [result.document]);
    value(
      await askHold(w.start.store, { form: "whole" }, (hold) =>
        w.inTx("ann", (tx) => cutPaidAddress(w.capturing, tx, hold, ctx, result.document, arrived, null)),
      ),
    );
    assert.deepEqual(changed(w, last).documents, [result.document]);
    const [cut] = facts(w, result.document);
    assert.deepEqual([cut?.address, cut?.addressCut], ["https://service.example.com/found/9", true]);
    // It is at neither: what is left of its address names another page.
    for (const at of [paid, "https://service.example.com/found/9"]) assert.deepEqual(documentsAt(w.capturing, at), []);
  },

  // canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
  "how many of a sweep's documents still wait for a member counts none set aside, released or repeating": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const each: Id<string>[] = [];
    for (const body of ["one", "two", "three", "four"]) each.push(value(await w.bring("ann", body)).document);
    assert.equal(stillWaiting(w.capturing, [...each, id("INFO-none"), each[0] as Id<string>]), 4);
    await w.done("ann", setAsideDocuments, { documents: [each[0] as string], reason: "not now" });
    await w.vouch("ann", each[1] as string);
    assert.equal(stillWaiting(w.capturing, each), 2);
    // The same page but for what is rebuilt on every response repeats the first.
    const served = (token: string) => ({
      headers: { "content-type": "text/html" },
      body: html(
        `<form method="post" action="./x.aspx" id="aspnetForm"><input type="hidden" name="__VIEWSTATE" id="__VIEWSTATE" value="${token}" /><p>the minutes</p></form>`,
      ),
    });
    w.net.on(PAGE, served("a1b2c3d4e5f6"));
    const first = await w.captured("ann", PAGE);
    w.net.on(PAGE, served("0f9e8d7c6b5a"));
    w.clock.advance(MINUTE);
    const second = await w.captured("ann", PAGE);
    await w.judge(first.document, second.document);
    assert.equal((await w.heldBy("ann", second.document)).repeats, first.document);
    assert.equal(stillWaiting(w.capturing, [first.document, second.document]), 1);
  },

  "whether a member brought an address in since an instant counts their own act alone, by when it was asked": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const since = (ms = 0) => new Date(w.clock.now() + ms).toISOString() as Instant;
    const start = since();
    const told = (from: Instant, address = PAGE) => broughtByMember(w.capturing, address, from);
    w.net.on(PAGE, text("the minutes"));
    // Known to fetch, so that its browser is kept for what is fetched in her name.
    await w.capture("bo", "https://records.example.gov/other");
    assert.equal((await swept(w)).outcome, "captured");
    assert.equal(told(start), false, "a sweep's act is no member's");
    await w.done("bo", askForCapture, {
      address: PAGE,
      page: "as_served",
      weighing: FACT,
      purpose: NOTHING,
      archiveSave: "declined",
    });
    w.clock.advance(MINUTE);
    const later = since();
    await w.settle();
    assert.deepEqual([told(start), told(later)], [true, false], "asked before, though it came since");
    assert.equal(told(start, `${PAGE}/2`), false);
    const stated = `${PAGE}/annex`;
    value(await w.bring("ann", "the annex", { arrival: { ...GIVEN, where: { address: stated } } as typeof GIVEN }));
    assert.deepEqual([told(later, stated), told(since(1), stated)], [true, false]);
    w.net.on(PAGE, { status: 404 });
    w.clock.advance(MINUTE);
    const last = since();
    await w.capture("ann", PAGE);
    assert.equal(told(last), false, "nothing came of it");
  },

  // canon:jzd4tr — A sweep names a scope, source constraints, a cadence and a breadth budget
  // canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
  "a file of a format an act does not take is let go and the look says so, judged by what the file is": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.capture("bo", "https://records.example.gov/other");
    const file = zip({ name: "a.txt", body: "one" });
    w.net.on(PAGE, { headers: { "content-type": "application/pdf" }, body: file });
    const refused = await swept(w, { formats: ["pdf"] });
    if (refused.outcome !== "not_captured") assert.fail(refused.outcome);
    assert.deepEqual([refused.why, refused.format, refused.status], ["format_not_taken", "zip", 200]);
    w.net.on(PAGE, {
      headers: { "content-type": "application/octet-stream" },
      body: new Uint8Array([1, 2, 3, 0, 250]),
    });
    const untold = await swept(w, { formats: ["pdf", "zip"] });
    assert.deepEqual(untold.outcome === "not_captured" && [untold.why, untold.format], ["format_not_taken", null]);
    value(registerAuthority(w.looks, "sweep", () => true));
    const { items } = value(looksUnder(w.looks, await w.as("bo"), { kind: "sweep", act: SWEEP.act }, null, 10));
    const said = { state: "looked_indeterminate", condition: "format_not_taken" };
    assert.deepEqual(
      items.map(({ state: found, condition }) => ({ state: found, condition })),
      [said, said],
    );
    w.net.on(PAGE, { headers: { "content-type": "application/pdf" }, body: file });
    const taken = await swept(w, { formats: ["zip"] });
    assert.equal(taken.outcome, "captured");
    assert.equal((await swept(w)).outcome, "already_held");
    // Where the source says that what is held is unchanged, the copy held is judged.
    w.net.on(PAGE, { headers: { etag: '"v1"', "content-type": "text/plain" }, body: "the minutes" });
    const minutes = await swept(w);
    assert.equal(minutes.outcome, "captured");
    w.net.on(PAGE, { status: 304, headers: { etag: '"v1"' } });
    const unchanged = await swept(w, { formats: ["pdf"] });
    assert.deepEqual(unchanged.outcome === "not_captured" && [unchanged.why, unchanged.format], [
      "format_not_taken",
      "text",
    ]);
    const same = await swept(w, { formats: ["text"] });
    assert.deepEqual(same.outcome === "already_held" && same.confirmed, "said_unchanged");
    assert.equal(sha256("the minutes"), same.outcome === "already_held" && same.capture);
  },

  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  "an act's order says whether an archive may be asked, whatever was asked of the address before": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.capture("bo", "https://records.example.gov/other");
    w.net.on(PAGE, { status: 500 });
    const asked = (url: string) => url.startsWith("https://web.archive.org/");
    await swept(w);
    assert.equal(w.net.asked().some(asked), false);
    await swept(w, { archives: "may" });
    assert.equal(w.net.asked().some(asked), true, "after two failures, by the act's own count");
  },
});
