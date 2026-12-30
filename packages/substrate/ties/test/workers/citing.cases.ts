// A document is cited only while it is released for use, and a passage only inside its document: every act of ties
// that takes a citation asks the record first and admits what the record cannot tell as unchecked; what is held already
// is read whatever became of its document since.
import assert from "node:assert/strict";
import { findIn, relationshipsRemoved } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { standsOutside } from "@civicsmith/kernel-passages";
import { fire } from "@civicsmith/kernel-scheduler";
import { tombstones } from "@civicsmith/kernel-store";
import { declareRelation, resolve } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptThemeProposal,
  assertConnection,
  asserted,
  attachStepSource,
  chooseMention,
  connectionFrom,
  connectionsOf,
  connectionsResting,
  declareTheme,
  derivationsMade,
  deriveThrough,
  editSystemRule,
  judgeSharedIdentifier,
  placeInTheme,
  proposeForTheme,
  readTheme,
  recordFileMemberships,
  setAsideThemeProposal,
  stepSourcesOf,
  TIES_PACKAGE,
  tiesExpungedUnderHold,
  withdrawFromTheme,
} from "../../contract.ts";
import {
  act,
  capture,
  entity,
  expungeCapture,
  givesWay,
  heldApart,
  OUTSIDE,
  onPage,
  PROJECT_A,
  PROJECT_B,
  ref,
  refusedWith,
  UNCHECKED,
  value,
  type World,
  world,
} from "./support.ts";

type Answered = Promise<Parameters<typeof refusedWith<unknown, string, object>>[0]>;

/** Every act that cites a passage, each citing a page of a document that holds its captured bytes. */
async function citing(w: World) {
  const doc = capture(w, { original: true });
  const [item, file] = [capture(w, { original: true }), capture(w, { original: true })];
  const person = await entity(w, "Pat Lee", "person", ["Pat Lee"]);
  const body = await entity(w, "Harbor Council", "body");
  const relation = value(
    await act(w, declareRelation, { from: person, to: body, kind: "member_of", justification: "sits", cites: null }),
  ).written.relation;
  for (const document of [doc, item])
    value(await act(w, resolve, { document, references: [ref(document, "Pat Lee"), ref(document, "Pat Lee", 1)] }));
  value(await act(w, deriveThrough, { entity: person, bound: null }));
  const [derived] = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
  const theme = value(await act(w, declareTheme, { name: "Water", test: "It is about water." })).written.id;
  const acts: Record<string, () => Answered> = {
    attachStepSource: () => act(w, attachStepSource, { relation, entity: person, passage: onPage(doc, 2) }),
    recordFileMemberships: () => act(w, recordFileMemberships, { memberships: [{ item, file, basis: onPage(doc) }] }),
    placeInTheme: () => act(w, placeInTheme, { theme, target: onPage(doc, 3), note: null }),
    chooseMention: () =>
      act(w, chooseMention, {
        connection: derived?.id,
        end: derived?.from === doc ? "from" : "to",
        reference: ref(doc, "Pat Lee", 1),
      }),
    proposeForTheme: () =>
      act(
        w,
        proposeForTheme,
        { request: null, proposal: { theme, target: onPage(doc, 4), note: "It says so." } },
        w.ctx.assistant,
      ),
  };
  return { doc, item, file, person, relation, theme, acts };
}

const proposed = (theme: string, target: unknown) => ({
  request: null,
  proposal: { theme, target, note: "It says so." },
});

const ASKED = {
  ...{ types: null, terms: null, entities: null, fields: [], on: null, order: null, after: null, limit: 50 },
};

