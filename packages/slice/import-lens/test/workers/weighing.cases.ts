// An imported edition against this side's own bar and under its own lens, and a project's redoing of its work.
import assert from "node:assert/strict";
import type { FrozenStrength } from "@civicsmith/slice-basis";
import type { ImportedRef, ImportId } from "@civicsmith/slice-import-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  type CasesEnv,
  caseOf,
  DREDGED,
  DUES,
  dredging,
  finding,
  gate,
  LEASED,
  LOCKED,
  lens,
  MINE,
  newKey,
  pack,
  statement,
  TIPS,
  type World,
  world,
} from "./world.ts";

const PORT = "the Port";
const WORDS = "Read the Port's summaries closely.";
/** A case one leg of which is weakened by a statement of its own lens. */
const lowered = () => {
  const [first, ...others] = finding().legs;
  assert.ok(first !== undefined);
  const applied = [{ statement: "S1", effect: { did: "lowered", axis: "capture", to: "C" } }];
  const leg = { ...first, facts: { ...first.facts, applied } } as typeof first;
  return caseOf({
    lens: lens(statement("S1", WORDS)),
    chain: [finding({ legs: [leg, ...others] }), dredging(), gate()],
  });
};
async function brought(w: World, document = lowered()): Promise<ImportedRef> {
  const key = await newKey();
  return w.kept(await pack(document, key), key);
}
const letterOf = (strength: FrozenStrength | "undetermined" | undefined): string | null =>
  strength === undefined || strength === "undetermined" ? "undetermined" : strength.capture.letter;
const B: FrozenStrength = {
  capture: { state: "graded", letter: "B", sourceWithheld: false },
  connection: { state: "graded", letter: "B", sourceWithheld: false },
  testimony: { state: "unrated", letter: null },
};
/** Has the package that keeps projects say what each is held to, and what it makes of the questions given. */
function projects(w: World, readings: Readonly<Record<string, C.OwnReading>> = {}): void {
  const reader: C.ProjectsReader = {
    bar: (_ctx, project) =>
      project === null
        ? { capture: "B", connection: null }
        : project === TIPS
          ? { capture: "C", connection: "D" }
          : null,
    reading: async (_ctx, _project, question) => readings[question] ?? null,
  };
  assert.ok(C.registerProjects(w.lens, reader).ok);
  const again = C.registerProjects(w.lens, reader);
  assert.ok(!again.ok && again.code === "projects_registered");
}

