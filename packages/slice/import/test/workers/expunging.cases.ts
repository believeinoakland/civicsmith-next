// Removing for good what may not be held of an imported case, and what is left of it.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  bytesOf,
  type CasesEnv,
  caseOf,
  DAY,
  DREDGED,
  HOUR,
  LEASE,
  LEASED,
  MINE,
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
  JSON.stringify([...state.storage.sql.exec(`SELECT page FROM "${w.tableOf("slice_import", "bringing")}"`)]);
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
async function brought(w: World): Promise<{ theirs: Publisher; first: Packed; at: C.ImportedRef }> {
  const theirs = await Publisher.at(w);
  const first = await pack(caseOf(), theirs.key);
  theirs.publish(first);
  return { theirs, first, at: w.editionIn(await w.bring(theirs.casePage())) };
}
/** Whether nothing a publisher said of itself and its stake is told but that it was expunged. */
const isUnsaid = (says: C.PublisherSays | null): boolean =>
  says !== null && [says.identity, says.matterStake].every((one) => typeof one === "object" && "expungedBy" in one);
type Expunging = Parameters<World["done"]>[2] & object;
const expunging = (at: C.ImportedRef, what: C.ExpungedPlace, over: object = {}) =>
  ({ at, what, ground: UNLAWFUL, reason: REASON, ...over }) as Expunging as {
    readonly at: { readonly imported: string; readonly edition: number | null };
    readonly what: C.ExpungedPlace;
    readonly ground: typeof UNLAWFUL;
    readonly reason: string;
  };

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:aj9ta0 — Every edge's target resolves
  "an edition goes whole, says so wherever it is named, and comes back only by a member who knows": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, first, at } = await brought(w);
    await w.accepts(at);
    const [held] = await w.findings(at);
    const ref = held?.ref ?? assert.fail();
    const question = await w.question();
    await w.rest(question, ref);
    await w.done("ann", C.flagImported, { at, finding: LEASED, issue: "Its first leg is thin." });
    const { rerun } = await w.done("ann", C.startRerun, { project: MINE, at });
    const files = await w.filesHeld();
    assert.ok(files.length > 5);

    const done = await w.done("bo", C.expungeImported, expunging(at, { at: "edition" }));
    assert.deepEqual([done.expunged, done.stillFiled.length], ["edition", 2]);
    await w.settle();
    assert.deepEqual(await w.filesHeld(), []);
    const page = { after: null, limit: 5 };
    for (const op of [
      C.importedFindings,
      C.importedCalculations,
      C.importedMaterials,
    ] as unknown as readonly (typeof C.importedFindings)[])
      assert.equal(await w.refused("ann", op, { at, ...page }), "edition_expunged");
    assert.equal(await w.refused("ann", C.importedEdition, at), "edition_expunged");
    assert.equal(await w.refused("ann", C.importedEdition, { ...at, edition: null }), "edition_expunged");
    assert.equal(await w.refused("ann", C.readRerun, { rerun, ...page }), "edition_expunged");
    assert.equal((await w.done("ann", C.reruns, { project: null, of: null, ...page })).items.length, 1);
    const read = await C.importedDocument(w.importing, await w.as("ann"), at);
    assert.ok(!read.ok && read.code === "edition_expunged");
    const gone = await w.done("ann", C.importedCase, { imported: at.imported });
    assert.deepEqual([gone.newest, gone.editions, gone.displayName], [null, 0, null]);
    const { id, edition, expungedBy, ground } = gone.expunged[0] ?? assert.fail();
    assert.deepEqual([id, edition, expungedBy, ground], [ref.imported, 1, "bo", "unlawful_to_hold"]);
    // What rests on it is told, and its leg still resolves.
    assert.equal(w.accepted(ref), null);
    assert.deepEqual(w.changes().at(-1)?.happened, "expunged");
    assert.equal(w.changes().at(-1)?.edition, ref.imported);
    const history = await w.history(at);
    const words = history.flatMap((act) => ("reason" in act ? [act.reason] : "words" in act ? [act.words] : []));
    assert.ok(words.length >= 2 && words.every((one) => typeof one === "object" && one.expungedBy === "bo"));
    const what = history.find(({ did }) => did === "expunged");
    assert.ok(what?.did === "expunged" && what.what === "edition" && what.ground === "unlawful_to_hold");
    await w.audit();

    // What had brought it came to nothing, and begins again where a member takes it up.
    const { items: ended } = await w.done("ann", C.bringings, { after: null, limit: 5 });
    const { bringing } = ended.at(-1) ?? assert.fail();
    assert.deepEqual([ended.length, ended.at(-1)?.state], [1, "failed"]);
    assert.equal((await w.done("ann", C.takeUpBringing, { bringing })).state, "coming");
    await w.settle();
    const failed = await w.bring(theirs.casePage());
    assert.ok(failed.state === "failed" && failed.why === "edition_expunged");
    const back = w.editionIn(await w.bring(theirs.casePage(), { again: true }));
    assert.deepEqual([back.imported, back.edition], [at.imported, 1]);
    assert.notEqual((await w.shown(back)).id, ref.imported);
    assert.equal((await w.shown(back)).title, first.document.title);
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a member's words go alone, and what was done stays": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { at } = await brought(w);
    await w.accepts(at);
    const flag = await w.done("bo", C.flagImported, { at, finding: null, issue: "Ask Jo Park at the port." });
    await w.done("bo", C.clearFlag, { flag: flag.flag, reason: "Jo Park answered." });
    const [held] = await w.findings(at);
    const acceptance = held?.acceptance?.acceptance ?? assert.fail();
    const go = (what: C.ExpungedPlace, who: "ann" | "bo" = "ann", over: object = {}) =>
      w.refused(who, C.expungeImported, expunging(at, what, over));

    assert.equal(await go({ at: "acceptance", acceptance }), "accepted");
    const [now] = await w.findings(at);
    const given = now?.acceptance;
    assert.ok(typeof given?.reason === "object" && typeof given.checked === "object");
    assert.deepEqual([given.stands.is, given.by, given.reason.expungedBy], ["in_force", "ann", "ann"]);
    assert.equal(await go({ at: "acceptance", acceptance }), "nothing_there");

    // A flag the member may not see is none, and its removing is told to who saw it alone.
    assert.equal(await go({ at: "flag", flag: flag.flag }), "nothing_there");
    assert.equal(await go({ at: "flag", flag: flag.flag }, "bo"), "accepted");
    const [seen] = (await w.shown(at, "bo")).flags;
    assert.ok(typeof seen?.issue === "object" && typeof seen.cleared?.reason === "object");
    const told = async (who: "ann" | "bo") =>
      (await w.history(at, who)).flatMap((act) => (act.did === "expunged" ? [act.what] : []));
    assert.deepEqual([await told("bo"), await told("ann")], [["flag", "acceptance"], ["acceptance"]]);

    // Why a project applied a statement is its own, and nothing is said of its removing beside the case.
    await w.declares("Read it as our own project does.", "the Port", MINE);
    const own = () => w.done("ann", C.weighImported, { at, lens: "own", under: MINE });
    const by = { of: "reader", statement: (await own()).own?.statements[0]?.id ?? "" } as const;
    const effect = { did: "excluded" } as const;
    const { application } = await w.done("ann", C.applyOwnStatement, {
      at,
      under: MINE,
      finding: DREDGED,
      leg: 0,
      by,
      effect,
      reason: "Jo Park wrote it.",
    });
    const { ground, reason: why } = expunging(at, { at: "edition" });
    const goes = (who: "ann" | "bo") => w.refused(who, C.expungeAppliedWords, { application, ground, reason: why });
    assert.equal(await goes("bo"), "application_unknown");
    assert.equal(await goes("ann"), "accepted");
    const [applied] = (await own()).own?.applied ?? [];
    assert.ok(typeof applied?.reason === "object" && applied.bears === "now");
    assert.deepEqual(await told("ann"), ["acceptance"]);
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
    const go = (what: C.ExpungedPlace, over: object = {}) =>
      w.refused("ann", C.expungeImported, expunging(at, what, { at: beside, ...over }));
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

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold the confidential ground waits, and the others go on and are told": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { at } = await brought(w);
    await w.accepts(at);
    const [held] = await w.findings(at);
    const acceptance = held?.acceptance?.acceptance ?? assert.fail();
    const go = (over: object, what: C.ExpungedPlace = { at: "edition" }) =>
      w.refused("ann", C.expungeImported, expunging(at, what, over));
    const confidential = { ground: { ground: "confidential" } };
    w.here.hold = true;
    assert.equal(await go(confidential), "hold_in_place");
    w.here.hold = null;
    assert.equal(await go(confidential), "hold_unknown");
    assert.equal((await w.shown(at)).edition, 1);
    assert.equal(await go({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demand: "Letter of 3 December" };
    assert.equal(await go({ ground: { ...demand, demandKind: "a_neighbor" } }), "demand_kind_unlisted");
    assert.equal(await go({ reason: " " }), "text_malformed");
    assert.equal(
      await go({ ground: { ...demand, demandKind: "records_act_order" } }, { at: "acceptance", acceptance }),
      "accepted",
    );
    w.here.hold = true;
    assert.equal(await go({}), "accepted");
    const { expunged, next } = C.importsExpungedUnderHold(w.importing, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.at.edition, one.ground, one.by, one.hold]),
      [
        [1, "lawful_demand", "ann", "unknown"],
        [1, "unlawful_to_hold", "ann", "in_place"],
      ],
    );
    assert.deepEqual(C.importsExpungedUnderHold(w.importing, next, 10).expunged, []);
    w.here.idle.add("ann");
    assert.equal(await go({}), "capability_missing");
    assert.equal(
      await w.refused("run", C.expungeImported, expunging(at, { at: "edition" })).then((code) => code !== "accepted"),
      true,
    );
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
        C.expungeImported,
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

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
  "one document goes alone, and the edition it came with stays, is told by the document and says what went": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { at } = await brought(w);
    await w.accepts(at);
    const [first] = await w.materials(at);
    assert.ok(first?.held.state === "filed");
    const { document } = first.held;
    const page = { document, after: null, limit: 5 };
    const { items } = await w.done("ann", C.editionsOfDocument, page);
    assert.deepEqual(
      items.map(({ team, edition, acceptedBy }) => [team, edition.edition, acceptedBy]),
      [["harbor-watch", at.edition, ["ann"]]],
    );
    assert.equal(
      await w.refused("ann", C.editionsOfDocument, { ...page, document: "INFO-2026-0000000000000000" }),
      "document_unknown",
    );
    w.here.hold = true;
    const what = { at: "document", material: first.sha256 } as const;
    const went = await w.done("ann", C.expungeImported, expunging(at, what));
    assert.deepEqual(went, { expunged: "document", stillFiled: [document] });
    assert.equal(await w.refused("ann", C.expungeImported, expunging(at, what)), "nothing_there");
    const { expunged } = C.importsExpungedUnderHold(w.importing, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.at.edition, one.hold]),
      [[at.edition, "in_place"]],
    );
    const [last] = await w.history(at);
    assert.ok(last?.did === "expunged" && last.what === "document" && last.by === "ann");
    await w.settle();
    assert.equal((await w.materials(at))[0]?.held.state, "removed");
    assert.ok((await w.findings(at)).some(({ acceptance }) => (acceptance?.unstated ?? []).length > 0));
  },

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
    await w.done("ann", C.expungeImported, expunging(at, { at: "document", material: LEASE }));
    const says = { at: { imported: at.imported, edition: null } };
    await w.done("ann", C.expungeImported, expunging(at, { at: "publisher_says" }, says));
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
    await w.done("ann", C.expungeImported, expunging(at, { at: "publisher_says" }, says));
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
    await w.done("ann", C.expungeImported, expunging(at, what));
    const [last] = await w.history(at);
    assert.ok(last?.did === "expunged" && last.what === "document" && last.by === "ann");
    const { expunged } = C.importsExpungedUnderHold(w.importing, null, 10);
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
    await w.done("ann", C.expungeImported, expunging(at, { at: "document", material: LEASE }));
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
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "the words of a statement taken off go by its id, under a hold on its own project alone": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { at } = await brought(w);
    await w.declares("Read it as our own project does.", "the Port", MINE);
    const own = await w.done("ann", C.weighImported, { at, lens: "own", under: MINE });
    const { application } = await w.done("ann", C.applyOwnStatement, {
      at,
      under: MINE,
      finding: DREDGED,
      leg: 0,
      by: { of: "reader", statement: own.own?.statements[0]?.id ?? "" },
      effect: { did: "excluded" },
      reason: "Jo Park wrote it.",
    });
    await w.done("ann", C.takeOffStatement, { application, reason: "Jo Park asked us to." });
    w.here.hold = true;
    const { ground, reason } = expunging(at, { at: "edition" });
    await w.done("ann", C.expungeAppliedWords, { application, ground, reason });
    const { expunged } = C.appliedExpungedUnderHold(w.importing, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.application, one.over, one.hold]),
      [[application, MINE, "in_place"]],
    );
    assert.deepEqual(C.importsExpungedUnderHold(w.importing, null, 10).expunged, []);
    const table = w.tableOf("slice_import", "applied_words");
    const kinds = state.storage.sql.exec(`SELECT kind FROM "${table}"`).toArray();
    assert.deepEqual(kinds, [{ kind: "expunged" }]);
  },
});
