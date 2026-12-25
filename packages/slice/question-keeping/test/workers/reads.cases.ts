import assert from "node:assert/strict";
import { focusOf } from "@civicsmith/kernel-record";
import * as kernelStore from "@civicsmith/kernel-store";
import { transact } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { caseFileOf, publishedEdition } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { sealing } from "@civicsmith/world-published/publishers";
import {
  actsHeld,
  type HeldLeg,
  type HeldQuestion,
  heldChangesAfter,
  heldFlag,
  heldQuestion,
  hunchOwed,
  legsNaming,
  QUESTION_KEEPING_PACKAGE,
  type QuestionChanged,
  type QuestionPosition,
  questionsFrom,
  settleHeldFlag,
  targetsSeen,
} from "../../contract.ts";
import {
  AT,
  asked,
  type Ctx,
  code,
  content,
  expunged,
  on,
  SURFACED,
  versionOf,
  type World,
  wait,
  wrote,
} from "./support.ts";
import { DUES, id, MINE, TIPS, value, world } from "./world.ts";

const stood = (more: Partial<NonNullable<HeldLeg["stood"]>> = {}): NonNullable<HeldLeg["stood"]> => ({
  limited: null,
  startedBy: null,
  cited: null,
  through: [],
  compared: null,
  ...more,
});
const onCase = (of: string, finding: HeldQuestion, edition = 1) =>
  on({ kind: "published_case", case: of, edition, finding: finding.id } as unknown as LegTarget);
const EVENT = "EVT-2026-aaaaaaaaaaaaaaaa";

/** What was told since a position. */
const told = (w: World, after: QuestionPosition | null): readonly (readonly [string, QuestionChanged["what"]])[] =>
  heldChangesAfter(w.held, after, 1000).changes.map(({ question, what }) => [question, what]);
const latest = (w: World) => heldChangesAfter(w.held, null, 1000).next;
const settle = (w: World, ctx: Ctx, question: HeldQuestion) =>
  transact(
    w.start.store,
    { producedBy: { component: QUESTION_KEEPING_PACKAGE.name, version: "0.1.0" }, actor: ctx.caller },
    (tx) => {
      settleHeldFlag(w.held, tx, ctx, question.id, "REEV-1");
      return { ok: true, value: true };
    },
  );

