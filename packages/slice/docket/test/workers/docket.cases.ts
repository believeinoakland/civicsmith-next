import assert from "node:assert/strict";
import { limitToProjects } from "@civicsmith/intake-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type World } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { concluded } from "@civicsmith/world/slice-inquiry";
import type { FilingStated } from "../../contract.ts";
import {
  actOn,
  callerOf,
  filedAlready,
  fileIn,
  filingSeen,
  filingsPaged,
  owes,
  seenAs,
  shownOf,
  standsOf,
  statedJudged,
} from "../../src/filing.ts";
import { State } from "../../src/state.ts";
import { accept } from "../../src/values.ts";
import { docketOf, world } from "./world.ts";

const response = (over: object = {}): FilingStated =>
  ({
    kind: "response",
    edition: 1,
    reason: "They answered us.",
    from: { who: "subject", name: "port  board" },
    received: "2026-12-22",
    origin: "A letter to the team",
    contests: true,
    namesPrivatePerson: false,
    where: { on: "public" },
    inPlaceOf: null,
    homeDetails: "none",
    ...over,
  }) as unknown as FilingStated;

async function aCase(w: World) {
  const paper = await bring(w, "The Board approved the lease.\n");
  const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document as never);
  const one = await published(w, { project: TIPS, question, papers: [paper] });
  return { ...one, state: State.of(docketOf(w)), paper };
}
/** Files as `fileToDocket` does, once what is stated is judged. */
function files(state: State, ctx: CallContext, states: FilingStated, document: string) {
  return state.transact(ctx, (tx) => {
    const on = { document: document as never, own: null };
    const judged = statedJudged(state, ctx, states, on);
    if (!judged.ok) return judged;
    return accept(
      fileIn(state, tx, ctx, { ...judged.value, ...on, item: null, came: null, suggestion: null, found: "member" }),
    );
  });
}

export const Cases = casesObject({
  "a filing stands as the last act on it says, and is owed until it is listed or an owner ends it": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const { state } = one;
    const ann = await w.as("ann");
    const letter = await bring(w, "We disagree.\n");
    const states = response({ case: one.case });
    assert.deepEqual(
      files(state, ann, response({ case: one.case, from: { who: "subject", name: "Port Boar" } }), letter.document),
      {
        ok: false,
        code: "not_named_in_case",
      },
    );
    const filed = files(state, ann, states, letter.document);
    assert.ok(filed.ok);
    const read = () => filingSeen(state, ann, filed.value) ?? assert.fail("it is there");
    const told = () => [standsOf(state, read()), owes(state, read())];
    const does = (act: Parameters<typeof actOn>[4]) =>
      state.transact(ann, (tx) => accept(actOn(state, tx, read(), callerOf(ann), act)));
    assert.deepEqual(told(), [{ is: "to_place" }, true]);
    assert.equal(
      filedAlready(state, ann, states, { document: letter.document, own: null }, { item: null, came: null }),
      filed.value,
    );
    // Members' readings bar nothing here; the letter's giver was never stated, which a response needs not.
    assert.deepEqual(shownOf(state, ann, read(), new Map()).bars, []);

    const before = seenAs(read());
    const disclosure = { kind: "disclosure", shelf: "listed", says: "It came late.", captured: null } as const;
    await placed(w, one, disclosure);
    does({ did: "placed", entry: 1 });
    assert.deepEqual(told(), [{ is: "placed", entry: 1, takenBackBy: null }, false]);
    assert.notEqual(seenAs(read()), before);
    await placed(w, one, { kind: "take_back", shelf: "listed", entry: 1, reason: "It was listed twice." });
    assert.deepEqual(told(), [{ is: "placed", entry: 1, takenBackBy: 2 }, true]);

    const from = { who: "other", name: "Someone" } as const;
    const kept = response({ case: one.case, from, where: { on: "record_only" } });
    does({ did: "restated", states: kept, document: letter.document, reason: "They are not of the Board." });
    assert.deepEqual(told(), [{ is: "record_only" }, false]);
    does({ did: "taken_back", reason: "It was filed twice." });
    const [stands] = told();
    assert.equal((stands as { reason: string }).reason, "It was filed twice.");
    assert.equal(
      filedAlready(state, ann, states, { document: letter.document, own: null }, { item: null, came: null }),
      null,
    );
  },

  "a filing on a document the caller may not see is not there, in no list and no shorter page": async (s, env) => {
    const w = world(s, env);
    const { state, ...one } = await aCase(w);
    const ann = await w.as("ann");
    const open = await bring(w, "We disagree.\n");
    const closed = await bring(w, "This is for you alone.\n");
    await limit(w, closed.document, [TIPS]);
    const seen = files(state, ann, response({ case: one.case }), open.document);
    const hidden = files(state, ann, response({ case: one.case }), closed.document);
    assert.ok(seen.ok && hidden.ok);
    const [bo, dee] = [await w.as("bo"), await w.as("dee")];
    const page = (ctx: CallContext) => {
      const asked = { case: null, stands: null, after: null, limit: 1 } as const;
      const paged = filingsPaged(state, ctx, asked);
      assert.ok(paged.ok);
      return [paged.value.items.map(({ filing }) => filing), paged.value.next !== null];
    };
    assert.equal(filingSeen(state, dee, hidden.value), null);
    assert.deepEqual(page(dee), [[seen.value], false]);
    assert.deepEqual(page(bo), [[hidden.value], true]);
    const { bars } = shownOf(state, bo, filingSeen(state, bo, hidden.value) ?? assert.fail("bo sees it"), new Map());
    assert.deepEqual(bars, ["document_limited"]);
    // One that rests on an open document keeps that document open.
    const project = { documents: [open.document], projects: [TIPS], reason: "It was given in confidence." };
    assert.equal(await w.refused("ann", limitToProjects, project), "rests_elsewhere");
  },
});
