// What is limited to named projects, through its ops: opening it, handing it on, limiting what was open, and what is
// told of it. Files of an archive and redacted copies are filed by the act that files them for every route.
import assert from "node:assert/strict";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { Observation } from "@civicsmith/kernel-provenance";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, aiIn, bytesOf, DUES, MINE, packageName, TIPS, value, type Who, type World } from "@civicsmith/world";
import {
  factsChanged,
  handOver,
  heldInConfidence,
  type InformationId,
  limitedDocuments,
  limitToProjects,
  openToTeam,
  type RestingReader,
  registerRestingReader,
  whoMayOpen,
} from "../../contract.ts";
import { type Filing, file } from "../../src/filing.ts";
import { keepGradesFrom } from "../../src/grade.ts";
import { putWhole } from "../../src/keep.ts";
import { holderTold } from "../../src/limited.ts";
import { insert } from "../../src/rows.ts";
import { docRow, limitsOf } from "../../src/sight.ts";
import { ENTRY, PART } from "../../src/tables.ts";
import { capturingOf, stateOf, world } from "./world.ts";

const ann = actor("ann");
const bo = actor("bo");
const cy = actor("cy");
const itemsOf = (answer: object): readonly string[] | undefined => (answer as { items?: string[] }).items;
const REASON = "The source agreed.";
const RESTS = packageName("dimensions-norms");

type Over = Partial<Filing> & { readonly zip?: boolean };
/** Files a text as a member was given it, unless stated otherwise. */
async function bring(w: World, who: Who, text: string, { zip = false, ...over }: Over = {}): Promise<InformationId> {
  const state = stateOf(w);
  const ctx = await w.as(who);
  const kept = value(await putWhole(state, bytesOf(text)));
  const by = ctx.caller;
  const observed: Observation = {
    route: "upload",
    locator: { locator: "in_hand", custody: "a clerk" },
    source: { source: "stated", giver: "a clerk" },
  };
  w.clock.advance(1);
  const filing: Filing = {
    kept,
    kind: { format: null, unread: null, packed: zip ? "zip" : null, page: false } as unknown as Filing["kind"],
    name: null,
    mediaType: null,
    by,
    receivedBy: by,
    limitedTo: null,
    observed,
    evidence: null,
    letter: { letter: "B", by },
    fetched: null,
    weighing: null,
    askedFor: [],
    asked: null,
    ownAct: true,
    archiveSave: "declined",
    place: null,
    ...over,
  };
  return value(state.transact(ctx, (tx) => file(state, tx, ctx, filing))).document;
}
const digestOf = (w: World, document: string) => docRow(stateOf(w), document)?.capture ?? assert.fail("no bytes");
/** Writes that an archive's file is held as a document. */
const isIn = (w: World, archive: InformationId, idx: number, held: InformationId, state: "filed" | "already_held") =>
  stateOf(w).transact(null, (tx) => {
    insert(tx, ENTRY, { document: archive, idx, name: `${idx}.txt`, bytes: 1, state, filed_as: held });
    return { ok: true, value: null };
  });
/** Cuts a file from an archive for its bringer, as the member who holds it. */
async function cut(w: World, archive: InformationId, idx: number, text: string, over: Over = {}) {
  const row = docRow(stateOf(w), archive) ?? assert.fail("no archive");
  const held = await bring(w, String(row.received_by), text, {
    observed: {
      route: "unpacked",
      container: digestOf(w, archive),
      containerDocument: archive,
      innerPath: `${idx}.txt`,
    },
    letter: null,
    holder: row.holder,
    ...over,
  });
  isIn(w, archive, idx, held, "filed");
  return held;
}
/** Makes a redacted copy of a document and approves it. */
const copyOf = (w: World, who: string, original: InformationId, text: string, over: Over = {}) =>
  bring(w, who, text, {
    observed: {
      route: "redacted",
      original: digestOf(w, original),
      originalDocument: original,
      made: "here",
      madeBy: actor(who),
      madeAt: new Date(w.clock.now()).toISOString() as Instant,
      removed: [{ class: "personal_data", reason: "a home address" }],
    },
    letter: null,
    opensToTeam: over.limitedTo == null,
    ...over,
  });