export const Cases = casesObject({
  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "what is set off elsewhere reaches each question that names the thing once, and is told of; a re-evaluation clears it":
    async (state, env) => {
      const w = await world(state, env);
      const ann = await w.as("ann");
      const document = await w.document(null);
      w.rows.set(EVENT, null);
      const cites = asked(w, ann, { legs: [on(content(document))] });
      const through = asked(w, ann, {
        words: "When was it?",
        legs: [on(content(await w.document(null)), { stood: stood({ through: [id(EVENT)] }) })],
      });
      const other = asked(w, ann, { words: "Who signed?", legs: [on(content(await w.document(null)))] });
      const before = latest(w);
      await w.remove(document);
      await w.moved(EVENT);
      await w.fire();
      assert.deepEqual(
        new Set(told(w, before).map(([one, what]) => `${one} ${what}`)),
        new Set([`${cites.id} flagged`, `${through.id} flagged`]),
      );
      assert.equal(told(w, before).length, 2);
      assert.deepEqual(
        [cites, through, other].map((one) =>
          heldFlag(w.held, one.id).map(({ cause, source, edition }) => [cause, source, edition]),
        ),
        [[["gated_deletion", document, null]], [["date_moved", EVENT, null]], []],
      );
      const after = latest(w);
      settle(w, ann, cites);
      assert.deepEqual(heldFlag(w.held, cites.id), []);
      assert.throws(() => settle(w, ann, cites));
      // What a member judges by is no other for it, and nothing is brought twice.
      assert.equal(w.read(ann, cites.id).seen, cites.seen);
      await w.fire();
      assert.deepEqual([told(w, after), heldFlag(w.held, cites.id)], [[], []]);

      // Set off, and before the consumer comes to it the flag is settled, or the leg moves to another thing.
      settle(w, ann, through);
      const past = latest(w);
      w.clock.advance(1);
      await w.moved(EVENT);
      settle(w, ann, through);
      assert.deepEqual(told(w, past), [[through.id, "flagged"]]);
      w.clock.advance(1);
      await w.moved(EVENT);
      wrote(w, ann, through, "leg_narrowed", { live: { legs: [on(content(await w.document(null)))], grounds: [] } });
      await w.fire();
      assert.deepEqual(told(w, past), [
        [through.id, "flagged"],
        [through.id, "flagged"],
        [through.id, "basis"],
      ]);
    },

  // canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
  // canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  "an edition superseded, withdrawn or withheld whole flags what rests on its case, and says which; one that stands does not":
    async (state, env) => {
      const w = await world(state, env);
      const ann = await w.as("ann");
      const finding = asked(w, ann);
      const of = await w.publish(finding.id);
      const cites = asked(w, ann, { words: "Was it lawful?", legs: [onCase(of, finding)] });
      const became = () => heldFlag(w.held, cites.id).map(({ source, edition }) => [source, edition]);
      await w.fire();
      assert.deepEqual(became(), []);
      const [{ body, facts }, whole] = [
        sealing([{ part: "field", edition: 1, at: "title" }]),
        sealing([{ part: "edition" }]),
      ];
      await w.publish(finding.id, of);
      await w.place(of, body, facts);
      await w.fire();
      const one = (edition: number, how: string) => [of, { at: { case: of, edition }, became: how }];
      assert.deepEqual(became(), [one(1, "superseded")]);
      await w.place(of, { kind: "withdrawal", shelf: "listed", reason: "It rests on a mistake." }, { brings: null }, 2);
      await w.place(of, whole.body, whole.facts);
      await w.fire();
      assert.deepEqual(became(), [one(1, "superseded"), one(2, "withdrawn"), one(1, "withheld")]);
      // An order on the file that is the edition's text withholds the edition.
      const second = { case: of, edition: 2 };
      const { sha256 } = value(publishedEdition(w.start.publication, second));
      const { files } = value(caseFileOf(w.start.publication, second)).manifest;
      const path = files.find((file) => file.sha256 === sha256)?.path ?? assert.fail("no file is the text");
      const text = sealing([{ part: "file", edition: 2, path }]);
      await w.place(of, text.body, text.facts, 2);
      await w.fire();
      assert.deepEqual(became().at(-1), one(2, "withheld"));
      const flagged = told(w, null).filter(([question, what]) => question === cites.id && what === "flagged");
      assert.equal(flagged.length, 4);
    },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "in a copy put back what was purged stays hidden, a flag keeps its edition, and nothing is told or numbered twice":
    async (state, env) => {
      const w = await world(state, env);
      const ann = await w.as("ann");
      const [first, second, gone] = [await w.document(null), await w.document(null), await w.document(null)];
      const legs = [first, second, gone].map((document) => on(content(document)));
      const [leg] = legs as [HeldLeg];
      const opened = asked(w, ann, { legs, project: TIPS });
      const cites = wrote(
        w,
        ann,
        opened,
        "cited_copy_kept",
        {},
        { said: { on: { leg: leg.leg, target: leg.target, stood: stood() } } },
      );
      const of = await w.publish(cites.id);
      const above = asked(w, ann, { words: "Was it lawful?", legs: [onCase(of, cites)] });
      await w.publish(cites.id, of);
      await w.remove(gone);
      await w.purge(first);
      // The day's turn takes the legs at one firing and the history at the next.
      await w.fire();
      await w.fire();
      const marks = () => w.read(ann, cites.id).live.legs.map((one) => one.stood?.limited);
      const line = () => actsHeld(w.held, cites.id, null, 1)[0]?.on?.stood?.limited;
      assert.deepEqual([marks(), line()], [["purged", null, null], "purged"]);
      // Purged after the day's turn, so that the word is not written yet as the copy is taken.
      await w.purge(second);
      await w.fire();
      assert.deepEqual(marks(), ["purged", null, null]);
      assert.equal(heldFlag(w.held, cites.id)[0]?.source, gone);
      settle(w, ann, cites);
      // Set off by another package of this scope, and still under the flag as the copy is taken.
      w.rows.set(EVENT, null);
      asked(w, ann, {
        words: "When was it?",
        legs: [on(content(await w.document(null)), { stood: stood({ through: [id(EVENT)] }) })],
      });
      await w.moved(EVENT);
      await w.fire();
      const flagOf = heldFlag(w.held, above.id);
      assert.deepEqual(flagOf[0]?.edition?.became, "superseded");
      const [read, feed] = [w.read(ann, cites.id), told(w, null)];
      const last = latest(w);

      const copy = takeCopy(kernelStore, state, w.store, QUESTION_KEEPING_PACKAGE.name);
      await state.storage.deleteAll();
      const back = await world(state, env);
      putBack(kernelStore, back.store, QUESTION_KEEPING_PACKAGE.name, copy);
      for (const one of back.rebuilds()) rebuilt(one);
      const ours = (name: string) => name.startsWith("meaning/slice-question-keeping/");
      assert.deepEqual(differing(state, copy).filter(ours), [
        "meaning/slice-question-keeping/asked_in",
        "meaning/slice-question-keeping/kept",
        "meaning/slice-question-keeping/stamp_key",
      ]);
      const eve = await back.as("ann");
      const now = value(heldQuestion(back.held, eve, cites.id));
      // The project it was asked in never leaves, and a stamp is this installation's own.
      assert.deepEqual({ ...now, seen: null }, { ...read, askedIn: null, seen: null });
      assert.deepEqual(targetsSeen(back.held, eve, now.live.legs), ["withheld", "withheld", "seen"]);
      assert.deepEqual([heldFlag(back.held, above.id), told(back, null)], [flagOf, feed]);
      // Which project a hold on it would be a hold on can't be told there, and it isn't said that there was none.
      assert.deepEqual(focusOf(back.start.record, cites.id), { ok: false, code: "focus_unknown" });
      // Every feed is read again from its start, and nothing that was brought before is brought again.
      await back.fire();
      assert.deepEqual([heldFlag(back.held, above.id), heldFlag(back.held, cites.id)], [flagOf, []]);
      assert.deepEqual(told(back, null), feed);
      asked(back, eve, { words: "And then?" });
      const positions = heldChangesAfter(back.held, last, 1000).changes.map(({ position }) => position);
      assert.equal(positions.length > 0 && positions.every((position) => position > (last ?? 0)), true);
    },

  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "once everything is purged a question is asked and read as before": async (state, env) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    asked(w, ann);
    await w.purge(null);
    const { id, seen } = asked(w, ann);
    assert.equal(w.read(ann, id).seen, seen);
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "the project a question was asked in, or a wait set in, is told to nobody who may not learn of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [ann, cy] = [await w.as("ann"), await w.as("cy")];
    const { id } = wrote(w, ann, asked(w, ann, { project: TIPS }), "wait_set", {
      waits: [{ ...wait("w1"), setIn: TIPS }],
    });
    const told = (ctx: Ctx) => [w.read(ctx, id).askedIn, w.read(ctx, id).waits[0]?.setIn];
    assert.deepEqual(
      [told(ann), told(cy)],
      [
        [TIPS, TIPS],
        [null, null],
      ],
    );
    // Whoever is not told of it takes nothing of it away.
    wrote(w, cy, w.read(cy, id), "wait_answered", { waits: [{ ...wait("w1"), by: "2027-02-01" }] });
    assert.deepEqual(told(ann), [TIPS, TIPS]);
  },

  // canon:75741y — Severing an edge discharges support, never connection
  "every leg that names a thing, or was graded through it, is found, and says where it stands and whether it counts":
    async (state, env) => {
      const w = await world(state, env);
      const ann = await w.as("ann");
      const [document, event] = [await w.document(null), id(EVENT)];
      w.rows.set(EVENT, null);
      const leg = on(content(document), { stood: stood({ through: [event] }) });
      const one = asked(w, ann, { legs: [leg] });
      const written = wrote(w, ann, one, "version_written", { versions: [versionOf("A", [leg])] });
      const bare = wrote(w, ann, written, "leg_withdrawn", {
        live: { legs: [], grounds: [] },
        withdrawn: [{ leg: { ...leg, hunch: true }, by: "" as never, at: AT }],
      });
      assert.deepEqual([hunchOwed(bare, leg.target), hunchOwed(written, leg.target)], [true, false]);
      const two = asked(w, ann, { words: "Who signed?", legs: [leg] });
      const found = (name: string, after: number | null = null, limit = 10) => {
        const { legs, next } = legsNaming(w.held, id(name), after, limit);
        return { next, legs: legs.map(({ question, version, live, through }) => [question, version, live, through]) };
      };
      const all = [
        [one.id, "A", true],
        [one.id, null, false],
        [two.id, null, true],
      ];
      assert.deepEqual(found(document), { next: null, legs: all.map((row) => [...row, false]) });
      assert.deepEqual(found(EVENT), { next: null, legs: all.map((row) => [...row, true]) });
      const page = found(document, null, 2);
      assert.deepEqual(
        [page.legs.length, found(document, page.next, 2)],
        [2, { next: null, legs: [[two.id, null, true, false]] }],
      );
    },

  "questions are found by each thing asked of them alone and by all at once, newest first, a page at a time": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const [document, office] = [await w.document(null), await w.entity("office", "Office of the Mayor")];
    const by = "@civicsmith/slice-contradiction" as never;
    const requirement = { norm: "STD-2026-aaaaaaaaaaaaaaaa" as never, portion: null };
    const one = asked(w, ann, { about: [{ entity: office }], project: TIPS });
    const two = asked(w, ann, { words: "Two?", about: [{ document }], requirement, surfaced: SURFACED });
    const three = asked(w, ann, {
      words: "Three?",
      about: [{ document }],
      project: DUES,
      opened: { by, of: "CAND-1", concludesItself: false },
    });
    wrote(w, ann, three, "wait_set", { waits: [wait("w1")] });
    const NONE = { states: null, about: null, askedIn: null, norm: null, opened: null, awaitedBy: null };
    const found = (asks: Partial<Parameters<typeof questionsFrom>[1]>, after: number | null = null, limit = 10) =>
      questionsFrom(w.held, { ...NONE, ...asks }, after, limit);
    const ids = (asks: Parameters<typeof found>[0]) => found(asks).questions;
    assert.deepEqual(ids({}), [three.id, two.id, one.id]);
    assert.deepEqual(ids({ states: ["surfaced", "divided"] }), [two.id]);
    assert.deepEqual(ids({ about: { document } }), [three.id, two.id]);
    assert.deepEqual(ids({ about: { entity: office as never } }), [one.id]);
    assert.deepEqual(ids({ askedIn: TIPS }), [one.id]);
    assert.deepEqual(ids({ norm: requirement.norm }), [two.id]);
    assert.deepEqual(ids({ opened: { by, of: "CAND-1" } }), [three.id]);
    assert.deepEqual([ids({ awaitedBy: "2027-01-10" }), ids({ awaitedBy: "2027-01-09" })], [[three.id], []]);
    assert.deepEqual(ids({ about: { document }, askedIn: TIPS }), []);
    const page = found({}, null, 2);
    assert.deepEqual(
      [page.questions, found({}, page.next, 2)],
      [[three.id, two.id], { questions: [one.id], next: null }],
    );
  },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a question's history says what each act left, and of what was expunged since that it was; the feed names no version gone":
    async (state, env) => {
      const w = await world(state, env);
      const [ann, bo] = [await w.as("ann"), await w.as("bo")];
      const mine = asked(w, bo, { project: MINE });
      for (const [ctx, one] of [
        [ann, mine.id],
        [bo, "INQ-2026-zzzzzzzzzzzzzzzz"],
        [bo, 7],
      ] as const)
        assert.equal(code(heldQuestion(w.held, ctx, one)), "question_unknown");

      const leg = on(content(await w.document(null)));
      const first = asked(w, ann, { legs: [leg] });
      const reworded = wrote(
        w,
        ann,
        first,
        "reworded",
        { words: "Was there a vote?" },
        { said: { reason: "Plainer" } },
      );
      const versions = [versionOf("A", [leg])];
      const written = wrote(w, ann, reworded, "version_written", { versions }, { said: { version: "A" } });
      const onLeg = { leg: leg.leg, target: leg.target, stood: leg.stood };
      const kept = wrote(w, ann, written, "cited_copy_kept", {}, { said: { on: onLeg } });
      const said = () =>
        actsHeld(w.held, first.id, null, 10).map((line) => [
          line.did,
          line.reason,
          line.words,
          line.version,
          line.removed,
        ]);
      assert.deepEqual(said(), [
        ["cited_copy_kept", null, null, null, false],
        ["version_written", null, null, "A", false],
        ["reworded", "Plainer", first.words, null, false],
        ["asked", null, null, null, false],
      ]);
      const [line, next] = actsHeld(w.held, first.id, null, 2);
      assert.deepEqual([line?.on, line?.ground], [onLeg, null]);
      assert.deepEqual(
        actsHeld(w.held, first.id, next?.place ?? null, 1).map(({ did }) => did),
        ["reworded"],
      );
      const before = latest(w);
      value(await expunged(w, ann, kept, [{ at: "version", version: "A" }], { ground: "unlawful_to_hold" }));
      assert.deepEqual(said(), [
        ["expunged", "Not ours to hold", null, null, false],
        ["cited_copy_kept", null, null, null, false],
        ["version_written", null, null, null, true],
        ["reworded", null, null, null, true],
        ["asked", null, null, null, false],
      ]);
      assert.deepEqual(actsHeld(w.held, first.id, null, 1)[0]?.ground, { ground: "unlawful_to_hold" });
      assert.deepEqual(
        heldChangesAfter(w.held, before, 10).changes.map(({ what, version }) => [what, version]),
        [["version_expunged", null]],
      );
      const pages = heldChangesAfter(w.held, null, 2);
      assert.deepEqual([pages.changes.length, pages.next], [2, pages.changes[1]?.position]);
      assert.deepEqual(heldChangesAfter(w.held, latest(w), 2), { changes: [], next: latest(w) });
    },
});
