// What a docket owes where its last word on an outcome says otherwise than the edition, and the record bears that out again:
// who is told, of which entry, and each way in which it ends.
import assert from "node:assert/strict";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { docketEntryAt, publicDocketRebuild } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value } from "@civicsmith/world-docket";
import { publish, published } from "@civicsmith/world-docket/cases";
import { docketOwes, type LateDisclosure, prepareEntry, registerLateDisclosures } from "../../contract.ts";
import { placed, told } from "./support.ts";
import { type World, world } from "./world.ts";

const HOUR = 3_600_000;
const SAYS = "The evidence shows that the rule wasn't followed.";

/** A published case, what its record is made to tell of one outcome of it, and what an owner does about that. */
async function outcomeOf(w: World, of: string) {
  const { case: its, finding } = await published(w);
  let now: readonly (LateDisclosure | null)[] = [];
  value(registerLateDisclosures(w.signing, async () => now));
  const since = `${w.today()}T00:00:00Z` as LateDisclosure["since"];
  const base = { of, code: "outcome_over" as ForeignCode, values: {}, since };
  const open: LateDisclosure = { ...base, key: `${of} undetermined`, stated: { says: SAYS, reads: "undetermined" } };
  const borneOut = (says: string | null = SAYS): LateDisclosure => ({
    ...{ ...base, key: `${of} borne_out` },
    stated: { says, reads: "borne_out" },
  });
  const disclosing = (late: string) =>
    ({
      place: "disclosure",
      case: its,
      edition: 1,
      says: "Our record tells more of this now than the case does.",
      drafted: null,
      document: null,
      answers: { late },
    }) as const;
  return {
    case: its,
    finding,
    open,
    borneOut,
    disclosing,
    tells: (...late: readonly (LateDisclosure | null)[]) => {
      now = late;
    },
    /** What is owed of it, each by its key, with the entry that says otherwise. */
    owes: async () => {
      const { items } = await w.done("bo", docketOwes, { case: its, after: null, limit: 50 });
      return items.flatMap((one) => (one.owes === "late" ? [[one.late.key, one.entry ?? null, one.since]] : []));
    },
    answers: async (late: string) => {
      w.clock.advance(HOUR);
      return (await placed(w, disclosing(late))).entry;
    },
    takesBack: async (entry: number) => {
      w.clock.advance(HOUR);
      return (await placed(w, { place: "take_back", case: its, entry, reason: "It holds no longer." })).entry;
    },
    publicAt: (entry: number) => value(docketEntryAt(w.publicDocket, its, entry)).publishedAt,
  };
}
/** The To-dos on it: the code of each, what it names, and what comes after it. */
const toDos = async (w: World, by: "ann" | "bo") =>
  (await told(w, by)).map(({ summary, detail }) => [
    summary.code,
    summary.values["says"] ?? null,
    summary.values["entry"] ?? null,
    detail.code,
  ]);

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an outcome borne out again is owed only while the docket's last word on it says otherwise, and ends each way by itself":
    async (state, env) => {
      const w = await world(state, env);
      const its = await outcomeOf(w, "outcome_over one");
      const { open, tells, owes, answers, takesBack, publicAt } = its;
      const again = its.borneOut();
      tells(again);
      assert.deepEqual([await owes(), await toDos(w, "bo")], [[], []], "the docket says nothing of it");
      // The act is refused too, since nothing of it is owed.
      assert.equal(await w.refused("bo", prepareEntry, its.disclosing(again.key)), "nothing_owed");

      tells(open);
      assert.equal(await answers(open.key), 1);
      tells(again);
      assert.deepEqual(await owes(), [[again.key, 1, publicAt(1)]], "since the entry that says otherwise is public");
      assert.deepEqual(await toDos(w, "bo"), [["outcome_borne_out", SAYS, 1, "outcome_borne_out"]]);
      assert.deepEqual(await toDos(w, "ann"), [], "nobody but an owner is told");

      // An owner who can't be told how it stands reads that alone.
      tells(null);
      const { items, untold } = await w.done("bo", docketOwes, { case: its.case, after: null, limit: 50 });
      assert.deepEqual([items, untold, await toDos(w, "bo")], [[], ["other_disclosures"], []]);

      tells(open);
      assert.deepEqual(await owes(), [], "open again, as the docket says");

      tells(again);
      assert.equal(await answers(again.key), 2);
      assert.deepEqual(await owes(), [], "an entry says so");
      tells(open);
      assert.deepEqual(
        (await owes()).map(([key, entry]) => [key, entry]),
        [[open.key, null]],
        "and that is the docket's last word",
      );

      tells(again);
      assert.equal(await takesBack(2), 3);
      assert.deepEqual(await owes(), [[again.key, 1, publicAt(3)]]);
      assert.equal(await takesBack(1), 4);
      assert.deepEqual(await owes(), [], "no entry says otherwise any more");

      tells(open);
      assert.equal(await answers(open.key), 5);
      tells(again);
      assert.equal((await owes()).length, 1);
      await publish(w, { project: TIPS, findings: [its.finding] }, its.case);
      assert.deepEqual(await owes(), [], "what was said was of an edition that isn't the newest");
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  "of an act, or where nothing has the words any more, the To-do names the entry alone": async (state, env) => {
    const w = await world(state, env);
    const { open, borneOut, tells, owes, answers } = await outcomeOf(w, "act_withdrawn one");
    // The one way in which it is told otherwise has the name of the thing itself as its key.
    const { stated: _, ...withdrawn } = { ...open, key: "act_withdrawn one" };
    tells(withdrawn);
    assert.equal(await answers(withdrawn.key), 1);
    const again = borneOut(null);
    tells(again);
    assert.deepEqual(await toDos(w, "bo"), [["stated_borne_out", null, 1, "stated_borne_out"]]);
    assert.equal(await answers(again.key), 2);
    assert.deepEqual(await owes(), []);
    tells(withdrawn);
    assert.equal((await owes()).length, 1, "withdrawn again, it is owed again");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "where a copy put back doesn't tell what a later entry answered, an owner reads first that the docket may say so already":
    async (state, env) => {
      const w = await world(state, env);
      const { open, borneOut, tells, owes, answers } = await outcomeOf(w, "outcome_over one");
      tells(open);
      assert.equal(await answers(open.key), 1);
      const again = borneOut();
      tells(again);
      assert.equal(await answers(again.key), 2);
      assert.deepEqual(await owes(), []);

      const table = "meaning__slice_docket_signing__answered";
      const { sql } = state.storage;
      const guards = sql.exec("SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = ?", table);
      for (const { name } of guards.toArray()) sql.exec(`DROP TRIGGER "${name}"`);
      sql.exec(`DELETE FROM ${table} WHERE entry = 2`);
      w.clock.advance(HOUR);
      publicDocketRebuild(w.publicDocket).rebuild(null);
      assert.deepEqual(
        (await owes()).map(([key, entry]) => [key, entry]),
        [[again.key, 1]],
      );
      const codes = (await toDos(w, "bo")).map(([code, , , after]) => [code, after]);
      assert.deepEqual(
        codes.filter(([, after]) => after === "outcome_borne_out"),
        [["listing_unsure_more", "outcome_borne_out"]],
      );
    },
});
