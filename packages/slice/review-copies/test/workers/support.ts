// What the cases share: ops called by a caller named, as another package would; questions asked, and drafts written; and
// time let pass, with what falls due run on the way.
import assert from "node:assert/strict";
import { SECOND } from "@civicsmith/clock";
import { beginUpload, finishUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { discardItems, inbox, inboxItem } from "@civicsmith/intake-inbox";
import { expungeDocument as expungeDocumentOp } from "@civicsmith/intake-withholding";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import { type Answer, type CallContext, call, type Nature, type Op, serve } from "@civicsmith/kernel-ops";
import { fire } from "@civicsmith/kernel-scheduler";
import { projectStore, type Transaction, transact } from "@civicsmith/kernel-store";
import { adoptBiasSet, createBiasSet, moveBiasSet } from "@civicsmith/slice-bias";
import { openQuestion } from "@civicsmith/slice-inquiry";
import { readQuestion as readQuestionOp } from "@civicsmith/slice-question-reading";
import { createEntity } from "@civicsmith/substrate-entities";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CallerName, type Options, PREPARING, TIPS, value, world as wire } from "./world.ts";

export * from "@civicsmith/clock";
export { actor, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

export type World = Awaited<ReturnType<typeof world>>;
type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type Put = ArgsOf<typeof C.writeDraft>["parts"][number];
type Sentence = C.DraftSentenceAsked;
/** Parts by name, each in the form an op is given it, which its own parser reads. */
type Words = Readonly<Partial<Record<C.DraftPart, unknown>>>;

export const LEAVES = "what_leaves_cannot_be_revoked" as const;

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
   *  whether the consumer of the copies was among what ran. */
  async function settle(firings = 80): Promise<boolean> {
    let ran = false;
    for (let i = 0; i < firings; i += 1) {
      const alarm = w.alarm();
      // What another package did arms nothing here, so one firing asks every consumer afresh.
      if (i > 0 && (alarm === null || alarm > clock.now())) return ran;
      const report = await fire(w.scheduler);
      assert.deepEqual(report.threw, []);
      ran ||= report.ran.some((name) => String(name) === "review-copies");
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
  const copy = (draft: string, who: CallerName = "bo") => done(who, C.readReviewCopy, { project: TIPS, draft });

  /** Grants a reader a link, and answers it as it is presented. */
  async function link(draft: string, recipient = "Rosa Lind", lastDay: string | null = null) {
    const made = await done("ann", C.grantReview, { project: TIPS, draft, recipient, lastDay });
    return { project: TIPS as string, grant: made.grant.grant as string, secret: made.secret as string };
  }
  /** Has a reader send something, a second later, and answers its receipt. */
  const send = async (through: C.LinkPresented, sent: C.ReadingSent, who: CallerName = "stranger") => {
    clock.advance(SECOND);
    return (await done(who, C.sendReading, { ...through, sent })).receipt;
  };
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

  /** Has a member bring a text in, and then expunge it, which the feed of what is gone tells of. */
  async function expungeDocument(text: string): Promise<void> {
    const bytes = new TextEncoder().encode(text);
    const { upload } = await done("ann", beginUpload, {
      sha256: sha256(bytes),
      bytes: bytes.length,
      name: "letter.txt",
      mediaType: null,
      arrival: { came: "given", from: "a clerk at the counter", where: null },
      evidence: "document",
      letter: "B",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo: null,
    });
    await done("ann", putUploadPart, { upload, index: 0, bytes });
    const { document } = await done("ann", finishUpload, { upload });
    const ground = { ground: "unlawful_to_hold" } as const;
    await done("ann", expungeDocumentOp, { document, ground, reason: "Nobody may hold it." } as never);
  }
  const readQuestion = (question: string) => done("ann", readQuestionOp, { question });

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
    scrutiny,
    expungeDocument,
    readQuestion,
    items,
    waiting,
    discard,
    held,
  };
}