/** The tables of ties' in which a text stands anywhere. */
const heldIn = (s: DurableObjectState, text: string) =>
  s.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%substrate_ties%'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => JSON.stringify(s.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(text));

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:tnxf4b — The removal of cited material is never silent
  "what an expunged document says is gone from ties, whoever asserted it, and the entity is derived through again":
    async (s) => {
      const w = await world(s);
      const { doc, item, person, theme, relation, acts } = await citing(w);
      const second = capture(w, { original: true });
      const [one, two] = [doc, second].map((document) => ({ document, value: "C12345" }));
      w.texts.set(doc, "C12345").set(second, "C12345");
      w.origins.set(doc, "city-clerk").set(second, "county-assessor");
      await acts.attachStepSource?.();
      await acts.recordFileMemberships?.();
      await acts.placeInTheme?.();
      await acts.chooseMention?.();
      const { proposal } = value(await act(w, proposeForTheme, proposed(theme, onPage(item, 11)), w.ctx.assistant));
      const instead = { theme, target: onPage(doc, 5), note: "Here instead." };
      value(await act(w, acceptThemeProposal, { proposal, taken: { uptake: "edited", content: instead } }));
      const judged = { space: "project", first: one, second: two, reading: "agrees" };
      const { connection } = value(await act(w, judgeSharedIdentifier, judged)).written;
      const said = ['page 1"', 'page 2"', 'page 3"', 'page 4"', 'page 6"', "C12345", "Here instead."];
      const standing = () => said.filter((text) => heldIn(s, JSON.stringify(text).slice(1, -1)).length > 0);
      assert.deepEqual(standing(), said);
      await fire(w.scheduler);
      const last = derivationsMade(w.ties, null, 10);
      const strongest = last.derivations.at(-1)?.strongest;
      assert.ok(connection !== null && strongest !== null && strongest !== undefined);
      const kept = () => heldIn(s, strongest.connection);
      assert.ok(kept().length > 1);

      await expungeCapture(w, doc, { ground: "confidential" });
      w.holds.add("whole");
      await fire(w.scheduler);
      assert.deepEqual(standing(), []);
      assert.equal(kept().length, 1, "a derivation belongs to no document, so any hold keeps it");
      assert.equal(derivationsMade(w.ties, null, 10).derivations.at(-1)?.strongest, null, "told to nobody");
      assert.deepEqual(stepSourcesOf(w.ties, w.ctx.ada, relation), [], "one that cited it is not shown to all");
      const of = async (node: string) =>
        value(await act(w, connectionsOf, { of: node, after: null, limit: 10 }, w.ctx.ada)).items;
      assert.deepEqual([await of(person), await of(second)], [[], []]);
      await fire(w.scheduler);
      const { derivations } = derivationsMade(w.ties, last.next, 10);
      assert.deepEqual(
        derivations.map((made) => [made.entity, made.documents, made.pairs]),
        [[person, [item], 0]],
        "told once",
      );

      w.holds.clear();
      w.clock.advance(86_400_000);
      await fire(w.scheduler);
      assert.deepEqual(kept(), []);
      assert.deepEqual(tiesExpungedUnderHold(w.ties, null, 10).expunged, [], "it waited for the hold");
      const keys = tombstones(heldApart(s), 0, 100)
        .tombstones.filter(({ owner }) => owner === TIES_PACKAGE.name)
        .map(({ table }) => table as string);
      assert.ok(["placement", "derivation_made", "gone_document"].every((table) => keys.includes(table)));
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what was read in a letter's file that gave way is hidden at once and goes, and what is read in the copy is held anew":
    async (s) => {
      const w = await world(s);
      const { doc: letter, item, person, theme, relation, acts } = await citing(w);
      const [confidence, court] = [capture(w, { original: true }), capture(w, { original: true })];
      const [one, two] = [letter, item].map((document) => ({ document, value: "C12345" }));
      w.texts.set(letter, "C12345").set(item, "C12345");
      w.origins.set(letter, "city-clerk").set(item, "county-assessor");
      const word = { from: letter, to: item, nature: "referential", basis: "She sent both." };
      const { id: asserted_ } = value(await act(w, assertConnection, word)).written;
      const resting = connectionsResting(w.ties, standsOutside(w.captures.hold, {}));
      const aside = proposed(theme, onPage(letter, 8));
      /** Everything ties holds of the letter: read there, chosen, placed, proposed and set aside. */
      const reads = async () => {
        value(await act(w, resolve, { document: letter, references: [0, 1].map((at) => ref(letter, "Pat Lee", at)) }));
        value(await act(w, deriveThrough, { entity: person, bound: null }));
        for (const does of Object.values(acts)) value((await does()) as never);
        value(await act(w, judgeSharedIdentifier, { space: "project", first: one, second: two, reading: "agrees" }));
        const { proposal } = value(await act(w, proposeForTheme, aside, w.ctx.assistant));
        value(await act(w, setAsideThemeProposal, { proposal, reason: null }));
        refusedWith(await act(w, proposeForTheme, aside, w.ctx.assistant), "proposal_set_aside");
      };
      /** What the reads answer of the letter, by kind; the mentions of it a connection rests on; and the last strongest. */
      const shown = async () => {
        const of = async (node: string) =>
          value(await act(w, connectionsOf, { of: node, after: null, limit: 10 })).items.map((c) => c.kind);
        const placed = value(await act(w, readTheme, { theme, limit: 10 }));
        const found = value(
          findIn(w.reader, w.ctx.ann, TIES_PACKAGE.name, { ...ASKED, documents: [letter] as never }),
        ).items;
        return {
          item: (await of(item)).toSorted(),
          relation: stepSourcesOf(w.ties, w.ctx.ann, relation).length,
          placed: [placed.members, placed.hunches, placed.takenOut.placements].map((of) => of.length),
          strongest: derivationsMade(w.ties, null, 100).derivations.at(-1)?.strongest?.connection ?? null,
          found: found.length,
          resting: resting([letter as never], [PROJECT_A], [PROJECT_A, PROJECT_B])?.length,
        };
      };
      const NOTHING = {
        ...{ item: ["asserted_referential"], relation: 0, placed: [0, 0, 0], strongest: null, found: 0 },
        resting: 1,
      };
      /** The days on which a call is told that a connection of the item, of Pat and of the letter went, and a placement. */
      const notes = async (ctx: CallContext) => {
        const told = [value(await act(w, readTheme, { theme, limit: 10 }, ctx)).removed];
        for (const of of [item, person, letter])
          told.push(value(await act(w, connectionsOf, { of, after: null, limit: 10 }, ctx)).removed);
        return told.map((of) => of.map((one) => (one.document === letter ? one.on : "another")).join());
      };
      const UNTOLD = ["", "", "", ""];
      const said = ['page 2"', 'page 3"', 'page 4"', 'page 9"', "C12345"];
      const standing = () => said.filter((text) => heldIn(s, JSON.stringify(text).slice(1, -1)).length > 0);

      // Read, and the file gives way on a confidence that a hold stops: hidden before any run, and kept.
      await reads();
      const before = await shown();
      const kinds = ["asserted_referential", "file_member", "mentioned_together", "shared_identifier"];
      assert.deepEqual([before.item, before.relation, before.placed], [kinds, 1, [1, 1, 1]]);
      const { strongest: derived } = before;
      assert.ok(derived !== null);
      const hunch = value(await act(w, readTheme, { theme, limit: 10 })).hunches[0]?.proposal;
      assert.deepEqual(await notes(w.ctx.ann), UNTOLD);
      await expungeCapture(w, confidence, { ground: "confidential" });
      await expungeCapture(w, court, { ground: "court_order", order: "Order 14" });
      w.clock.advance(86_400_000 / 4);
      await givesWay(w, letter, confidence);
      assert.deepEqual(await shown(), NOTHING);
      // Whoever could not see the document removed is told of no connection, for one joins a person to the letter.
      const day = "2026-12-21";
      const TOLD = [day, day, day, day];
      assert.deepEqual([await notes(w.ctx.ann), await notes(w.ctx.bo)], [TOLD, [day, "", "", ""]]);
      const walked = (ctx: CallContext) =>
        [theme, person].map((node) =>
          relationshipsRemoved(w.reader, ctx, TIES_PACKAGE.name, { node: node as Id<string>, kinds: null }).map(
            ({ on }) => on,
          ),
        );
      assert.deepEqual(
        [walked(w.ctx.ann), walked(w.ctx.bo)],
        [
          [[day], [day]],
          [[day], []],
        ],
      );
      assert.deepEqual(await notes(w.ctx.assistant), [day, "", "", ""], "a page of connections says `membersOnly`");
      const up = { proposal: hunch, taken: { uptake: "as_proposed" } };
      refusedWith(await act(w, acceptThemeProposal, up), "proposal_unknown");
      w.holds.add(letter).add("whole");
      await fire(w.scheduler);
      assert.deepEqual([await shown(), standing(), await notes(w.ctx.ann)], [NOTHING, said, TOLD]);

      // The same is read in the copy, in the very millisecond: held anew beside what waits, and no choice is taken over.
      value(
        await act(w, resolve, { document: letter, references: [ref(letter, "Pat Lee"), ref(letter, "Pat Lee", 1)] }),
      );
      assert.deepEqual(
        [(await shown()).item, await notes(w.ctx.ann)],
        [NOTHING.item, TOLD],
        "nor is the old pair back",
      );
      value(await act(w, deriveThrough, { entity: person, bound: null }));
      const chosen = (ctx: CallContext) => {
        const { mentions } = value(connectionFrom(w.ties, ctx, derived, letter));
        return [mentions?.by, mentions?.lapsed, mentions?.removed.map((one) => one.on).join()];
      };
      assert.deepEqual(
        [chosen(w.ctx.ann), chosen(w.ctx.bo)],
        [
          ["machine", null, day],
          ["machine", null, ""],
        ],
      );
      await reads();
      assert.deepEqual([await shown(), await notes(w.ctx.ann)], [before, TOLD], "a list read again keeps its note");
      assert.deepEqual(chosen(w.ctx.ann), ["member", null, ""], "till a member chooses again");

      // No hold stops a court's order: what was read in both files goes with the second, and what a member said stays.
      w.clock.advance(86_400_000 / 4);
      await givesWay(w, letter, court);
      assert.deepEqual(await shown(), NOTHING);
      assert.deepEqual([await notes(w.ctx.ann), await notes(w.ctx.bo)], [TOLD, TOLD]);
      await fire(w.scheduler);
      assert.deepEqual([await shown(), standing(), heldIn(s, derived)], [NOTHING, [], []]);
      assert.deepEqual([await notes(w.ctx.ann), await notes(w.ctx.bo)], [TOLD, TOLD], "told alike once the rows went");
      assert.equal(value(await act(w, connectionsOf, { of: item, after: null, limit: 10 })).items[0]?.id, asserted_);
      const over = tiesExpungedUnderHold(w.ties, null, 100).expunged.map((told) => told.over);
      assert.equal(over.filter((bundle) => bundle === letter).length, 2, "one for each file");
      assert.ok(over.includes(null), "and the derivations as made, by the hold on the whole store");

      // The letter is deleted: nothing of it is answered though no run has taken it yet, and then it goes.
      await reads();
      assert.deepEqual((await shown()).item, kinds);
      await expungeCapture(w, letter, { ground: "unlawful_to_hold" });
      const [{ derivations }] = [derivationsMade(w.ties, null, 100)];
      assert.deepEqual([stepSourcesOf(w.ties, w.ctx.ann, relation), derivations.at(-1)?.strongest], [[], null]);
      const went = async () =>
        [
          value(await act(w, readTheme, { theme, limit: 10 })).removed,
          value(await act(w, connectionsOf, { of: item, after: null, limit: 10 })).removed,
        ].map((notes) => notes.map((one) => [one.went, one.document]));
      const gone = [[["document", letter]], [["document", letter]]];
      assert.deepEqual(await went(), gone);
      await fire(w.scheduler);
      assert.deepEqual([standing(), await went()], [[], gone], "told alike once it is removed");
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "no act cites a document held out of use, or a passage outside it, and each names the document": async (state) => {
    const w = await world(state);
    const { doc, item, file, theme, relation, acts } = await citing(w);
    w.outOfUse.add(doc);
    for (const [name, cite] of Object.entries(acts))
      assert.deepEqual(
        await cite(),
        { ok: false, code: "document_not_in_use", items: [doc], heldFor: "scan_pending" },
        name,
      );
    w.outOfUse.clear();
    w.passages.set(doc, "outside");
    for (const [name, cite] of Object.entries(acts))
      assert.deepEqual(await cite(), { ok: false, code: "passage_outside", items: [doc], outside: OUTSIDE }, name);
    assert.deepEqual(stepSourcesOf(w.ties, w.ctx.ann, relation), []);
    const read = value(await act(w, readTheme, { theme, limit: 10 }));
    assert.deepEqual([read.members, read.hunches], [[], []]);
    w.passages.clear();
    for (const end of [item, file]) {
      w.outOfUse.add(end);
      refusedWith(await (acts.recordFileMemberships as () => Answered)(), "document_not_in_use", [end]);
      w.outOfUse.clear();
    }
    assert.deepEqual(value(await act(w, asserted, { document: item, limit: 10 })).containment, []);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a member connects no document held out of use, at either end": async (state) => {
    const w = await world(state);
    const [held, open] = [capture(w, { original: true }), capture(w)];
    w.outOfUse.add(held);
    for (const [from, to] of [
      [held, open],
      [open, held],
    ])
      refusedWith(
        await act(w, assertConnection, { from, to, nature: "referential", basis: "I was told." }),
        "document_not_in_use",
        [held],
      );
    w.outOfUse.clear();
    const args = { from: held, to: open, nature: "referential", basis: "I was told." };
    const { id } = value(await act(w, assertConnection, args)).written;
    w.outOfUse.add(held);
    assert.deepEqual(
      value(await act(w, connectionsOf, { of: open, after: null, limit: 10 })).items.map((one) => one.id),
      [id],
    );
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a passage the record cannot tell of is cited, and what cites it says so wherever it is read": async (state) => {
    const w = await world(state);
    const { doc, item, theme, relation, acts } = await citing(w);
    value(await (acts.recordFileMemberships as () => Answered)());
    const membership = async () => value(await act(w, asserted, { document: item, limit: 10 })).containment[0];
    assert.equal((await membership())?.unchecked, undefined);
    w.passages.set(doc, "untold");
    for (const [name, cite] of Object.entries(acts)) assert.ok((await cite()).ok, name);
    w.passages.clear();
    assert.deepEqual((await membership())?.unchecked, UNCHECKED);
    assert.deepEqual(
      stepSourcesOf(w.ties, w.ctx.ann, relation).map((one) => one.unchecked),
      [UNCHECKED],
    );
    const read = value(await act(w, readTheme, { theme, limit: 10 }));
    assert.deepEqual([read.members[0]?.unchecked, read.hunches[0]?.unchecked], [UNCHECKED, UNCHECKED]);
    const proposal = read.hunches[0]?.proposal;
    const taken = value(await act(w, acceptThemeProposal, { proposal, taken: { uptake: "as_proposed" } })).written;
    assert.deepEqual([taken.standing, "unchecked" in taken], ["member", false]);
  },

  "with no passage reader registered each of them is refused, and what cites nothing is done": async (state) => {
    const w = await world(state, { passageReader: false });
    const doc = capture(w);
    const theme = value(await act(w, declareTheme, { name: "Water", test: "It is about water." })).written.id;
    refusedWith(await act(w, placeInTheme, { theme, target: onPage(doc), note: null }), "passages_unreadable");
    refusedWith(await act(w, proposeForTheme, proposed(theme, onPage(doc)), w.ctx.assistant), "passages_unreadable");
    refusedWith(
      await act(w, recordFileMemberships, { memberships: [{ item: doc, file: capture(w), basis: onPage(doc) }] }),
      "passages_unreadable",
    );
    value(await act(w, assertConnection, { from: doc, to: capture(w), nature: "referential", basis: "Told." }));
  },

  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  "a proposed placement's passage is judged again when it is taken up, and one refused stays a hunch": async (
    state,
  ) => {
    const w = await world(state);
    const { doc, theme, acts } = await citing(w);
    value(await (acts.proposeForTheme as () => Answered)());
    const hunch = async () => value(await act(w, readTheme, { theme, limit: 10 })).hunches[0];
    const accept = { proposal: (await hunch())?.proposal, taken: { uptake: "as_proposed" } };
    w.outOfUse.add(doc);
    refusedWith(await act(w, acceptThemeProposal, accept), "document_not_in_use", [doc]);
    const elsewhere = { uptake: "edited", content: { theme, target: onPage(capture(w)), note: "Here, rather." } };
    assert.equal((await hunch())?.proposal, accept.proposal);
    value(await act(w, acceptThemeProposal, { ...accept, taken: elsewhere }));
    assert.equal(await hunch(), undefined);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a hunch rejected while its passage is read is taken up all the same, with both acts kept": async (state) => {
    const w = await world(state);
    const { doc, theme, acts } = await citing(w);
    value(await (acts.proposeForTheme as () => Answered)());
    const proposal = value(await act(w, readTheme, { theme, limit: 10 })).hunches[0]?.proposal;
    const accept = { proposal, taken: { uptake: "as_proposed" } };
    const [taken, rejected] = await Promise.all([
      act(w, acceptThemeProposal, accept),
      act(w, withdrawFromTheme, { theme, target: onPage(doc, 4), reason: "It is not." }),
    ]);
    assert.equal(rejected.ok, true);
    assert.equal(taken.ok, true);
    const { members, takenOut } = value(await act(w, readTheme, { theme, limit: 10 }));
    const [aside] = takenOut.placements;
    assert.deepEqual([members.length, aside?.reason, aside?.taken?.byHandle], [1, "It is not.", "ann"]);
  },

  // canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
  "an extent the passage grammar does not read is malformed": async (state) => {
    const w = await world(state);
    const theme = value(await act(w, declareTheme, { name: "Water", test: "It is about water." })).written.id;
    const target = { document: capture(w), extent: { kind: "pdf-page", ref: "page 1" } };
    refusedWith(await act(w, placeInTheme, { theme, target, note: null }), "arguments_malformed");
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  // canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
  "a derived connection says it is unchecked where a reference it was made on is, or the mention a member chose":
    async (state) => {
      const w = await world(state);
      const { doc, item, person, acts } = await citing(w);
      const read = async () => value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
      const found = () =>
        value(
          findIn(w.reader, w.ctx.ann, TIES_PACKAGE.name, {
            types: null,
            terms: null,
            entities: null,
            documents: null,
            fields: [{ field: "kind", is: "=", value: "mentioned_together" }],
            on: null,
            order: null,
            after: null,
            limit: 10,
          }),
        ).items.map((one) => one.shown.some(({ part, value }) => part === "unchecked" && value === "page_count"));
      assert.deepEqual([(await read()).map((one) => "unchecked" in one), found()], [[false], [false]]);
      w.passages.set(doc, "untold");
      const chosen = value(await (acts.chooseMention as () => Answered)()) as { readonly written: object };
      w.passages.clear();
      assert.equal("unchecked" in chosen.written, true);
      assert.deepEqual([(await read()).map((one) => one.unchecked), found()], [[UNCHECKED], [true]]);
      value(await (acts.chooseMention as () => Answered)());
      assert.deepEqual([(await read()).map((one) => "unchecked" in one), found()], [[false], [false]]);
      const other = await entity(w, "Cal Reyes", "person", ["Cal Reyes"]);
      w.passages.set(item, "untold");
      for (const document of [doc, item])
        value(await act(w, resolve, { document, references: [ref(document, "Cal Reyes", 5)] }));
      w.passages.clear();
      value(await act(w, deriveThrough, { entity: other, bound: null }));
      const [derived] = value(await act(w, connectionsOf, { of: other, after: null, limit: 10 })).items;
      assert.deepEqual(derived?.unchecked, UNCHECKED);
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a derivation makes no new pair with a document out of use, says the set is cut, and leaves one held as it was":
    async (state) => {
      const w = await world(state);
      const { doc, item, person } = await citing(w);
      const late = capture(w, { original: true });
      value(await act(w, resolve, { document: late, references: [ref(late, "Pat Lee")] }));
      const read = async () => value(await act(w, connectionsOf, { of: person, after: null, limit: 10 }));
      const before = (await read()).items;
      w.outOfUse.add(doc);
      w.clock.advance(86_400_000);
      const cut = value(await act(w, deriveThrough, { entity: person, bound: null })).written;
      assert.deepEqual([cut.documents, cut.pairs, cut.truncated], [3, 1, true]);
      const page = await read();
      assert.equal(page.truncated, true);
      const ends = (one: { readonly from: string; readonly to: string }) => [one.from, one.to].sort().join();
      assert.deepEqual(page.items.map(ends).sort(), [[doc, item].sort().join(), [item, late].sort().join()].sort());
      assert.deepEqual(
        page.items.filter((one) => ends(one) === [doc, item].sort().join()),
        before,
        "the pair held already is as it was",
      );
      w.outOfUse.clear();
      const whole = value(await act(w, deriveThrough, { entity: person, bound: null })).written;
      assert.deepEqual([whole.pairs, whole.truncated, (await read()).truncated], [3, false, false]);
    },

  // canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
  "a rule turned off while a membership's passage is read holds none": async (state) => {
    const w = await world(state);
    const { item, acts } = await citing(w);
    const off = { rule: "file_containment", enabled: false, pairBound: null, revises: 1, reason: "Too often wrong." };
    const [recorded, edited] = await Promise.all([
      (acts.recordFileMemberships as () => Answered)(),
      act(w, editSystemRule, off),
    ]);
    assert.equal(edited.ok, true);
    assert.deepEqual((value(recorded) as { readonly written: unknown }).written, []);
    assert.deepEqual(value(await act(w, asserted, { document: item, limit: 10 })).containment, []);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "an act naming two documents held out of use names both, and says of neither why it is held": async (state) => {
    const w = await world(state);
    const [from, to] = [capture(w, { original: true }), capture(w, { original: true })];
    for (const one of [from, to]) w.outOfUse.add(one);
    assert.deepEqual(await act(w, assertConnection, { from, to, nature: "referential", basis: "I was told." }), {
      ok: false,
      code: "document_not_in_use",
      items: [from, to],
    });
  },
});
