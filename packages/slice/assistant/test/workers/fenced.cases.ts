// Who is told that a run proposed something, once what it had read is gone: whoever could see that as it went, and of what
// nothing says who could see it, the run's own member alone.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { ToolGiven } from "@civicsmith/slice-run-kinds";
import { deleteStep, planStep } from "@civicsmith/slice-steps";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id, MINE, MINUTE, SCHEDULER, TIPS, type Who } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import { type AssistantStart, runReads } from "../../contract.ts";
import { counted, rest } from "../../src/read.ts";
import { runIn } from "../../src/state.ts";
import { ANSWER, PROPOSAL, RESTS } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { driver, PAID } from "./driver.ts";

const WHY = { ground: { ground: "confidential" }, reason: "It names a source." } as const;
const RECORD = { kind: "record", item: null } as const;

/** Ann starts every run, and has joined all three projects; bo is in `TIPS` alone, cy in `DUES` alone and dee in none. */
function fenced(state: DurableObjectState, env: CasesEnv) {
  const d = driver(state, env);
  const { w, own, kept } = d;
  /** Has a run have read these, now. */
  const reads = (run: string, { documents = [], things = [] }: Partial<Record<"documents" | "things", string[]>>) =>
    own.transact(null, (tx) => {
      const of = { documents: documents.map(id), things: things.map(id), work: [] };
      return accept(rest(tx, kept(run), 1, { role: "read", id: "use-1" }, of, own.instant()));
    });
  const stands = async (by: string, who: readonly Who[], at: Instant = own.instant()) => {
    const all: unknown[] = [];
    for (const one of who) all.push(runReads(w.assistant).seen(await w.as(one))({ by, at }));
    return all;
  };
  return { ...d, reads, stands };
}

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  "what a run had read that is expunged since is gone to whoever could see it, and kept from anybody else, in a count too":
    async (state, env) => {
      const { w, own, begin, kept, reads, stands } = fenced(state, env);
      await w.ready();
      const { document: paper } = await bring(w, "Told in confidence.");
      await limit(w, paper, [TIPS, DUES]);
      await w.done("ann", expungeDocument, { document: paper, ...WHY });
      await w.settle();
      const { document: secret } = await bring(w, PAID);
      await limit(w, secret, [MINE]);
      const run = await begin({ over: RECORD });
      reads(run, { documents: [paper] });
      const early = own.instant();
      own.transact(null, (tx) => {
        runIn(
          tx,
          sql`INSERT INTO ${PROPOSAL} (n, answer, id, op, state, held_as, held_id, at) VALUES (${kept(run).n}, 1, 'sent-1', 'propose_guide', 'held', 'proposal', 'WPROP-1', ${early})`,
        );
        return accept(true);
      });
      const all = ["ann", "bo", "cy", "dee", SCHEDULER];
      assert.deepEqual(await stands(run, all), ["gone", "gone", "gone", false, "gone"]);

      const count = async (who: Who) => counted(own, await w.as(who), kept(run), 1).did.proposals;
      assert.deepEqual([await count("ann"), await count("bo"), await count("dee")], [1, 1, 0]);
      // One that is its words is none to anybody once they are gone.
      const { given } = own;
      const free = { whole: ["guide"], beside: [] };
      const tools = given.tools.map((tool) =>
        tool.proposes === null ? tool : ({ ...tool, proposes: { ...tool.proposes, free } } as ToolGiven),
      );
      Object.assign(own, { given: { ...given, tools } satisfies AssistantStart });
      assert.deepEqual([await count("ann"), await count("bo")], [0, 0]);
      Object.assign(own, { given });

      // What is kept from a call goes before what is gone.
      w.clock.advance(MINUTE);
      reads(run, { documents: [secret] });
      assert.deepEqual(await stands(run, ["ann", "bo"]), ["gone", false]);
      assert.deepEqual(await stands(run, ["bo"], early), ["gone"]);

      // Of a run of which nothing is known, nobody is told that it proposed, its member neither.
      own.transact(null, (tx) => {
        runIn(tx, sql`DELETE FROM ${ANSWER} WHERE n = ${kept(run).n}`);
        runIn(tx, sql`DELETE FROM ${RESTS} WHERE n = ${kept(run).n}`);
        return accept(true);
      });
      assert.deepEqual([...(await stands(run, ["ann", "bo"])), await count("ann")], [false, false, 0]);
    },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "what is gone so that nothing says who could see it is gone to the run's own member, and kept from anybody else":
    async (state, env) => {
      const { w, begin, reads, stands } = fenced(state, env);
      await w.ready();
      const who = ["ann", "bo", "dee"] as const;
      const { document } = await bring(w, PAID);
      const ofPaper = await begin({ over: RECORD });
      reads(ofPaper, { documents: [document] });
      assert.deepEqual(await stands(ofPaper, who), [true, true, true]);
      await w.purge(document);
      assert.deepEqual(await stands(ofPaper, who), ["gone", false, false]);

      const { step } = await w.done("ann", planStep, {
        ...{ work: "Hold the intake interview", place: { on: "project", project: TIPS }, project: null },
        ...{ day: null, apart: [], start: false },
      });
      const ofStep = await begin({ over: RECORD });
      reads(ofStep, { things: [step.step] });
      assert.deepEqual(await stands(ofStep, who), [true, true, false]);
      await w.done("ann", deleteStep, { step: step.step, question: null });
      assert.deepEqual(await stands(ofStep, who), ["gone", false, false]);

      const question = await opened(w, "Who was paid?");
      const over = await begin({ over: { kind: "question", item: question } });
      assert.deepEqual(await stands(over, who), [true, true, true]);
      await w.purge(question);
      assert.deepEqual(await stands(over, who), ["gone", false, false]);
    },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what a run is over is asked by itself, whatever it had read or whether that is known, and of a run that isn't there nobody sees it":
    async (state, env) => {
      const { w, own, begin, kept, reads, stands } = fenced(state, env);
      await w.ready();
      const { document: secret } = await bring(w, PAID);
      await limit(w, secret, [MINE]);
      const over = async (by: string) => {
        const seen: unknown[] = [];
        for (const who of ["ann", "bo"] as const) seen.push(runReads(w.assistant).overSeen?.(await w.as(who))(by));
        return seen;
      };
      const [all, hers] = [await begin({ over: RECORD }), await begin({ over: { kind: "project", item: MINE } })];
      reads(all, { documents: [secret] });
      assert.deepEqual(
        [await stands(all, ["ann", "bo"]), await over(all)],
        [
          [true, false],
          [true, true],
        ],
      );
      assert.deepEqual(
        [await stands(hers, ["ann", "bo"]), await over(hers)],
        [
          [true, false],
          [true, false],
        ],
      );
      own.transact(null, (tx) => {
        runIn(tx, sql`DELETE FROM ${ANSWER} WHERE n = ${kept(all).n}`);
        runIn(tx, sql`DELETE FROM ${RESTS} WHERE n = ${kept(all).n}`);
        return accept(true);
      });
      assert.deepEqual(
        [await over(all), await over("run-of-nobody")],
        [
          [true, true],
          [false, false],
        ],
      );
      assert.deepEqual(await stands(all, ["ann", "bo"]), [false, false]);
    },
});