export const Cases = casesObject({
  // canon:962bct — An imported finding is shown against the importing team's own bar
  // canon:vat4nm — The bar is a property of a project, and nothing composes across projects
  // canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
  "each finding is set against this side's own bar, and never the source's": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const at = await brought(w);
    const weigh = (under: string | null, how: "as_published" | "removed" | "own" = "as_published") =>
      w.done("ann", C.weighImported, { at, lens: how, under });
    const untold = await weigh(null);
    assert.deepEqual([untold.ownBar, untold.against[0]?.published], [{ bar: "undetermined" }, null]);
    projects(w);
    const teams = await weigh(null);
    assert.deepEqual(teams.ownBar, { bar: { capture: "B", connection: null } });
    assert.deepEqual(
      teams.against.map((one) => [one.finding, one.published?.stands ?? null, one.under?.stands]),
      [
        [LEASED, "short", "short"],
        [DREDGED, "meets", "meets"],
        [LOCKED, null, "meets"],
      ],
    );
    assert.equal((await weigh(TIPS)).against[0]?.published?.stands, "meets");
    assert.deepEqual((await weigh(DUES)).against[0]?.published, { stands: "no_bar" });
    assert.equal(teams.own, null);
    assert.equal(teams.reweighing.limit, "reweighs_only_the_analysis_that_exists");
    // What the source is held to stays the source's.
    assert.equal((await w.shown(at)).sourceBar?.capture, "B");
    const refused = (who: "ann" | "bo", under: string) => w.refused(who, C.weighImported, { at, lens: "own", under });
    assert.equal(await refused("bo", MINE), "project_absent");
    w.here.positions.set("bo", "invited");
    assert.equal(await refused("bo", TIPS), "not_joined");
    w.here.positions.set("bo", "uninvited");
    assert.equal(await refused("bo", TIPS), "not_a_participant");
  },

  // canon:y1wem8 — An importing team applies its own lens to an imported case
  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  "a statement of the case's stands only where this side holds one alike, and ours bear where a member applies them":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const at = await brought(w);
      const own = (under: string | null = null, who: "ann" | "bo" = "ann") =>
        w.done(who, C.weighImported, { at, lens: "own", under });
      const letter = (weighed: C.Weighed) => letterOf(weighed.reweighing.findings[0]?.under);
      const published = await w.done("ann", C.weighImported, { at, lens: "as_published", under: null });
      assert.equal(letter(published), "C");
      const none = await own();
      assert.deepEqual([letter(none), none.own?.fingerprint, none.own?.statements], ["B", null, []]);

      const apply = (given: object, who: "ann" | "bo" = "ann") =>
        w.ask(who, C.applyOwnStatement, {
          at,
          under: null,
          finding: DREDGED,
          leg: 0,
          by: { of: "reader", statement: "none" },
          effect: { did: "lowered", axis: "capture", to: "C" },
          reason: "The office wrote it itself.",
          ...given,
        });
      const code = async (given: object) => {
        const answer = await apply(given);
        return answer.ok ? "accepted" : answer.code;
      };
      assert.equal(await code({}), "statement_not_held");
      assert.equal(await code({ by: { of: "case", statement: "S1" } }), "statement_not_held");
      await w.declares("Read every lease beside the vote.", PORT);
      const ours = (await own()).own?.statements[0]?.id ?? assert.fail("no statement is in force");
      const by = { of: "reader", statement: ours } as const;
      assert.equal(await code({ by, leg: 9 }), "leg_not_there");
      assert.equal(await code({ by, finding: "dredging" }), "imported_finding_unknown");
      assert.equal(await code({ by, reason: "" }), "text_malformed");
      assert.equal(await code({ by, at: { ...at, edition: 5 } }), "edition_not_held");
      assert.equal(await code({ by, under: "PROJ-2026-0" }), "project_absent");
      const applied = await apply({ by });
      assert.ok(applied.ok);
      assert.deepEqual([applied.value.bears, applied.value.appliedBy, applied.value.leg], ["now", "ann", 0]);
      const now = await own();
      assert.equal(letterOf(now.reweighing.findings[1]?.under), "C");
      assert.deepEqual(
        now.own?.applied.map((one) => one.application),
        [applied.value.application],
      );
      // The imported case does not change.
      assert.equal(letterOf((await w.findings(at))[1]?.published ?? undefined), "B");

      // A project's is seen in it alone, and by nobody who does not see the project.
      await w.declares("Read it as our own project does.", PORT, MINE);
      const mine = (await own(MINE)).own?.statements.find(({ text }) => text.includes("own project"))?.id;
      const hidden = await apply({ by: { of: "reader", statement: mine }, under: MINE, finding: LEASED });
      assert.ok(hidden.ok);
      assert.equal((await own()).own?.applied.length, 1);
      const off = (application: string, who: "ann" | "bo" = "ann") =>
        w.refused(who, C.takeOffStatement, { application, reason: "It bore on nothing." });
      assert.equal(await off(hidden.value.application, "bo"), "application_unknown");
      assert.equal(await off("nothing"), "application_unknown");
      assert.ok((await w.history(at, "bo")).every(({ did }) => did === "checked" || did === "brought_in"));
      assert.equal(await off(applied.value.application, "bo"), "accepted");
      assert.equal(await off(applied.value.application), "application_unknown");
      assert.equal(letterOf((await own()).reweighing.findings[1]?.under), "B");
    },

  // canon:qgyxh3 — Rerun
  // canon:jkcfra — How regrade and rerun work
  // canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
  // canon:p8cfbw — A team receiving another's work reruns it under its own lens
  "a project's rerun sets its questions beside the source's findings, and says where they part": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const at = await brought(w);
    const question = await w.question("Was the lease put to a vote?");
    const pair = (given: object) =>
      w.refused("ann", C.pairFinding, { rerun: "x", finding: LEASED, question, paired: true, ...given });
    assert.equal(await pair({}), "rerun_unknown");
    const { rerun } = await w.done("ann", C.startRerun, { project: TIPS, at });
    assert.equal(await pair({ rerun }), "question_not_drawn");
    const removed = [{ went: "passage", document: "INFO-9", on: "2026-12-20" }] as never;
    projects(w, { [question]: { claim: "It was not put to a vote", strength: B, removed } });
    assert.equal(await pair({ rerun, question: "INQ-2026-0" }), "question_not_drawn");
    assert.equal(await pair({ rerun, finding: "lease" }), "imported_finding_unknown");
    assert.equal(await pair({ rerun }), "accepted");
    assert.equal(await pair({ rerun, finding: DREDGED }), "accepted");

    const page = { rerun, after: null, limit: 200 };
    const read = await w.done("bo", C.readRerun, page);
    assert.deepEqual([read.rerun.project, read.rerun.of, read.rerun.by], [TIPS, at, "ann"]);
    const [first, second] = read.items;
    // Under the project's lens the source's statement falls away, so the two part by lens alone.
    assert.deepEqual([letterOf(first?.published ?? undefined), letterOf(first?.underOwnLens)], ["C", "B"]);
    assert.deepEqual([first?.paired[0]?.parts, first?.paired[0]?.partsBeyondLens], [["capture"], []]);
    assert.deepEqual([first?.paired[0]?.claim, first?.paired[0]?.by], ["It was not put to a vote", "ann"]);
    assert.deepEqual(first?.paired[0]?.removed, removed);
    assert.ok((first?.made ?? []).some(({ alone }) => alone.some(({ statement: id }) => id === "S1")));
    assert.deepEqual(second?.paired[0]?.parts, []);
    assert.ok(typeof read.lenses === "object");
    assert.deepEqual([read.lenses.onlySource.map(({ id }) => id), read.lenses.both], [["S1"], []]);
    assert.equal(read.limit, "reweighs_only_the_analysis_that_exists");

    assert.equal(await pair({ rerun, finding: DREDGED, paired: false }), "accepted");
    assert.deepEqual((await w.done("ann", C.readRerun, page)).items[1]?.paired, []);
    assert.equal(await w.refused("ann", C.startRerun, { project: TIPS, at }), "rerun_declared");
    assert.equal(
      await w.refused("ann", C.startRerun, { project: TIPS, at: { ...at, edition: 2 } }),
      "edition_not_held",
    );
    assert.equal(await w.refused("bo", C.startRerun, { project: TIPS, at }), "not_an_owner");
    assert.equal(await w.refused("bo", C.endRerun, { rerun }), "not_an_owner");
    assert.ok((await w.done("ann", C.endRerun, { rerun })).ended !== null);
    assert.equal(await w.refused("ann", C.endRerun, { rerun }), "rerun_ended");
    assert.equal(await pair({ rerun }), "rerun_ended");
    assert.equal((await w.done("ann", C.readRerun, page)).items[0]?.paired.length, 1);
    // A rerun is no acceptance, and nothing of it is told beside the case.
    assert.equal((await w.shown(at)).accepted, false);
    assert.ok((await w.history(at)).every(({ did }) => did === "checked" || did === "brought_in"));
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a hidden project's rerun answers others as one never declared": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const at = await brought(w);
    const list = (who: "ann" | "bo", project: string | null = null) =>
      w.done(who, C.reruns, { project, of: at, after: null, limit: 200 });
    const before = [await list("bo"), await list("bo", MINE), await w.shown(at, "bo")];
    const { rerun } = await w.done("ann", C.startRerun, { project: MINE, at });
    const open = await w.done("ann", C.startRerun, { project: TIPS, at });
    await w.done("ann", C.endRerun, { rerun: open.rerun });
    assert.deepEqual(
      (await list("ann")).items.map((one) => one.rerun),
      [open.rerun, rerun],
    );
    assert.deepEqual(
      (await list("bo")).items.map((one) => one.rerun),
      [open.rerun],
    );
    assert.deepEqual([await list("bo", MINE), await w.shown(at, "bo")], before.slice(1));
    const page = { after: null, limit: 1 };
    assert.equal(await w.refused("bo", C.readRerun, { rerun, ...page }), "rerun_unknown");
    assert.equal(await w.refused("bo", C.endRerun, { rerun }), "rerun_unknown");
    assert.equal(
      await w.refused("bo", C.pairFinding, { rerun, finding: LEASED, question: "x", paired: true }),
      "rerun_unknown",
    );
    assert.equal(await w.refused("bo", C.startRerun, { project: MINE, at }), "project_absent");
    const other = { imported: "IMPT-2026-4k7m2p9qa3xtn6bw" as ImportId, edition: 1 };
    assert.deepEqual((await w.done("ann", C.reruns, { project: null, of: other, ...page })).items, []);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a lens of this side's whose words are lost is never read as one with no statement": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const at = await brought(w);
    await w.declares(WORDS, PORT);
    const { rerun } = await w.done("ann", C.startRerun, { project: TIPS, at });
    w.empty("slice_bias", "statement");
    assert.equal(await w.refused("ann", C.weighImported, { at, lens: "own", under: null }), "own_lens_unreadable");
    const apply = {
      at,
      under: null,
      finding: DREDGED,
      leg: 0,
      by: { of: "case", statement: "S1" },
      effect: { did: "excluded" },
      reason: "We read it closely.",
    } as const;
    assert.equal(await w.refused("ann", C.applyOwnStatement, apply), "own_lens_unreadable");
    const read = await w.done("ann", C.readRerun, { rerun, after: null, limit: 1 });
    assert.deepEqual([read.lenses, read.items[0]?.underOwnLens], ["own_lens_unreadable", "undetermined"]);
  },

  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  "a bucket that fails for a while is not taken for a text that is lost": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const at = await brought(w);
    const { rerun } = await w.done("ann", C.startRerun, { project: TIPS, at });
    const { document } = await w.shown(at);
    const weigh = () => w.refused("ann", C.weighImported, { at, lens: "removed", under: null });
    const read = () => w.refused("ann", C.readRerun, { rerun, after: null, limit: 1 });
    w.here.bucketDown = () => true;
    assert.deepEqual([await weigh(), await read()], ["files_unavailable", "files_unavailable"]);
    w.here.bucketDown = () => false;
    await env.FILES.delete(`${w.importedPrefix}${document}`);
    assert.deepEqual([await weigh(), await read()], ["text_lost", "text_lost"]);
  },

  // canon:97q32s — A member authors every transition that binds
  "no act is done for a call that is nobody's session": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const at = await brought(w);
    const [application, rerun, reason] = ["x", "x", "x"];
    const by = { of: "case", statement: "S1" };
    const acts: readonly (readonly [unknown, object])[] = [
      [C.applyOwnStatement, { at, under: null, finding: LEASED, leg: 0, by, effect: { did: "excluded" }, reason }],
      [C.takeOffStatement, { application, reason }],
      [C.startRerun, { project: TIPS, at }],
      [C.endRerun, { rerun }],
      [C.pairFinding, { rerun, finding: LEASED, question: "x", paired: true }],
      [C.expungeAppliedWords, { application, ground: { ground: "unlawful_to_hold" }, reason }],
    ];
    for (const [op, args] of acts)
      assert.equal(
        await w.refused("unsigned", op as typeof C.endRerun, args as never),
        "not_a_session",
        (op as typeof C.endRerun).description.name,
      );
  },
});
