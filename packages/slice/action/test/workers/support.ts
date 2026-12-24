// What the cases share: ops called by a caller named, as another package would; offices and flows registered, questions
// asked and documents brought in; actions started, and what they sent and got recorded; and time let pass, with what
// falls due run on the way.
import assert from "node:assert/strict";
import type { Extent } from "@civicsmith/found-passages";
import { beginUpload, type FileStated, finishUpload, putUploadPart } from "@civicsmith/intake-capture";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import { type Answer, type CallContext, call, type Nature, type Op } from "@civicsmith/kernel-ops";
import { fire } from "@civicsmith/kernel-scheduler";
import { purge, type Store, transact, type WholeStore } from "@civicsmith/kernel-store";
import { cite, contentNamed } from "@civicsmith/slice-content";
import { openQuestion } from "@civicsmith/slice-inquiry";
import { planStep } from "@civicsmith/slice-steps";
import { createEntity, type EntityId } from "@civicsmith/substrate-entities";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import type { Paper } from "./editions.ts";
import { really } from "./time.ts";
import { ABOVE, actor, type CallerName, type Options, value, world as wire } from "./world.ts";

export * from "./time.ts";
export { actor, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export type World = Awaited<ReturnType<typeof world>>;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };
type Who = CallerName | CallContext;
export type Asked = Partial<C.ActionAsked>;

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await wire(state, env, options);
  const { clock, above, as } = w;

  /** Calls an op as another package would, by a caller: an authored op's answer is what it wrote. The object commits
   *  between acts, as separate requests do, since the platform ends one storage operation at 30 seconds. */
  async function ask<A, T extends JsonValue, K extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<{ readonly ok: true; readonly value: T } | Refusal> {
    await really(0);
    const ctx = typeof who === "string" ? await as(who) : who;
    const answer = (await call(above, ctx, op, args)) as Outcome<Answer<T, N>, string>;
    if (!answer.ok) return answer;
    const written = answer.value as { readonly written?: T };
    return { ok: true, value: (op.description.nature === "authored" ? written.written : answer.value) as T };
  }
  async function done<A, T extends JsonValue, K extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<T> {
    const answer = await ask(who, op, args);
    return answer.ok ? answer.value : assert.fail(`${op.description.name} refused with ${JSON.stringify(answer)}`);
  }
  /** The code an op refuses with, or "accepted". */
  async function refused<A, T extends JsonValue, K extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<string> {
    const answer = await ask(who, op, args);
    return answer.ok ? "accepted" : answer.code;
  }
  /** Runs what is due, firing after firing, until nothing is due any more or the clock would have to move. */
  async function settle(firings = 80): Promise<void> {
    for (let i = 0; i < firings; i += 1) {
      await really(0);
      const alarm = w.alarm();
      // What another package did arms nothing here, so one firing asks every consumer afresh.
      if (i > 0 && (alarm === null || alarm > clock.now())) return;
      const report = await fire(w.scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
  }
  /** Lets time pass, running what falls due on the way. */
  async function pass(milliseconds: number): Promise<void> {
    const until = clock.now() + milliseconds;
    for (let i = 0; i < 600; i += 1) {
      const alarm = w.alarm();
      if (alarm === null || alarm > until) break;
      if (alarm > clock.now()) clock.advance(alarm - clock.now());
      const report = await fire(w.scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
    if (clock.now() < until) clock.advance(until - clock.now());
  }

  /** A text a member brought in, scanned and read. */
  async function read(text: string, who: CallerName = "ann"): Promise<Id<string>> {
    const body = bytesOf(`${text}\n`);
    const { upload } = await done(who, beginUpload, stated(body));
    await done(who, putUploadPart, { upload, index: 0, bytes: body });
    const { document } = await done(who, finishUpload, { upload });
    await settle();
    return document;
  }
  const open = async (question: string, given: Partial<ArgsOf<typeof openQuestion>> = {}, who: CallerName = "ann") =>
    (
      await done(who, openQuestion, {
        question,
        project: null,
        about: [],
        requirement: null,
        acknowledged: [],
        drafted: null,
        ...given,
      })
    ).question;
  /** A document read here as a published case cites it. */
  async function paper(document: Id<string>, body: string): Promise<Paper> {
    const ctx = await as("ann");
    const { address } = value(await cite(w.contents, ctx, document, null));
    const [piece] = contentNamed(w.contents, ctx, [{ document, address }]);
    assert.ok(piece != null);
    const { place, chain, text } = piece;
    return { document, body, address, place: place as Extent, chain, quoted: text.words ?? "the whole of it" };
  }
  const entity = async (kind: "office" | "body" | "person", label: string): Promise<EntityId> =>
    (await done("ann", createEntity, { kind, label, aliases: [] } as never)).entity;

  /** Starts an action of a kind to an office, in a project or in none. */
  const begin = async (office: EntityId, given: Asked = {}, who: Who = "ann") =>
    (await done(who, C.createAction, { ...asking(office), ...given })).action as C.ActionShown;
  const shown = async (action: string, who: Who = "ann") =>
    (await done(who, C.readAction, { action })).action as C.ActionShown;
  const send = async (action: string, given: Partial<C.SentAsked> = {}, who: Who = "ann") =>
    (await done(who, C.recordSent, { ...sending(action), ...given })).entry as C.EntryShown;
  const reply = async (action: string, given: Partial<C.ReceivedAsked> = {}, who: Who = "ann") =>
    (await done(who, C.recordReceived, { ...replying(action), ...given })).entry as C.EntryShown;
  const entries = async (action: string, who: Who = "ann") =>
    (await done(who, C.correspondence, { action, ...PAGE })).items as readonly C.EntryShown[];
  /** Puts a date on an action's clock. */
  const date = async (
    action: string,
    given: Partial<C.ClockAsked> = {},
    entry: string | null = null,
    who: Who = "ann",
  ) =>
    (await done(who, C.stateClock, { action, entry, states: { ...dated("2026-12-30"), ...given } }))
      .clock as C.ClockShown;
  const history = async (action: string, who: Who = "ann") =>
    [...(await done(who, C.actionHistory, { action, ...PAGE })).items].reverse() as readonly C.ActionAct[];
  const hold = async (on: C.HoldOnAsked, who: Who = "ann", from: C.HoldFromAsked | null = null) =>
    (await done(who, C.placeHold, { on, why: said("They wrote that they will sue."), from })).hold as C.LitigationHold;
  /** Plans a step for the team, and answers its id. */
  const step = async (work: string, start: boolean, day: string | null = null) =>
    (await done("ann", planStep, { work, place: { on: "team" }, project: null, day, apart: [], start })).step.step;

  /** What action puts before a member now. */
  async function items(who: CallerName = "ann"): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), 100, new Promise(() => {})));
    const read = producers.find((one) => one.producer.owner === C.ACTION_PACKAGE.name);
    if (read?.answered !== true) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read.items;
  }
  const told = async (who: CallerName = "ann") => (await items(who)).map((one) => one.summary.code);

  /** Runs work in a transaction of a package above in the meaning scope, as one that joins it does. */
  const within = <T>(work: (tx: Parameters<typeof C.takeReminder>[1]) => T): T =>
    value(
      transact(
        w.aboveStore,
        { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: actor("ann") },
        (tx) => ({
          ok: true as const,
          value: work(tx),
        }),
      ),
    );
  const cleared = (target: Parameters<typeof purge>[2] | WholeStore) =>
    purge(w.store as Store, "oakland-team" as never, target);
  /** The tables here, and the record's own of bundles, that hold a text. */
  const keeps = (text: string): readonly string[] => {
    const { sql } = state.storage;
    const tables = sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '_cf%'").toArray();
    return tables.flatMap(({ name }) =>
      sql
        .exec(`SELECT * FROM "${name}"`)
        .toArray()
        .some((row) => JSON.stringify(row).includes(text))
        ? [String(name)]
        : [],
    );
  };

  return {
    ...w,
    ask,
    done,
    refused,
    settle,
    pass,
    read,
    open,
    paper,
    entity,
    begin,
    shown,
    send,
    reply,
    entries,
    date,
    history,
    hold,
    step,
    items,
    told,
    within,
    cleared,
    keeps,
  };
}

