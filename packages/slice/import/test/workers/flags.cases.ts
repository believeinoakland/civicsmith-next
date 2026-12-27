// Flags on another team's work, and that nothing tells of one to whoever may not see it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { accepting, type CasesEnv, caseOf, DREDGED, LEASED, MINE, newKey, pack, type World, world } from "./world.ts";

const ISSUE = "The minutes they cite were amended a week later.";
async function brought(w: World): Promise<C.ImportedRef> {
  const key = await newKey();
  return w.kept(await pack(caseOf(), key), key);
}
/** Every answer a member is given that a flag could change. */
async function answers(w: World, at: C.ImportedRef, who: "ann" | "bo" | "cy" | "run") {
  const page = { after: null, limit: 200 };
  const { id } = await w.shown(at, who);
  return {
    named: await w.done(who, C.editionNamed, { id, finding: LEASED }),
    cases: await w.done(who, C.importedCases, page),
    editions: await w.done(who, C.importedEditions, { imported: at.imported, ...page }),
    edition: await w.shown(at, who),
    findings: await w.findings(at, who),
    history: await w.history(at, who),
    raised: w.raised(),
  };
}

export const Cases = casesObject({
  // canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a flag is seen by who raised it and by who sees work that cites the edition, and by nobody else": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const at = await brought(w);
    await w.accepts(at);
    const [held] = await w.findings(at);
    const ref = held?.ref ?? assert.fail();
    const before = { bo: await answers(w, at, "bo"), cy: await answers(w, at, "cy"), run: await answers(w, at, "run") };

    // The only work that cites it is a question asked in a project hidden from the others.
    const hidden = await w.question("Was it hidden from us?", "ann", MINE);
    await w.rest(hidden, ref);
    const flag = await w.done("ann", C.flagImported, { at, finding: null, issue: ISSUE });
    const on = await w.done("ann", C.flagImported, { at, finding: LEASED, issue: "Its first leg is thin." });
    assert.deepEqual([flag.by, flag.issue, flag.cleared, on.finding], ["ann", ISSUE, null, LEASED]);
    for (const who of ["bo", "cy", "run"] as const) {
      const now = await answers(w, at, who);
      if (who !== "run") assert.deepEqual(now, before[who], who);
    }
    const mine = await w.shown(at);
    assert.deepEqual([mine.flagged, mine.flags.map((one) => one.flag)], [true, [flag.flag]]);
    // By its own id, which is all that a leg keeps, an edition and its finding read as they do by their case.
    const { named, cases } = await answers(w, at, "ann");
    const [listed] = (await w.findings(at)).filter((one) => String(one.ref.finding) === LEASED);
    assert.deepEqual([named.finding, named.edition.edition, named.edition.flagged], [listed, at.edition, true]);
    assert.deepEqual([named.edition.imported, named.displayName], [at.imported, cases.items[0]?.displayName]);
    assert.equal(await w.refused("bo", C.clearFlag, { flag: flag.flag, reason: "Checked." }), "flag_not_open");
    // What they read before is no staler for it.
    assert.equal(await w.refused("bo", C.acceptImported, accepting(at, before.bo.edition.seen)), "nothing_accepted");

    // Once a question everybody sees rests on it, they see the flags too.
    const open = await w.question("Was the lease lawful?", "bo");
    const leg = await w.rest(open, ref, "bo");
    const seen = await w.shown(at, "bo");
    assert.deepEqual([seen.flagged, seen.flags.length], [true, 1]);
    assert.notEqual(seen.seen, before.bo.edition.seen);
    assert.deepEqual(
      (await w.findings(at, "cy"))[0]?.flags.map((one) => one.flag),
      [on.flag],
    );
    assert.deepEqual((await w.findings(at, "cy")).find((one) => String(one.ref.finding) === DREDGED)?.flags, []);
    const work = await C.acceptedWork(w.importing, await w.as("bo"), ref);
    assert.ok(work.ok);
    assert.deepEqual(
      work.value.openIssues.map((one) => one.flag),
      [flag.flag, on.flag],
    );
    assert.deepEqual((await w.history(at, "bo")).filter(({ did }) => did === "flagged").length, 2);

    const cleared = await w.done("bo", C.clearFlag, { flag: flag.flag, reason: "The amendment changed nothing." });
    assert.deepEqual([cleared.cleared?.by, cleared.cleared?.reason], ["bo", "The amendment changed nothing."]);
    assert.equal(await w.refused("ann", C.clearFlag, { flag: flag.flag, reason: "x" }), "flag_not_open");
    const after = await C.acceptedWork(w.importing, await w.as("bo"), ref);
    assert.ok(after.ok && after.value.openIssues.length === 1);
    // A question that no longer rests on it shows them nothing more.
    await w.unrest(open, (leg as unknown as { readonly leg: { readonly leg: string } }).leg.leg);
    assert.equal((await w.shown(at, "cy")).flags.length, 0);
    assert.deepEqual(
      w
        .changes()
        .filter(({ happened }) => happened.startsWith("flag"))
        .map(({ happened, findings }) => [happened, findings]),
      [
        ["flagged", null],
        ["flagged", [LEASED]],
        ["flag_cleared", null],
      ],
    );
  },

  // canon:ba6par — The partner team
  "a flag stops nothing, names a finding that is there, and is a member's own words": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const at = await brought(w);
    const refused = (given: object, who: "ann" | "run" = "ann") =>
      w.refused(who, C.flagImported, { at, finding: null, issue: ISSUE, ...given });
    assert.equal(await refused({ finding: "lease" }), "imported_finding_unknown");
    assert.equal(await refused({ issue: "" }), "text_malformed");
    assert.equal(await refused({ at: { ...at, edition: 2 } }), "edition_not_held");
    assert.notEqual(await refused({}, "run"), "accepted");
    assert.equal(await refused({}), "accepted");
    const [held] = (await w.shown(at)).flags;
    assert.equal(await w.refused("ann", C.clearFlag, { flag: held?.flag ?? "", reason: " " }), "text_malformed");
    assert.equal((await w.accepts(at)).counts.accepted, 2);
    w.here.idle.add("ann");
    assert.equal(await refused({}), "capability_missing");
    assert.equal(await w.refused("ann", C.clearFlag, { flag: held?.flag ?? "", reason: "x" }), "capability_missing");
  },
});
