// The text of a prepared case under a litigation hold, once a document that it quotes is removed: it goes the way that the
// document went.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { destroyLocked, projectStore, registerLocks, type Transaction, transact } from "@civicsmith/kernel-store";
import { acknowledgeForCase } from "@civicsmith/slice-case-checks";
import { checkHomeDetails, homeDetails, readyEvidence } from "@civicsmith/slice-case-evidence";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, DAY, MINUTE, TIPS, value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import * as C from "../../contract.ts";
import { check, draftReady, finding, MINUTES, pause, prepare, ready } from "./support.ts";
import { preparationOf, slotsOf, world } from "./world.ts";

const WORDS = "The lease was approved without a vote.";
const keeps = (w: World): boolean => w.keeps(C.CASE_PREPARATION_PACKAGE, WORDS).length > 0;
/** How many pieces of a prepared text stand in locked copies. */
const locked = ({ storage: { sql } }: DurableObjectState): number =>
  sql.exec("SELECT 1 FROM sqlite_master WHERE name = 'store__locked_rows'").toArray().length === 0
    ? 0
    : sql.exec("SELECT 1 FROM store__locked_rows WHERE table_name LIKE '%case_text'").toArray().length;
const removes = async (w: World, document: string, ground: "confidential" | "unlawful_to_hold") => {
  await pause();
  await w.done("ann", expungeDocument, { document, ground: { ground }, reason: "It names a child." });
  await pause();
  await w.pass(2 * DAY);
};
/** A hold stands that covers the project, and of which whoever removes a document isn't told. */
const holds = (w: World): void => {
  w.here.hold = true;
  value(registerLocks(w.store, async () => "locked"));
};

/** A prepared case whose text quotes two documents, by their ids. */
async function quotingTwo(w: World): Promise<readonly [string, string]> {
  const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
  const other = await capture(w, "https://port.example.gov/agenda", "Item 7. The lease of the berth.");
  const question = await finding(w, document, undefined, [{ document: other.document, place: paragraph(0) } as never]);
  const draft = await draftReady(w, question, document);
  const on = { project: TIPS, draft, document: other.document };
  await pause();
  const { shown, found } = await w.done("ann", homeDetails, on);
  const notPersonal = found.map(({ key }) => key);
  const looked = { ...on, shown, notPersonal, marked: [], lists: false, publicAt: null };
  await w.done("ann", checkHomeDetails, looked);
  await w.done("ann", readyEvidence, { project: TIPS, draft, after: null });
  await pause();
  const { wants, faults } = await check(w, draft);
  const want = wants.find((one) => one.want === "self_attested_acknowledged");
  if (want?.want !== "self_attested_acknowledged") assert.fail(JSON.stringify([wants, faults]));
  const says = { selfAttested: other.document, reason: "The Board publishes nothing else." };
  await w.done("ann", acknowledgeForCase, { project: TIPS, draft, shown: want.shown as string, of: says });
  await prepare(w, draft);
  return [document, other.document];
}

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "a text under a hold is locked with a document it quotes that was, and destroyed once another that it quotes is":
    async (state, env) => {
      const w = world(state, env);
      const [document, other] = await quotingTwo(w);
      holds(w);

      await removes(w, document, "confidential");
      assert.deepEqual([keeps(w), locked(state)], [false, 1]);
      await removes(w, other, "unlawful_to_hold");
      assert.deepEqual([keeps(w), locked(state)], [false, 0]);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a text under a hold is destroyed with a document it quotes that was": async (state, env) => {
    const w = world(state, env);
    const { document, draft } = await ready(w);
    await prepare(w, draft);
    holds(w);
    await w.pass(DAY);
    assert.deepEqual([keeps(w), locked(state)], [true, 0]);
    await removes(w, document, "unlawful_to_hold");
    assert.deepEqual([keeps(w), locked(state)], [false, 0]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a locked text goes for good once the locked copy of any document it quotes proves unlawful to hold": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const [document, other] = await quotingTwo(w);
    holds(w);
    await removes(w, document, "confidential");
    // The hold that locked it may be on something else than the project.
    w.here.hold = false;
    await removes(w, other, "confidential");
    assert.deepEqual([keeps(w), locked(state)], [false, 1]);
    const { store } = w.holds(C.CASE_PREPARATION_PACKAGE);
    const by = { producedBy: { component: C.CASE_PREPARATION_PACKAGE.name, version: "0.1.0" }, actor: actor("ann") };
    const destroys = (tx: Transaction) => {
      destroyLocked(tx, other, { ground: "unlawful_to_hold" }, actor("ann"));
      return { ok: true, value: true } as const;
    };
    value(transact(projectStore(store, TIPS as Id<string>), by, destroys));
    await w.pass(2 * DAY);
    assert.equal(locked(state), 0);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a text whose hold is released goes as the document it quotes went, by another hold that stands": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document, draft } = await ready(w);
    const { preparation } = await prepare(w, draft);
    holds(w);
    await w.done("ann", C.endHold, { project: TIPS, preparation, reason: "We start again." });
    await w.pass(DAY);
    await w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "It names a child." });
    w.here.hold = false;
    C.preparationHoldReleased(preparationOf(w), TIPS as Id<string>);
    assert.deepEqual([keeps(w), locked(state)], [true, 0]);
    await pause();
    await w.pass(MINUTE);
    assert.deepEqual([keeps(w), locked(state)], [false, 1]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a text of which nobody can tell whether what it quotes was removed is locked while any hold stands": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { draft } = await ready(w);
    const { preparation } = await prepare(w, draft);
    holds(w);
    await w.done("ann", C.endHold, { project: TIPS, preparation, reason: "We start again." });
    slotsOf(w).moved.outward = Number.NaN;
    w.here.hold = false;
    C.preparationHoldReleased(preparationOf(w), TIPS as Id<string>);
    assert.deepEqual([keeps(w), locked(state)], [true, 0]);
    await pause();
    await w.pass(MINUTE);
    assert.deepEqual([keeps(w), locked(state)], [false, 1]);
  },
});