// ---- arguments ----

const NOTHING = { question: null, project: null } as const;
const FACT = { classification: "fact", criticality: "supporting" } as const;
const stated = (bytes: Uint8Array): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "letter.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: null },
  evidence: "document",
  letter: "B",
  weighing: FACT,
  purpose: NOTHING,
  limitedTo: null,
});

export const said = (words: string): C.Wording => ({ words, drafted: null });
export const asking = (office: EntityId): C.ActionAsked => ({
  project: null,
  kind: "records_request",
  name: said("The harbour lease"),
  asks: said("Every version of the harbour lease since 2020."),
  to: { is: "office", office },
  rests: [],
  claimsBreach: false,
  override: null,
  replyOwed: true,
  follows: null,
  forStep: null,
});
export const account = (words = "I handed it in at the counter."): C.HeldAsAsked => ({ account: said(words) });
export const sending = (action: string): C.SentAsked => ({
  action,
  at: "2026-12-21T15:00:00Z",
  by: "By hand",
  held: account(),
  stage: null,
  spokenBy: null,
  answers: null,
  receipt: null,
  next: null,
});
export const replying = (action: string): C.ReceivedAsked => ({
  action,
  at: "2026-12-22T08:00:00Z",
  saidBy: "addressee",
  came: "to_us",
  held: account("They wrote back."),
  answers: null,
  stage: null,
  decided: null,
  fee: null,
  pressure: null,
  next: null,
});
export const day = (value: string) => ({ value, precision: "day", zone: "America/New_York" }) as const;
/** A date the team set itself. */
export const dated = (on: string): C.ClockAsked => ({
  says: said("Look at whether they answered"),
  basis: { basis: "window", date: day(on) },
  owedBy: "them",
  law: null,
  proposed: null,
});
export const received = (at: string): C.ReceiptAsked => ({
  at,
  how: "received",
  means: "A stamped copy",
  on: null,
  held: account("The clerk stamped our copy."),
});
export const PAGE = { after: null, limit: 200 } as const;
export const CONFIDENTIAL = { ground: "confidential" } as const;
export const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
