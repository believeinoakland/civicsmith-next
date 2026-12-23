// What the cases share: ops called by a caller named, as another package would; questions asked, and drafts written; and
// time let pass, with what falls due run on the way.
import assert from "node:assert/strict";
import { discardItems, inbox, inboxItem } from "@civicsmith/intake-sources";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import { type Answer, type CallContext, call, type Nature, type Op, serve } from "@civicsmith/kernel-ops";
import { fire } from "@civicsmith/kernel-scheduler";
import { projectStore, type Transaction, transact } from "@civicsmith/kernel-store";
import { openQuestion } from "@civicsmith/slice-inquiry";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { SECOND } from "./time.ts";
import { type CallerName, type Options, PREPARING, TIPS, value, world as wire } from "./world.ts";

export * from "./time.ts";
export { actor, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

export type World = Awaited<ReturnType<typeof world>>;
type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type Put = ArgsOf<typeof C.writeDraft>["parts"][number];
type Sentence = C.DraftSentenceAsked;

export const LEAVES = "what_leaves_cannot_be_revoked" as const;

/** A sentence as a member gives one. */
export const says = (text: string, given: Partial<Sentence> = {}): Sentence => ({
  text,
  cites: [],
  as: "opinion",
  framedBy: null,
  ...given,
});
export const onFinding = (question: string) => ({ to: "finding", question }) as const;
/** What was left out, in one sentence, with what it names. */
export const leftOut = (text: string, ...exclusions: readonly string[]) => ({
  sentences: [says(text)],
  exclusions: exclusions.map((what) => ({ key: null, what, why: "We could not check it." })),
});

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

  /** Runs what is due, firing after firing, until nothing is due any more or the clock would have to move. */
  async function settle(firings = 80): Promise<void> {
    for (let i = 0; i < firings; i += 1) {
      const alarm = w.alarm();
      // What another package did arms nothing here, so one firing asks every consumer afresh.
      if (i > 0 && (alarm === null || alarm > clock.now())) return;
      const report = await fire(w.scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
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
    words: { readonly [Part in C.DraftPart]?: C.DraftWordsAsked[Part] },
    who: CallerName = "bo",
    project: string = TIPS,
  ): Promise<readonly Put[]> {
    const { parts } = await shown(draft, who, project);
    return (Object.keys(words) as C.DraftPart[]).map(
      (part) => ({ part, words: words[part], over: parts[part].stamp, began: null }) as Put,
    );
  }
  /** Writes parts of a draft, a second later. */
  async function write(
    draft: string,
    words: { readonly [Part in C.DraftPart]?: C.DraftWordsAsked[Part] },
    who: CallerName = "bo",
  ) {
    clock.advance(SECOND);
    return done(who, C.writeDraft, { project: TIPS, draft, parts: await puts(draft, words, who) });
  }
  const refusedWrite = async (
    draft: string,
    words: { readonly [Part in C.DraftPart]?: C.DraftWordsAsked[Part] },
    who: CallerName = "bo",
  ) => refused(who, C.writeDraft, { project: TIPS, draft, parts: await puts(draft, words, who) });
  const copy = (draft: string, who: CallerName = "bo") => done(who, C.readReviewCopy, { project: TIPS, draft });

  /** Grants a reader a link, and answers it as it is presented. */
  async function link(draft: string, recipient = "Rosa Lind", lastDay: string | null = null) {
    const made = await done("ann", C.grantReview, { project: TIPS, draft, recipient, lastDay });
    return { project: TIPS as string, grant: made.grant.grant as string, secret: made.secret as string };
  }
  /** Has a reader send something, and answers its receipt. */
  const send = async (through: C.LinkPresented, sent: C.ReadingSent, who: CallerName = "stranger") =>
    (await done(who, C.sendReading, { ...through, sent })).receipt;
  const record = (item: string, who: CallerName = "bo") => done(who, C.recordReading, { project: TIPS, item });

  /** Runs work in a transaction of the package above, in the first project's scope. */
  const above_ = <T, K extends string>(work: (tx: Transaction) => Outcome<T, K>): Outcome<T, K> =>
    transact(
      projectStore(w.preparing, TIPS),
      { producedBy: { component: PREPARING.name, version: "1.0.0" }, actor: "ann" as never },
      work,
    );
  /** Has ann name a draft for an edition, as it now stands. */
  async function name(draft: string, as_: Parameters<typeof C.nameDraft>[6], who: CallerName = "ann") {
    const ctx = await as(who);
    const { seen } = value(C.draftFor(w.caseDrafts, ctx, TIPS, draft));
    return above_((tx) => C.nameDraft(w.caseDrafts, tx, ctx, TIPS, draft as C.CaseDraftId, seen, as_));
  }

  /** What case-drafts puts before a member now. */
  async function items(who: CallerName = "ann", limit = 100): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), limit, new Promise(() => {})));
    const read = producers.find((one) => one.producer.owner === C.CASE_DRAFTS_PACKAGE.name);
    if (read?.answered !== true) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read.items;
  }
  const waiting = async (who: CallerName = "ann") =>
    (
      await done(who, inbox, {
        kind: "review_reading",
        status: "new",
        order: "received",
        descending: false,
        after: null,
        limit: 100,
      })
    ).items;
  const discard = (item: string) => done("ann", discardItems, { items: [item], reason: "It is spam." });
  const held = (item: string) => done("ann", inboxItem, { item });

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
    copy,
    link,
    send,
    record,
    inAbove: above_,
    name,
    items,
    waiting,
    discard,
    held,
  };
}
