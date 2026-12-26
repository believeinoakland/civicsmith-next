// Removing for good what may not be held of an imported case, and what is left of it.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import * as I from "@civicsmith/slice-import";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  bytesOf,
  type CasesEnv,
  caseOf,
  DAY,
  HOUR,
  LEASE,
  newKey,
  type Packed,
  Publisher,
  pack,
  pathOf,
  tampered,
  type World,
  world,
} from "./support.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const REASON = "It names somebody who may not be named.";
const lease = pathOf({ is: "original", material: LEASE });
/** What is held of a publisher's pages with all that is being brought in. */
const readOfPages = (state: DurableObjectState, w: World): string =>
  JSON.stringify([...state.storage.sql.exec(`SELECT page FROM "${w.tableOf("slice_import_arrivals", "bringing")}"`)]);
/** Has files sent for a publisher whose page never answers, so that what they brought waits, and answers its id. */
async function sendWaiting(w: World, files: readonly Uint8Array[], what: C.BringingFor): Promise<string> {
  const { bringing } = await w.done("ann", C.openBringing, { what, publisher: "https://gone.example.org/" });
  for (const bytes of files) {
    const { file } = await w.done("ann", C.addFile, { bringing, name: null, bytes: bytes.length });
    await w.done("ann", C.putPiece, { bringing, file, index: 0, bytes });
  }
  await w.done("ann", C.finishFiles, { bringing });
  await w.settle();
  assert.equal((await w.bringing(bringing)).state, "coming");
  return bringing;
}
async function brought(w: World): Promise<{ theirs: Publisher; first: Packed; at: I.ImportedRef }> {
  const theirs = await Publisher.at(w);
  const first = await pack(caseOf(), theirs.key);
  theirs.publish(first);
  return { theirs, first, at: w.editionIn(await w.bring(theirs.casePage())) };
}
/** Whether nothing a publisher said of itself and its stake is told but that it was expunged. */
const isUnsaid = (says: I.PublisherSays | null): boolean =>
  says !== null && [says.identity, says.matterStake].every((one) => typeof one === "object" && "expungedBy" in one);
