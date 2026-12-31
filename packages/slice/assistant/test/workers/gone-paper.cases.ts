// What a run read that rests on a paper which was gone by then: who is told of it, and what of that an AI may name.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { expungeObservation, recordObservation } from "@civicsmith/slice-content";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id, MINE, SCHEDULER, TIPS } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { proposalsRead, runReads } from "../../contract.ts";
import type { AtWork } from "../../src/composed.ts";
import { findsIn } from "../../src/finds.ts";
import { counted, rest } from "../../src/read.ts";
import type { Run } from "../../src/runs.ts";
import { runIn } from "../../src/state.ts";
import { PROPOSAL, USED } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { driver, PAID } from "./driver.ts";

const WHY = { ground: { ground: "confidential" }, reason: "It names a source." } as const;
const NOTHING = { documents: [], things: [], work: [] } as const;

/** Bo is in `TIPS` alone, Cy in `DUES` alone and Dee in neither. A paper limited to both is gone, and so is an account
 *  that the whole team saw; a document is held. */
async function world(...given: Parameters<typeof driver>) {
  const driven = driver(...given);
  const { w, own } = driven;
  await w.ready();
  const { document: held } = await bring(w, PAID);
  const { document: paper } = await bring(w, "Told in confidence.");
  await limit(w, paper, [TIPS, DUES]);
  const account = { words: "The gate was chained.", observedAt: "2026-12-20", where: null, basis: "I was there." };
  const stated = { ...account, relays: null, project: null, draft: null };
  const { observation } = await w.done("ann", recordObservation, stated);
  await w.done("ann", expungeDocument, { document: paper, ...WHY });
  await w.done("ann", expungeObservation, { observation, ...WHY });
  await w.settle();
  const told = id(observation);
  assert.deepEqual(thingsSeen(own.given.stances, await w.as("ann"), [paper, told]), ["gone", "gone"]);
  /** Keeps a use of a tool by a run, with what its answer was of. */
  const reads = (run: Run, use: string, of: Partial<Parameters<typeof rest>[4]>) =>
    own.transact(null, (tx) => {
      const now = own.instant();
      runIn(
        tx,
        sql`INSERT INTO ${USED} (n, answer, id, project, step, pass, op, use, state, pages, at) VALUES (${run.n}, 1, ${use}, ${run.project}, 'step-1', 0, 'guides_in_force', 'read', 'answered', 0, ${now})`,
      );
      return accept(rest(tx, run, 1, { role: "read", id: use }, { ...NOTHING, ...of }, now));
    });
  return { ...driven, held, paper, told, reads };
}
/** The same call, that sees these projects, and is kept away from those. */
const seeing = (ctx: CallContext, projects: readonly (typeof TIPS)[], keptAway: readonly (typeof TIPS)[] = []) =>
  ({ ...ctx, sight: { projects, skeleton: [], administers: false, keptAway } }) as CallContext;

export const Cases = casesObject({
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  "what rests on a paper that was gone is told to whoever is in one alone of the projects it was limited to, and to no AI that one of them is kept from":
    async (state, env) => {
      const { w, own, begin, kept, held, paper, reads } = await world(state, env);
      const over = {
        project: kept(await begin()),
        record: kept(await begin({ over: { kind: "record", item: null } })),
      };
      for (const [name, run] of Object.entries(over)) {
        reads(run, "use-1", { documents: [held], things: [paper] });
        own.transact(null, (tx) => {
          runIn(
            tx,
            sql`INSERT INTO ${PROPOSAL} (n, answer, id, op, state, held_as, held_id, at) VALUES (${run.n}, 1, 'sent-1', 'suggest_version', 'held', 'proposal', ${name}, ${own.instant()})`,
          );
          return accept(true);
        });
      }
      const unseen = async (who: string) => [...counted(own, await w.as(who), over.project, 1).unseen];
      assert.deepEqual(
        [await unseen("ann"), await unseen("bo"), await unseen("cy"), await unseen("dee")],
        [[], [], [], ["use-1"]],
      );

      // In a project's own sight, which holds that one alone. Another project isn't told what a run over this one read.
      const whole = await w.as(SCHEDULER);
      const inSight = (project: typeof TIPS) =>
        proposalsRead(w.assistant)(seeing({ ...whole, class: "interface" }, [project]), ["project", "record"]);
      const had = { read: [held, paper], cut: false };
      assert.deepEqual(
        [inSight(TIPS), inSight(DUES), inSight(MINE)],
        [
          [had, had],
          [null, had],
          [null, null],
        ],
      );

      const ai = await w.as({ ai: "ann", over: { kind: "project", item: TIPS }, run: "RUN-9" });
      const isTold = (keptAway: readonly (typeof TIPS)[]) =>
        runReads(w.assistant).seen(seeing(ai, [TIPS], keptAway))({ by: String(over.project.run), at: own.instant() });
      assert.deepEqual([isTold([]), isTold([MINE]), isTold([DUES])], [true, true, false]);
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "what was read of a document, or of anything else, that is gone since stays hidden from everybody": async (
    state,
    env,
  ) => {
    const { w, own, begin, kept, paper, told, reads } = await world(state, env);
    const run = kept(await begin());
    reads(run, "use-1", { documents: [paper] });
    reads(run, "use-2", { things: [paper] });
    reads(run, "use-3", { documents: [paper], things: [paper] });
    reads(run, "use-4", { things: [told] });
    const { unseen } = counted(own, await w.as("ann"), run, 1);
    assert.deepEqual([...unseen].sort(), ["use-1", "use-3", "use-4"]);
  },

  // canon:86ma6q — A run checks its own work before proposing, with the system's own checks
  "an AI may not name a paper that was gone as what it found": async (state, env) => {
    const { own, begin, kept, held, paper, told, reads } = await world(state, env);
    const one = kept(await begin());
    const { run, work } = one;
    if (run === null || work === null) assert.fail("the run is over");
    const exploring: AtWork = { ...one, run, work, openedBy: "exploring" };
    reads(one, "use-1", { documents: [held], things: [paper, told] });
    const { contacts, accuses } = own.given;
    const against = {
      read: [
        {
          documents: [held],
          own: { document: held, parts: [{ address: "p1", words: PAID }] },
          answered: { document: held, words: PAID },
          looked: null,
        },
      ],
      ...{ asked: [], offers: [], suggests: () => null, contacts, accuses },
      draft: () => assert.fail("nothing is drafted"),
    };
    const saysOf = (found: string) => ({ found, bears: "cuts_against", how: `"${PAID}"` });
    assert.deepEqual(findsIn(own, exploring, [held, told, paper].map(saysOf), against), {
      pass: [saysOf(held), saysOf(told)],
      failed: [{ ...saysOf(paper), why: ["not_read"] }],
    });
  },
});
