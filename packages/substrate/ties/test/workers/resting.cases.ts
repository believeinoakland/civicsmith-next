// What of ties rests on a document that is about to be limited to some projects, as seen from outside them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { type OutsideReader, standsOutside } from "@civicsmith/kernel-passages";
import { declareRelation, resolve } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  assertConnection,
  attachStepSource,
  connectionsResting,
  declareTheme,
  deriveThrough,
  judgeFileMembership,
  placeInTheme,
  proposeForTheme,
  recordFileMemberships,
  withdrawConnection,
  withdrawFromTheme,
  withdrawStepSource,
} from "../../contract.ts";
import { act, capture, entity, onPage, PROJECT_A, PROJECT_B, ref, value, type World, world } from "./support.ts";

/** What rests on a document about to be limited to project A, a theme standing whatever the record's documents do. */
const resting = (w: World, on: string, stands: OutsideReader = standsOutside(w.captures.hold, {})) =>
  connectionsResting(w.ties, stands)([on as Id<string>], [PROJECT_A], [PROJECT_A, PROJECT_B])?.toSorted() ?? null;

const assertion = async (w: World, from: string, to: string) =>
  value(await act(w, assertConnection, { from, to, nature: "referential", basis: "I know both." })).written.id;

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
  "a member's connection rests on the document at either end, unless nobody outside sees the other, until withdrawn":
    async (s) => {
      const w = await world(s);
      const [doc, open, hidden] = [capture(w), capture(w), capture(w, { hidden: true })];
      const person = await entity(w, "Pat Lee");
      const [toOpen, ofPerson] = [await assertion(w, doc, open), await assertion(w, person, doc)];
      await assertion(w, doc, hidden);
      await assertion(w, person, open);
      assert.deepEqual(resting(w, doc), [toOpen, ofPerson].toSorted());
      value(await act(w, withdrawConnection, { connection: toOpen, reason: "Not so." }));
      assert.deepEqual([resting(w, doc), resting(w, capture(w))], [[ofPerson], []]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "how an end that is no document stands is the given reader's to say, and nothing is told where it can't": async (
    s,
  ) => {
    const w = await world(s);
    const [doc, open] = [capture(w), capture(w)];
    const row = await entity(w, "Harbor vote", "ordinance");
    const made = await assertion(w, row, open);
    const saying =
      (stands: "goes" | "apart" | "hidden" | null): OutsideReader =>
      (asked) => {
        const others = standsOutside(w.captures.hold, {})(asked);
        return (id) => (id === row ? stands : others(id));
      };
    assert.deepEqual(
      (["goes", "apart", "hidden", null] as const).map((stands) => resting(w, doc, saying(stands))),
      [[made], [], [], null],
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  "what the system joined goes with either document, and a membership a member confirmed rests on it": async (s) => {
    const w = await world(s);
    const person = await entity(w, "Pat Lee");
    const [doc, open] = [capture(w), capture(w)];
    for (const one of [doc, open]) value(await act(w, resolve, { document: one, references: [ref(one, "Pat Lee")] }));
    assert.equal(value(await act(w, deriveThrough, { entity: person, bound: null })).written.pairs, 1);
    const [member] = value(
      await act(w, recordFileMemberships, { memberships: [{ item: doc, file: open, basis: onPage(open) }] }),
    ).written;
    assert.ok(member !== undefined);
    assert.deepEqual(resting(w, doc), []);
    const judge = async (verdict: string) =>
      value(await act(w, judgeFileMembership, { connection: member.id, verdict, reason: "I read both." }));
    await judge("confirmed");
    assert.deepEqual([resting(w, doc), resting(w, open)], [[member.id], [member.id]]);
    await judge("rejected");
    assert.deepEqual(resting(w, doc), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
  // canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  "a relation's source and a member's placement in a theme rest on their document, a machine's proposal does not":
    async (s) => {
      const w = await world(s);
      const doc = capture(w);
      const [from, to] = [await entity(w, "Pat Lee"), await entity(w, "Port Commission", "body")];
      const { relation } = value(
        await act(w, declareRelation, { from, to, kind: "member_of", justification: "sits", cites: null }),
      ).written;
      const source = value(await act(w, attachStepSource, { relation, entity: to, passage: onPage(doc) })).written.id;
      const theme = async (name: string) =>
        value(await act(w, declareTheme, { name, test: "It names a late payment." })).written.id;
      const [placed, proposed] = [await theme("Late payments"), await theme("Later payments")];
      value(await act(w, placeInTheme, { theme: placed, target: onPage(doc, 1), note: null }));
      const proposal = { theme: proposed, target: onPage(doc, 1), note: "It may." };
      value(await act(w, proposeForTheme, { request: null, proposal }, w.ctx.assistant));
      assert.deepEqual(resting(w, doc), [source, placed].toSorted());
      value(await act(w, withdrawStepSource, { connection: source, reason: "Misread." }));
      value(await act(w, withdrawFromTheme, { theme: placed, target: onPage(doc, 1), reason: "Misplaced." }));
      assert.deepEqual(resting(w, doc), []);
    },
});