type Expunging = Parameters<World["done"]>[2] & object;
const expunging = (at: I.ImportedRef, what: I.ExpungedPlace, over: object = {}) =>
  ({ at, what, ground: UNLAWFUL, reason: REASON, ...over }) as Expunging as {
    readonly at: { readonly imported: string; readonly edition: number | null };
    readonly what: I.ExpungedPlace;
    readonly ground: typeof UNLAWFUL;
    readonly reason: string;
  };

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what is expunged while an edition is being fetched is asked for no more, and is left in nothing read of it": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, first, at } = await brought(w);
    const next = await pack(caseOf({}, first.document), theirs.key);
    theirs.publish(next);
    const archive = theirs.fileAt(sha256(next.parts[0] ?? assert.fail()));
    w.pages.set(archive, { status: 500 });
    const begun = await w.bring(theirs.casePage());
    assert.equal(begun.state, "coming");
    await w.done("ann", I.expungeImported, expunging(at, { at: "document", material: LEASE }));
    const says = { at: { imported: at.imported, edition: null } };
    await w.done("ann", I.expungeImported, expunging(at, { at: "publisher_says" }, says));
    assert.ok(!readOfPages(state, w).includes("rent a berth"));
    theirs.refresh();
    const asked = w.asked.length;
    await w.pass(HOUR);
    const second = w.editionIn(await w.bringing(begun.bringing));
    const since = w.asked.slice(asked);
    assert.deepEqual([since.includes(archive), since.includes(theirs.fileAt(LEASE))], [false, false]);
    // What its page says beside is had from the page as it is now.
    assert.deepEqual([isUnsaid((await w.shown(at)).says), (await w.shown(at)).publisher.newer?.edition], [true, 2]);
    assert.equal((await w.shown(second)).publisher.lists, "this_text");
    assert.deepEqual(
      (await w.materials(second)).map(({ held }) => held.state),
      ["filed", "removed"],
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "words expunged are not kept with an edition brought in after that, though its page gives them again": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, first, at } = await brought(w);
    const says = { at: { imported: at.imported, edition: null } };
    await w.done("ann", I.expungeImported, expunging(at, { at: "publisher_says" }, says));
    const next = await pack(caseOf({}, first.document), theirs.key);
    theirs.publish(next);
    w.pages.set(theirs.fileAt(sha256(next.manifestText)), { status: 500 });
    const begun = await w.bring(theirs.casePage());
    assert.equal(begun.state, "coming");
    const read = readOfPages(state, w);
    assert.deepEqual([read.includes("rent a berth"), read.includes("to_read_again")], [false, true]);
    theirs.refresh();
    await w.pass(HOUR);
    const second = w.editionIn(await w.bringing(begun.bringing));
    assert.ok(isUnsaid((await w.shown(second)).says));
    assert.equal((await w.shown(second)).publisher.lists, "this_text");
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a document that only what is being brought in holds is expunged as an act, under the hold there was": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const packed = await pack(caseOf(), await newKey());
    const at = w.editionIn(await w.send((await tampered(packed, { [lease]: null })).parts));
    const waits = await sendWaiting(w, [bytesOf(LEASE)], { for: "missing", at });
    w.here.hold = true;
    const what = { at: "document", material: LEASE } as const;
    await w.done("ann", I.expungeImported, expunging(at, what));
    const [last] = await w.history(at);
    assert.ok(last?.did === "expunged" && last.what === "document" && last.by === "ann");
    const { expunged } = I.importsExpungedUnderHold(w.importing, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.at.edition, one.hold]),
      [[at.edition, "in_place"]],
    );
    await w.pass(DAY);
    assert.equal((await w.bringing(waits)).state, "failed");
    assert.ok(!(await w.filesHeld()).includes(LEASE));
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
  "an archive sent goes with a document it holds, however it was cut, and with no other": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { at } = await brought(w);
    const partOf = (path: string) => (path.includes(LEASE) ? 2 : 1);
    const packed = await pack(caseOf({ title: "Another lease" }), await newKey(), { partOf });
    const [first, second] = (await tampered(packed, { [lease]: null })).parts;
    assert.ok(first !== undefined && second !== undefined);
    const apart = { for: "edition", into: "apart", again: false } as const;
    const both = await sendWaiting(w, [first, second], apart);
    const alone = await w.done("ann", C.openBringing, { what: apart, publisher: null });
    const { file } = await w.done("ann", C.addFile, { bringing: alone.bringing, name: null, bytes: first.length });
    await w.done("ann", C.putPiece, { bringing: alone.bringing, file, index: 0, bytes: first });
    assert.ok((await w.filesHeld()).includes(sha256(second)));
    await w.done("ann", I.expungeImported, expunging(at, { at: "document", material: LEASE }));
    await w.settle();
    // Its text was in the second.
    const files = await w.filesHeld();
    assert.deepEqual([files.includes(sha256(first)), files.includes(sha256(second))], [true, false]);
    await w.done("ann", C.stopBringing, { bringing: both });
    await w.done("ann", C.finishFiles, { bringing: alone.bringing });
    await w.pass(DAY);
    const edition = w.editionIn(await w.bringing(alone.bringing));
    assert.deepEqual(
      (await w.materials(edition)).map(({ held }) => held.state),
      ["held_back", "removed"],
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what a publisher said beside its editions goes too, and is not kept again when it is next read": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    await w.accepts(at);
    const reason = "The tenant, Jo Park, asked us to.";
    await theirs.place({ kind: "withdrawal", reason });
    const readNow = () => w.done("ann", C.readDocketNow, { imported: at.imported });
    await readNow();
    const beside = { imported: at.imported, edition: null };
    const go = (what: I.ExpungedPlace, over: object = {}) =>
      w.refused("ann", I.expungeImported, expunging(at, what, { at: beside, ...over }));
    const { ground, reason: why } = expunging(at, { at: "edition" });
    const goes = (entry: number) =>
      w.refused("ann", C.expungeDocketEntry, { imported: at.imported, entry, ground, reason: why });
    assert.equal(await goes(4), "nothing_there");
    assert.equal(await goes(1), "accepted");
    assert.equal(await goes(1), "nothing_there");
    const [entry] = (await w.done("ann", C.docketSeen, { imported: at.imported, after: null, limit: 5 })).items;
    assert.ok(entry?.is === "expunged" && entry.kind === "withdrawal" && entry.ground === "unlawful_to_hold");
    const { withdrawn } = (await w.shown(at)).publisher;
    assert.ok(withdrawn !== null && typeof withdrawn.reason === "object");
    assert.equal(await go({ at: "publisher_says" }), "accepted");
    assert.ok(isUnsaid((await w.shown(at)).says));
    await readNow();
    assert.ok(isUnsaid((await w.shown(at)).says));
    const [still] = (await w.done("ann", C.docketSeen, { imported: at.imported, after: null, limit: 5 })).items;
    assert.equal(still?.is, "expunged");
    assert.equal(await go({ at: "publisher_says" }), "nothing_there");
    // What it says otherwise since is kept.
    theirs.stake = { says: "None of us rents there now", since: "2026-12-01T00:00:00Z" };
    theirs.refresh();
    await readNow();
    assert.deepEqual((await w.shown(at)).says?.matterStake, theirs.stake);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "words of a publisher's that were expunged stay out by whichever page gives them again, and beside others": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    theirs.stake = { says: "One of us, Jo Park, rents there", since: "2026-09-03T10:00:00Z" };
    theirs.refresh();
    const readNow = () => w.done("ann", C.readDocketNow, { imported: at.imported });
    await readNow();
    const go = () =>
      w.done(
        "ann",
        I.expungeImported,
        expunging(at, { at: "publisher_says" }, { at: { imported: at.imported, edition: null } }),
      );
    await go();
    // The team's own page gives its name and stake, and not its stake in the matter.
    await w.done("ann", C.checkAgain, { at, publisher: null });
    await w.settle();
    assert.ok(isUnsaid((await w.shown(at)).says));
    theirs.stake = "stake_none";
    theirs.refresh();
    await readNow();
    const says = (await w.shown(at)).says;
    assert.ok(says !== null && typeof says.identity === "object" && "expungedBy" in says.identity);
    assert.deepEqual(
      [says.identity.expungedBy, says.identity.ground, says.matterStake],
      ["ann", "unlawful_to_hold", "stake_none"],
    );
    // A page that says nothing of the matter's stake takes back nothing of what one that does said.
    await w.done("ann", C.checkAgain, { at, publisher: null });
    await w.settle();
    assert.equal((await w.shown(at)).says?.matterStake, "stake_none");
    await go();
    await readNow();
    assert.ok(isUnsaid((await w.shown(at)).says));
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "what brought an edition that was expunged came to nothing, and brings it back only by a member who knows": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, first, at } = await brought(w);
    const { id } = await w.shown(at);
    await w.done("bo", I.expungeImported, expunging(at, { at: "edition" }));
    await w.settle();
    // It begins again where a member takes it up.
    const { items: ended } = await w.done("ann", C.bringings, { after: null, limit: 5 });
    const { bringing } = ended.at(-1) ?? assert.fail();
    assert.deepEqual([ended.length, ended.at(-1)?.state], [1, "failed"]);
    assert.equal((await w.done("ann", C.takeUpBringing, { bringing })).state, "coming");
    await w.settle();
    const failed = await w.bring(theirs.casePage());
    assert.ok(failed.state === "failed" && failed.why === "edition_expunged");
    const back = w.editionIn(await w.bring(theirs.casePage(), { again: true }));
    assert.deepEqual([back.imported, back.edition], [at.imported, 1]);
    assert.notEqual((await w.shown(back)).id, id);
    assert.equal((await w.shown(back)).title, first.document.title);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the reason a page lists for an entry never read is expunged by its number, under the hold there was": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    const reason = "The tenant, Jo Park, asked us to.";
    await theirs.place({ kind: "withdrawal", reason });
    const stampedAt = "2026-12-19T10:00:00.000Z" as never;
    theirs.publish(await pack(caseOf(), theirs.key), {
      stamps: [{ is: "withdrawn", entry: 1, at: stampedAt, reason }],
    });
    const at = w.editionIn(await w.bring(theirs.casePage()));
    assert.equal((await w.shown(at)).publisher.listed?.reason, reason);
    const go = (over: object = {}) =>
      w.refused("ann", C.expungeDocketEntry, {
        imported: at.imported,
        entry: 1,
        ground: UNLAWFUL,
        reason: REASON,
        ...over,
      });
    w.here.hold = true;
    assert.equal(await go({ ground: { ground: "confidential" } }), "hold_in_place");
    w.here.hold = null;
    assert.equal(await go({ ground: { ground: "confidential" } }), "hold_unknown");
    assert.equal(await go({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demand: "Letter of 3 December", demandKind: "a_neighbor" };
    assert.equal(await go({ ground: demand }), "demand_kind_unlisted");
    assert.equal(await go({ reason: "https://news.example.org/lease" }), "text_malformed");
    assert.equal(await go({ imported: "x" }), "import_unknown");
    assert.equal(await go({ entry: 2 }), "nothing_there");
    assert.equal((await w.shown(at)).publisher.listed?.reason, reason);
    w.here.hold = true;
    assert.equal(await go(), "accepted");
    const listed = (await w.shown(at)).publisher.listed?.reason;
    assert.ok(typeof listed === "object" && listed.expungedBy === "ann");
    const { expunged, next } = C.entriesExpungedUnderHold(w.arrivals, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.imported, one.entry, one.ground, one.by, one.hold, one.over]),
      [[at.imported, 1, "unlawful_to_hold", "ann", "in_place", null]],
    );
    assert.deepEqual(C.entriesExpungedUnderHold(w.arrivals, next, 10).expunged, []);
    const [last] = await w.history(at);
    assert.ok(last?.did === "expunged" && last.what === "docket_entry" && last.by === "ann");
    // Read after that, it is kept as expunged, and what the publisher did by it stands.
    await w.done("ann", C.readDocketNow, { imported: at.imported });
    const [entry] = (await w.done("ann", C.docketSeen, { imported: at.imported, after: null, limit: 5 })).items;
    assert.ok(entry?.is === "expunged" && entry.kind === "withdrawal");
    const { withdrawn } = (await w.shown(at)).publisher;
    assert.ok(withdrawn !== null && typeof withdrawn.reason === "object");
    w.here.idle.add("ann");
    assert.equal(await go(), "capability_missing");
  },
});
