// That a duty a finding rests on stands otherwise, or is none any more, by papers that only some may see: to whom it is a
// cause, in whose lists it is, and who is told that it was closed. Ann works in every project, Cy in the second alone, Bo
// in the first and Dee in none.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import type { Id } from "@civicsmith/kernel-grammar";
import { declareNorm } from "@civicsmith/substrate-norms";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { reevaluations } from "../../contract.ts";
import type { CallerName } from "./callers.ts";
import { asked, concluded, fed, looksAgain, one, rest, told } from "./support.ts";
import { DUES, type World, world } from "./world.ts";

const HOUR = DAY / 24;
const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });

/** A finding that rests on a duty set running on 1 November and due in February, under a law that stands until a meeting,
 *  and what a paper does that gives the day of that. */
async function begin(w: World) {
  const port = await w.entity("office", "the harbor office");
  const { id: event } = await w.done("ann", holdEvent, {
    ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
    attestation: { testimony: { basis: "The clerk said so.", date: day("2030-12-31") } },
  } as never);
  const cites = await w.passage(await w.read("Every lease is posted by the first of February.\n"));
  const { id: norm } = await w.done("ann", declareNorm, {
    ...{ citation: "Harbor Code 1.01", kind: "ordinance", issuer: { name: "City of Oakland" } },
    ...{ held: { state: "text", text: [cites] }, basis: null, supersedes: null, inquiry: null },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: true, date: day("2020-01-01"), cites }, end: { stated: true, event } },
    ...{ reason: "It binds the port.", restrictedTo: null, detail: null },
  } as never);
  const { obligation } = await w.done("ann", declareObligation, {
    clause: "by the first of February",
    fields: {
      ...{ modality: "duty", obligor: port, obligee: null, actingFor: null, commitsTo: null },
      performance: { act: "Post the lease", moneyFacts: [], reaches: [] },
      source: { kind: "norm", norm, path: null },
      trigger: { kind: "date", date: day("2026-11-01") },
      due: { basis: "window", date: day("2027-02-01") },
      ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
      ...{ delegation: null, reviews: null, focus: null },
    },
  } as never);
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  await w.pass(2 * HOUR);
  const question = await asked(w, "Was the lease posted?");
  await rest(w, question, { target: { kind: "occurrence", obligation, occurrence: occurrences[0]?.key ?? "" } });
  await concluded(w, question, "The lease was not posted");
  await w.settle();
  /** Days on, a paper says on which day the law ended, and the hourly pass records what moved by it. */
  const says = async (ended: string, limitedTo: Id<string> | null): Promise<string> => {
    await w.pass(2 * DAY);
    const on = w.today();
    const paper = await w.read(`The rule ended on ${ended}, as of ${on}.\n`);
    if (limitedTo !== null) await w.limit(paper, [limitedTo]);
    const passage = await w.passage(paper);
    const read = { passage, kind: "meeting", value: day(ended), method: "typed" };
    const { id: datedFact } = await w.done("ann", askForDate, read as never);
    const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
    const attestation = String(attestations.at(-1)?.id);
    await w.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
    await w.pass(2 * HOUR);
    await w.settle();
    return on;
  };
  return { question, says };
}

export const Cases = casesObject(
  Object.fromEntries(
    (
      [
        ["occurrence_moved", "2026-11-15"],
        ["gone", "2026-10-15"],
      ] as const
    ).map(([why, ended]) => [
      // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
      // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
      `a duty that is ${why} by papers is a cause to each from the day on which it was so for them`,
      async (state: DurableObjectState, env: Parameters<typeof world>[1]) => {
        const w = await world(state, env);
        const { question, says } = await begin(w);
        const since = async (who: CallerName) =>
          (await told(w, question, who)).causes.map((cause) => [cause.why, cause.since?.slice(0, 10)]);
        const closed = async (who: CallerName) => (await told(w, question, who)).closed.length;
        const listed = async (who: CallerName) =>
          (await w.done(who, reevaluations, { project: null, after: null, limit: 10 })).items.length;

        const hidden = await says(ended, DUES);
        for (const who of ["ann", "cy"] as const) assert.deepEqual(await since(who), [[why, hidden]], who);
        assert.deepEqual([await since("bo"), await listed("bo"), await listed("ann")], [[], 0, 1]);
        const its = one((await told(w, question)).causes, why).cause;
        await looksAgain(w, question, "The law had ended.");
        assert.deepEqual([await since("ann"), await listed("ann")], [[], 0]);
        // That something was closed would tell Bo that it changed.
        assert.deepEqual([await closed("ann"), await closed("cy"), await closed("bo")], [1, 1, 0]);

        // To the consumer, which sees everything, it was so already.
        const read = fed(w).next;
        const open = await says(ended, null);
        assert.notEqual(open, hidden);
        const moved = fed(w, read).changes.filter(({ did }) => did === "finding_moved");
        assert.deepEqual([...new Set<string>(moved.map((each) => each.question))], [question]);
        assert.deepEqual([await since("bo"), await listed("bo")], [[[why, open]], 1]);
        assert.deepEqual([await since("ann"), await listed("ann")], [[], 0]);
        assert.notEqual(one((await told(w, question, "bo")).causes, why).cause, its);

        await looksAgain(w, question, "The second paper says so.", "bo");
        assert.deepEqual([await since("bo"), await closed("bo"), await closed("dee")], [[], 1, 1]);
      },
    ]),
  ),
);