const holderOf = (w: World, document: string) => docRow(stateOf(w), document)?.holder;
const isLimited = (w: World, document: InformationId) => limitsOf(stateOf(w), document) !== null;
const listed = async (w: World, who: Who) => (await w.done(who, limitedDocuments, { after: null, limit: 100 })).items;
const mayBeOpened = async (w: World, who: Who, document: Id<string>) =>
  whoMayOpen(capturingOf(w), await w.as(who), document);
/** What each item of a set act came to: its value, or its code. */
const came = <T>(
  answers: readonly { readonly outcome: { readonly ok: boolean; readonly code?: string; readonly value?: T } }[],
) => answers.map(({ outcome }) => (outcome.ok ? outcome.value : outcome.code));
const open = async (w: World, who: Who, ...documents: readonly string[]) =>
  came(await w.done(who, openToTeam, { documents, reason: REASON }));
const hand = async (w: World, who: Who, to: string, ...documents: readonly string[]) =>
  came(await w.done(who, handOver, { documents, to: actor(to), reason: REASON }));

export const Cases = casesObject({
  "an archive is opened by the member who holds it and every limited file of it, and by nobody else": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const note = "from a friend";
    const archive = await bring(w, "bo", "an archive", { limitedTo: [TIPS], zip: true, note });
    const first = await cut(w, archive, 0, "the first file");
    const second = await cut(w, archive, 1, "the second file");

    // Whoever is in none of its projects is answered as for what was never held, and an owner of one can't open it.
    assert.deepEqual(await listed(w, "cy"), []);
    assert.deepEqual(await open(w, "cy", archive), ["document_unknown"]);
    assert.partialDeepStrictEqual(await mayBeOpened(w, "cy", archive), { code: "document_unknown" });
    assert.deepEqual(await open(w, "ann", archive), ["not_the_receiver"]);
    assert.deepEqual(value(await mayBeOpened(w, "ann", archive)), { caller: false, ask: bo });
    assert.deepEqual(value(await mayBeOpened(w, aiIn(TIPS, "bo"), archive)), { caller: false, ask: bo });
    const mine = await listed(w, "bo");
    assert.deepEqual(
      mine.map((one) => [one.document, one.limitedTo, one.receivedBy, one.holder, one.mayOpen]),
      [second, first, archive].map((document) => [document, [TIPS], bo, bo, true]),
    );
    // A file tells what its archive's receipt tells of it.
    assert.deepEqual(mine.at(-1)?.tells, ["giver", "receiver", "custody", "note", "releases", "files"]);
    assert.deepEqual(mine[0]?.tells, ["giver", "receiver", "custody", "note", "releases", "container"]);

    // A file another member holds now holds the archive back, whose bytes would open with it.
    assert.deepEqual(await hand(w, "bo", "ann", first), [{ handed: [first] }]);
    assert.deepEqual(await open(w, "bo", archive), ["not_the_receiver"]);
    assert.deepEqual(value(await mayBeOpened(w, "bo", archive)), { caller: false, ask: ann });
    assert.equal(isLimited(w, second), true);
    assert.deepEqual(await open(w, "ann", first), [{ opened: [first] }]);

    // One named beside the archive it opens with is answered as opened; the feed tells of each.
    assert.deepEqual(await open(w, "bo", archive, second, first), [
      { opened: [archive, second] },
      { opened: [second] },
      "not_limited",
    ]);
    assert.equal(value(await mayBeOpened(w, "cy", second)), null);
    const { changed } = factsChanged(capturingOf(w), null, 100);
    assert.deepEqual(new Set(changed.map((one) => one.document)), new Set([first, archive, second]));
    assert.deepEqual(await listed(w, "bo"), []);
  },

  "a file its holder no longer sees keeps the archive shut, and nobody stands in for a holder who left": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    await w.ready();
    const dues = w.here.projects.get(DUES) ?? assert.fail("no project");
    dues.joined.add("bo");
    const held = await bring(w, "bo", "the same bytes, given for another project", { limitedTo: [DUES] });
    const archive = await bring(w, "bo", "an archive", { limitedTo: [TIPS], zip: true });
    isIn(w, archive, 0, held, "already_held");
    dues.joined.delete("bo");
    assert.deepEqual(await open(w, "bo", archive), ["not_the_receiver"]);
    assert.deepEqual(value(await mayBeOpened(w, "bo", archive)), { caller: false, ask: "nobody" });
    // The one unseen isn't told of.
    const [shown, ...more] = await listed(w, "bo");
    assert.deepEqual(more, []);
    assert.partialDeepStrictEqual(shown, { document: archive, mayOpen: false });
    assert.equal(shown?.tells.includes("files"), false);

    const letter = await bring(w, "ann", "a letter", { limitedTo: [TIPS, MINE] });
    await hand(w, "ann", "bo", letter);
    const openly = await bring(w, "bo", "a leaflet");
    const told = (document: InformationId) => holderTold(stateOf(w), document);
    assert.deepEqual([told(letter), told(openly)], [{ member: bo }, { member: bo }]);
    // One who has left every project it is limited to can't see it, so its owners are told.
    const tips = w.here.projects.get(TIPS) ?? assert.fail("no project");
    tips.joined.delete("bo");
    assert.deepEqual([told(letter), told(openly)], [{ ownersOf: [TIPS, MINE] }, { member: bo }]);
    tips.joined.add("bo");
    const member = w.here.members.get("bo") ?? assert.fail("no member");
    member.active = false;
    assert.deepEqual([told(letter), told(openly)], [{ ownersOf: [TIPS, MINE] }, "administrators"]);
    assert.deepEqual(value(await mayBeOpened(w, "ann", letter)), { caller: false, ask: "nobody" });
    assert.equal((await listed(w, "ann")).find((one) => one.document === letter)?.holder, null);
    assert.deepEqual(await open(w, "ann", letter), ["not_the_receiver"]);
    member.active = true;
    assert.deepEqual(await open(w, "bo", letter), [{ opened: [letter] }]);
  },

  "what is handed on goes with its files and copies, to a member who has joined a project of each": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    await w.ready();
    const count = heldInConfidence(capturingOf(w));
    const archive = await bring(w, "ann", "an archive", { limitedTo: [TIPS], zip: true });
    const file = await cut(w, archive, 0, "a file of it");
    const copy = await copyOf(w, "ann", file, "a copy of the file", { limitedTo: [TIPS] });
    // The file is one piece with its archive; the copy is another.
    assert.deepEqual([await count(ann), await count(bo)], [2, 0]);

    assert.deepEqual(await hand(w, "bo", "ann", archive), ["not_the_receiver"]);
    for (const nobody of ["ann", "cy", "dee", "zed"])
      assert.deepEqual(await hand(w, "ann", nobody, archive), ["cannot_hold"]);
    assert.deepEqual(await hand(w, "ann", "bo", archive, copy), [
      { handed: [archive, file, copy] },
      { handed: [copy] },
    ]);
    assert.deepEqual([await count(ann), await count(bo)], [0, 2]);
    // The giver takes nothing back, and who brought it in stays as it was.
    assert.deepEqual(await hand(w, "ann", "bo", archive), ["not_the_receiver"]);
    assert.deepEqual(await open(w, "ann", archive), ["not_the_receiver"]);
    const [last] = await listed(w, "bo");
    assert.partialDeepStrictEqual(last, { document: copy, receivedBy: ann, holder: bo, mayOpen: true });
    // A copy doesn't open with what it was made from.
    assert.deepEqual(await open(w, "bo", archive), [{ opened: [archive, file] }]);
    assert.equal(isLimited(w, copy), true);

    // What is limited to a project the receiver hasn't joined is handed on first, by itself.
    const letter = await bring(w, "ann", "a letter");
    const part = await copyOf(w, "ann", letter, "a copy for the other project", { limitedTo: [DUES] });
    await w.done("ann", limitToProjects, { documents: [letter], projects: [TIPS], reason: REASON });
    assert.deepEqual(limitsOf(stateOf(w), part), [DUES]);
    assert.deepEqual(await hand(w, "ann", "bo", letter), ["cannot_hold"]);
    assert.equal(holderOf(w, letter), ann);
    assert.deepEqual(await hand(w, "ann", "cy", part), [{ handed: [part] }]);
    assert.deepEqual(await hand(w, "ann", "bo", letter), [{ handed: [letter] }]);
    assert.equal(holderOf(w, part), cy);

    // That dee is in a project the giver doesn't see isn't told by accepting them.
    const other = await bring(w, "ann", "another letter", { limitedTo: [TIPS, MINE] });
    await hand(w, "ann", "bo", other);
    w.here.projects.get(MINE)?.joined.add("dee");
    assert.deepEqual(await hand(w, "bo", "dee", other), ["cannot_hold"]);
    assert.deepEqual((await listed(w, "bo")).find((one) => one.document === other)?.limitedTo, [TIPS]);
  },

  "limiting takes every file and every open copy with it, and tells of what rests on them only what is seen": async (
    storage,
    env,
  ) => {
    const w = world(storage, env, { resting: [RESTS] });
    const archive = await bring(w, "ann", "an archive", { zip: true });
    const file = await cut(w, archive, 0, "a file of it");
    const copy = await copyOf(w, "bo", file, "a copy bo made");
    const limit = (who: Who, projects: readonly Id<string>[], reason = REASON) =>
      w.ask(who, limitToProjects, { documents: [archive], projects, reason });

    // Nobody can tell yet what rests on it. A norm the caller sees, one they don't and no answer are said alike.
    const untold = await limit("ann", [TIPS]);
    assert.partialDeepStrictEqual(untold, { ok: false, code: "rests_elsewhere" });
    const answers: { rests: ReturnType<RestingReader> } = { rests: null };
    const asked: Parameters<RestingReader>[] = [];
    value(
      registerRestingReader(capturingOf(w), RESTS, (...given) => {
        asked.push(given);
        return answers.rests;
      }),
    );
    assert.deepEqual(await limit("ann", [TIPS]), untold);
    const seen = await bring(w, "bo", "what ann sees");
    const unseen = await bring(w, "cy", "what bo doesn't see", { limitedTo: [DUES] });
    w.here.projects.get(DUES)?.owners.delete("ann");
    answers.rests = [unseen];
    assert.deepEqual(await limit("ann", [TIPS]), untold);
    answers.rests = [unseen, seen];
    assert.deepEqual(itemsOf(await limit("ann", [TIPS])), [seen]);
    // It is asked of all that would be limited, and over every project, the hidden included.
    const [documents, within, projects] = asked.at(-1) ?? [];
    assert.deepEqual([documents, within], [[archive, file, copy], [TIPS]]);
    assert.deepEqual(new Set(projects), new Set([TIPS, DUES, MINE]));

    answers.rests = [];
    assert.partialDeepStrictEqual(await limit("ann", [DUES]), { code: "restriction_unseen" });
    assert.partialDeepStrictEqual(await limit("ann", []), { code: "restriction_malformed" });
    assert.partialDeepStrictEqual(await limit("bo", [TIPS]), { code: "not_the_receiver", items: [archive] });
    assert.equal(
      [archive, file, copy].some((one) => isLimited(w, one)),
      false,
    );
    assert.equal(holderOf(w, copy), bo);
    assert.deepEqual(value(await limit("ann", [TIPS])), { limited: [archive, file, copy], othersMayHaveRead: true });
    assert.deepEqual([holderOf(w, copy), isLimited(w, copy)], [ann, true]);
    assert.partialDeepStrictEqual(await mayBeOpened(w, "cy", copy), { code: "document_unknown" });
    assert.partialDeepStrictEqual(await limit("ann", [TIPS]), { code: "limited_already", items: [archive] });

    // A file is handed on with its copy, and once all is open again they are still that member's to limit.
    await hand(w, "ann", "bo", file);
    assert.deepEqual(await open(w, "bo", file, copy), [{ opened: [file] }, { opened: [copy] }]);
    assert.deepEqual(await open(w, "ann", archive), [{ opened: [archive] }]);
    assert.partialDeepStrictEqual(await limit("ann", [TIPS]), { code: "not_the_receiver", items: [file, copy] });
  },

  "nothing is limited that was published, that another member brought in too, or that is open elsewhere": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const limit = async (who: Who, ...documents: readonly string[]) => {
      const answer = await w.ask(who, limitToProjects, { documents, projects: [TIPS], reason: REASON });
      return answer.ok ? answer.value.limited : [answer.code, ...(itemsOf(answer) ?? [])];
    };

    // The same copy of two letters: with the one goes what was made of the other's.
    const mine = await bring(w, "ann", "ann's letter");
    const theirs = await bring(w, "bo", "bo's letter");
    const copy = await copyOf(w, "ann", mine, "the same copy");
    assert.equal(await copyOf(w, "bo", theirs, "the same copy"), copy);
    assert.deepEqual(await limit("ann", mine), ["brought_by_another", copy]);
    assert.deepEqual(await limit("bo", theirs), ["brought_by_another", copy]);
    const both = await bring(w, "ann", "a letter to them both");
    assert.equal(await bring(w, "bo", "a letter to them both"), both);
    assert.deepEqual(await limit("ann", both), ["brought_by_another", both]);
    // Two letters of one member's, with one copy: it goes with either.
    const second = await bring(w, "ann", "ann's second letter");
    const third = await bring(w, "ann", "ann's third letter");
    const shared = await copyOf(w, "bo", second, "one copy of two");
    await copyOf(w, "bo", third, "one copy of two");
    assert.deepEqual(await limit("ann", third), [third, shared]);

    // An archive that was found to be published: its file and a copy of that stay so once it is gone.
    const archive = await bring(w, "ann", "an archive", { zip: true });
    const file = await cut(w, archive, 0, "a published file");
    const made = await copyOf(w, "ann", file, "a copy of a published file");
    await bring(w, "ann", "an archive", {
      zip: true,
      observed: {
        route: "upload",
        locator: { locator: "address", address: "https://records.example.gov/all.zip" },
        source: { source: "stated", giver: "the city" },
      },
    });
    assert.deepEqual(await limit("ann", archive), ["public_not_limited", archive, file, made]);
    const ctx = await w.as("ann");
    for (const document of [archive, file]) {
      state.transact(ctx, (tx) => {
        keepGradesFrom(tx, state, ctx, document);
        return { ok: true, value: null };
      });
      await w.purge(document);
      assert.deepEqual(await limit("ann", made), ["public_not_limited", made]);
    }

    // Bytes a page has as a part, and those of a file in an open archive, are open already.
    const style = await bring(w, "ann", "body { color: red }");
    const page = await bring(w, "dee", "a page");
    state.transact(null, (tx) => {
      const part = { document: page, seq: 0, address: "https://a.example.gov/a.css", kind: "stylesheet" } as const;
      const flags = { reused: false, unprotected: false, signed_in: false };
      insert(tx, PART, { ...part, ...flags, capture: sha256(bytesOf("body { color: red }")) });
      return { ok: true, value: null };
    });
    assert.deepEqual(await limit("ann", style), ["held_openly", page]);
    const outer = await bring(w, "ann", "an outer archive", { zip: true });
    const inner = await cut(w, outer, 0, "a file inside");
    assert.deepEqual(await limit("ann", inner), ["held_openly", outer]);
    assert.deepEqual(await limit("ann", inner, outer), [inner, outer]);
    assert.deepEqual(await limit("ann", "INFO-nonsense"), ["arguments_malformed"]);
  },
});
