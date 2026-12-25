// What the cases share: ops called by a caller named, as another package would; questions asked, and drafts written; and
// time let pass, with what falls due run on the way.
import assert from "node:assert/strict";
import { SECOND } from "@civicsmith/clock";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Answer,
  type CallContext,
  call,
  type Nature,
  type Op,
  type RefusalFact,
  serve,
} from "@civicsmith/kernel-ops";
import { fire } from "@civicsmith/kernel-scheduler";
import { askHold, type ExpungeGround, projectStore, type Transaction, transact } from "@civicsmith/kernel-store";
import { adoptBiasSet, createBiasSet, moveBiasSet } from "@civicsmith/slice-bias";
import { openQuestion } from "@civicsmith/slice-inquiry";
import { createEntity } from "@civicsmith/substrate-entities";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CallerName, type Options, PREPARING, TIPS, value, world as wire } from "./world.ts";

export * from "@civicsmith/clock";
export { actor, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

export type World = Awaited<ReturnType<typeof world>>;
type Refusal = { readonly ok: false; readonly code: string; readonly facts?: readonly RefusalFact[] };
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type Put = ArgsOf<typeof C.writeDraft>["parts"][number];
type Sentence = C.DraftSentenceAsked;
/** Parts by name, each in the form an op is given it, which its own parser reads. */
type Words = Readonly<Partial<Record<C.DraftPart, unknown>>>;

/** A sentence as a member gives one. */
export const says = (
  text: string,
  given: { readonly cites?: readonly object[]; readonly as?: Sentence["as"]; readonly framedBy?: object } = {},
): Sentence => ({ text, cites: [], as: "opinion", framedBy: null, ...(given as Partial<Sentence>) });
export const onFinding = (question: string) => ({ to: "finding", question }) as const;
/** What was left out, in one sentence, with what it names. */
export const leftOut = (text: string, ...exclusions: readonly string[]) => ({
  sentences: [says(text)],
  exclusions: exclusions.map((what) => ({ key: null, what, why: "We could not check it." })),
});

/** What a refusal tells beside its code, by name; nothing where it tells no more. */
export const factsOf = (refusal: object): Readonly<Record<string, unknown>> =>
  Object.fromEntries(
    ((refusal as Refusal).facts ?? []).map((fact) => [fact.name, fact.code === undefined ? fact.value : fact.code]),
  );

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await wire(state, env, options);
  const { clock, ops, above, as } = w;

  /** Calls an op as another package would, by a caller: an authored op's answer is what it wrote. */
  async function ask<A, T extends JsonValue, K extends string, N extends Nature>(
    who: CallerName | CallContext,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<{ readonly ok: true; readonly value: T } | Refusal> {
    const ctx = typeof who === "string" ? await as(who) : who;
    const answer = (await call(above, ctx, op, args)) as Outcome<Answer<T, N>, string>;
    if (!answer.ok) return answer;
    const written = answer.value as { readonly written?: T };
    return { ok: true, value: (op.description.nature === "authored" ? written.written : answer.value) as T };
  }
  async function done<A, T extends JsonValue, K extends string, N extends Nature>(
    who: CallerName | CallContext,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<T> {
    const answer = await ask(who, op, args);
    return answer.ok ? answer.value : assert.fail(`${op.description.name} refused with ${JSON.stringify(answer)}`);
  }
  /** The code an op refuses with, or "accepted". */
  async function refused<A, T extends JsonValue, K extends string, N extends Nature>(
    who: CallerName | CallContext,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<string> {
    const answer = await ask(who, op, args);
    return answer.ok ? "accepted" : answer.code;
  }
  /** Presents an op's arguments at the door as they come from outside, and answers what it says. */
  const atDoor = (who: CallerName, op: Op<never, never, never, never> | string, args: unknown, source?: string) =>
    serve(ops, {
      op: typeof op === "string" ? op : op.description.name,
      args,
      credential: who,
      dryRun: undefined,
      target: undefined,
      source,
    });

  /** Runs what is due, firing after firing, until nothing is due any more or the clock would have to move, and answers
   *  whether the consumer was among what ran. */
  async function settle(firings = 80): Promise<boolean> {
    let ran = false;
    for (let i = 0; i < firings; i += 1) {
      const alarm = w.alarm();
      // What another package did arms nothing here, so one firing asks every consumer afresh.
      if (i > 0 && (alarm === null || alarm > clock.now())) return ran;
      const report = await fire(w.scheduler);
      assert.deepEqual(report.threw, []);
      ran ||= report.ran.some((name) => String(name) === "kept-versions");
    }
    return ran;
  }

  /** Asks a question of the team, or one in a hidden project, which nobody outside it sees. */
  const question = async (words: string, project: string | null = null): Promise<Id<string>> => {
    const asked = { question: words, project, about: [], requirement: null, acknowledged: [], drafted: null };
    return (await done("ann", openQuestion, asked)).question;
  };

  /** Starts a draft in the first project, and answers its id. */
  const start = async (given: Partial<ArgsOf<typeof C.startDraft>> = {}, who: CallerName = "bo") =>
    (await done(who, C.startDraft, { project: TIPS, case: null, title: null, ...given })).draft;
  const shown = (draft: string, who: CallerName = "bo", project: string = TIPS) =>
    done(who, C.readDraft, { project, draft });
  /** Parts to write, each over the stamp it has now. */
  async function puts(
    draft: string,
    words: Words,
    who: CallerName = "bo",
    project: string = TIPS,
  ): Promise<readonly Put[]> {
    const { parts } = await shown(draft, who, project);
    return (Object.keys(words) as C.DraftPart[]).map(
      (part) => ({ part, words: words[part], over: parts[part].stamp, began: null }) as Put,
    );
  }
  /** Writes parts of a draft, a second later. */
  async function write(draft: string, words: Words, who: CallerName = "bo") {
    clock.advance(SECOND);
    return done(who, C.writeDraft, { project: TIPS, draft, parts: await puts(draft, words, who) });
  }
  const refusedWrite = async (draft: string, words: Words, who: CallerName = "bo") =>
    refused(who, C.writeDraft, { project: TIPS, draft, parts: await puts(draft, words, who) });
  /** What a write is refused with beside its code, each fact as its name and what it tells. */
  async function toldOf(draft: string, words: Words, who: CallerName = "bo") {
    const answer = await ask(who, C.writeDraft, { project: TIPS, draft, parts: await puts(draft, words, who) });
    return answer.ok ? assert.fail("accepted") : { code: answer.code, ...factsOf(answer) };
  }

  /** Gives a draft a reader's live link, and answers what the keeper of copies knows it by. */
  function link(draft: string, name = "Rosa Lind"): string {
    const id = `link-${w.copies.links.length}`;
    w.copies.links.push({ id, draft, name, ended: null });
    return id;
  }

  /** Runs work in a transaction of the package beside, in the first project's scope. */
  const beside = <T, K extends string>(work: (tx: Transaction) => Outcome<T, K>): Outcome<T, K> =>
    transact(
      projectStore(w.preparing, TIPS),
      { producedBy: { component: PREPARING.name, version: "1.0.0" }, actor: "ann" as never },
      work,
    );
  /** Has ann name a draft for an edition, as it now stands. */
  async function name(draft: string, as_: Parameters<typeof C.nameDraft>[6], who: CallerName = "ann") {
    const ctx = await as(who);
    const { seen } = value(C.draftReached(w.caseDrafts, ctx, TIPS, draft));
    return beside((tx) => C.nameDraft(w.caseDrafts, tx, ctx, TIPS, draft as C.CaseDraftId, seen, as_));
  }

  /** A draft whole, as the package that gives its copy is given it. */
  const held = (draft: string): C.DraftHeld =>
    C.draftHeld(w.caseDrafts, TIPS, draft) ?? assert.fail(`${draft} is not held`);
  const joined = (draft: string, what: C.JoinedCopy) =>
    beside((tx) => ({ ok: true, value: C.copyJoined(w.caseDrafts, tx, TIPS, draft as C.CaseDraftId, what) }));
  /** Takes words out of a draft in one transaction, the hold asked first, as an expunging does; answers "gone", or the
   *  code and the facts it is refused with. */
  async function takeOut(
    draft: string,
    places: readonly C.WordsPlace[],
    ground: ExpungeGround["ground"] = "unlawful_to_hold",
    who: CallerName = "bo",
  ) {
    const ctx = await as(who);
    const over = { form: "bundle", bundle: TIPS } as const;
    const removed = await askHold(projectStore(w.preparing, TIPS), over, (hold) =>
      beside((tx) => {
        const removal = { ground: { ground } as ExpungeGround, hold };
        return C.takeOutWords(w.caseDrafts, tx, ctx, TIPS, draft as C.CaseDraftId, places, removal);
      }),
    );
    return removed.ok ? "gone" : { code: removed.code, ...factsOf(removed) };
  }

  /** A statement that has what somebody says read with scrutiny, in force in a project's lens. */
  async function scrutiny(project: string): Promise<{ readonly set: string; readonly statement: string }> {
    const { entity: subject } = await done("ann", createEntity, { kind: "body", label: "Port Board", aliases: [] });
    const statement = {
      id: null,
      kind: "scrutiny",
      effect: null,
      subject,
      text: "Read this body's words beside the record.",
      justification: "They were revised twice.",
      citations: [],
      overrides: null,
      locked: false,
      measure: null,
      drafted: { text: null, justification: null },
    };
    const content = {
      title: "How we read",
      opening: null,
      statements: [statement],
      doesNotEnforce: "It checks no headline.",
      source: null,
      drafted: { title: null, opening: null, doesNotEnforce: null },
    };
    const { set } = await done("ann", createBiasSet, { project, content, standsAt: "proposed" } as never);
    await done("ann", moveBiasSet, { set, revision: 1, to: "adopted", reason: "Agreed." } as never);
    await done("ann", adoptBiasSet, { set, revision: 1, project, reason: "It is how we work." } as never);
    return { set, statement: "s0001" };
  }

  return {
    ...w,
    ask,
    done,
    refused,
    atDoor,
    settle,
    question,
    start,
    shown,
    puts,
    write,
    refusedWrite,
    toldOf,
    link,
    beside,
    name,
    held,
    joined,
    takeOut,
    scrutiny,
  };
}
