// What the cases share: ops called by a caller named, as another package would; questions asked, documents brought in
// and pages captured; steps planned; and time let pass, with what falls due run on the way.
import assert from "node:assert/strict";
import { CAPTURE_PACKAGE } from "@civicsmith/intake-capture";
import {
  beginUpload,
  captureAddress,
  type FileStated,
  finishUpload,
  putUploadPart,
} from "@civicsmith/intake-gathering";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { itemReader, type ReadItem, readItems, readItemsAfter } from "@civicsmith/kernel-notice";
import { type Answer, type CallContext, call, type Nature, type Op, serve } from "@civicsmith/kernel-ops";
import { restrictBundles } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import { purge, type Store, transact, type WholeStore } from "@civicsmith/kernel-store";
import { makeTeamQuestion, openQuestion } from "@civicsmith/slice-inquiry";
import { carryLook, type LookGiven, type LookId } from "@civicsmith/slice-looks";
import { readQuestion } from "@civicsmith/slice-question-reading";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { ABOVE, actor, at, type CallerName, id, type Options, value, world as wire } from "./world.ts";

export * from "@civicsmith/clock";
export { ABOVE, type ActionReader, actor, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export type World = Awaited<ReturnType<typeof world>>;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };
export type Planning = ArgsOf<typeof C.planStep>;
type Who = CallerName | CallContext;

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await wire(state, env, options);
  const { clock, ops, above, as } = w;

  /** Calls an op as another package would, by a caller: an authored op's answer is what it wrote. */
  async function ask<A, T extends JsonValue, K extends string, N extends Nature>(
    who: Who,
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
  /** Presents an op's arguments at the door as they come from outside, answering the code it refuses them with. */
  async function atDoor(who: CallerName, op: string, args: unknown): Promise<string> {
    const answer = await serve(ops, { op, args, credential: who, dryRun: undefined, target: undefined });
    return answer.ok ? "accepted" : answer.code;
  }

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

  /** A text a member brought in, which nobody has scanned or read yet. */
  async function arrived(text: string, who: CallerName = "ann"): Promise<Id<string>> {
    const body = bytesOf(`${text}\n`);
    const { upload } = await done(who, beginUpload, stated(body));
    await done(who, putUploadPart, { upload, index: 0, bytes: body });
    return (await done(who, finishUpload, { upload })).document;
  }
  /** A text a member brought in, scanned and read. */
  async function read(text: string, who: CallerName = "ann"): Promise<Id<string>> {
    const document = await arrived(text, who);
    await settle();
    return document;
  }
  /** Has a member capture an address, which answers so, and answers the document. */
  async function fetched(who: CallerName, address: string, text: string): Promise<Id<string>> {
    w.pages.set(address, { type: "text/plain", body: bytesOf(text) });
    const outcome = await done(who, captureAddress, {
      address,
      page: "as_served",
      weighing: FACT,
      purpose: NOTHING,
      archiveSave: "declined",
      signIn: null,
    });
    if (outcome.outcome !== "captured" && outcome.outcome !== "already_held")
      assert.fail(`not captured: ${JSON.stringify(outcome)}`);
    await settle();
    return id(outcome.document);
  }
  /** Limits a document to projects by the record alone, as one given in confidence is. */
  async function limit(document: string, restrictedTo: readonly Id<string>[]): Promise<void> {
    const ctx = await as("ann");
    const asked = { bundles: [id(document)], restrictedTo, projects: [...ctx.sight.projects] as Id<string>[] };
    const by = { producedBy: { component: CAPTURE_PACKAGE.name, version: "1.0.0" }, actor: ctx.caller };
    const { store, record } = w.capture;
    value(
      transact(store, by, (tx) => restrictBundles(record, tx, ctx, { ...asked, reason: "it was given in confidence" })),
    );
  }

  /** Asks a question, in a project or in none, and answers its id. */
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
  /** Makes a limited question the team's. */
  const toTeam = async (question: string): Promise<void> => {
    const { seen } = await done("ann", readQuestion, { question });
    await done("ann", makeTeamQuestion, { question, seen, reason: "It concerns everybody." });
  };

  /** Plans a step, on the questions given unless a place is, and answers its id. */
  const plan = async (work: string, given: string | readonly string[] | Partial<Planning>, who: Who = "ann") => {
    const over = typeof given === "string" ? [given] : given;
    const more = Array.isArray(over) ? { place: { on: "questions", questions: over } as const } : (over as object);
    return (await done(who, C.planStep, { ...planning(work), ...more })).step.step;
  };
  const start = (step: string, who: Who = "ann", takeOver = false) => done(who, C.startStep, { step, takeOver });
  const shown = async (step: string, who: Who = "ann") => (await done(who, C.readStep, { step })) as C.StepShown;
  /** What was done to a step, oldest first, as a caller reads it. */
  const history = async (step: string, who: Who = "ann") =>
    [...(await done(who, C.stepHistory, { step, after: null, limit: 200 })).items].reverse() as readonly C.StepAct[];
  const finds = async (step: string, who: Who = "ann") =>
    (await done(who, C.stepFinds, { step, after: null, limit: 200 })).items as readonly (C.StepLook | C.ProductShown)[];
  /** The looks of a step, as a caller reads them. */
  const looks = async (step: string, who: Who = "ann") =>
    (await finds(step, who)).flatMap((one) => (one.found === "look" ? [one] : []));
  const listed = async (which: C.StepsOf, who: Who = "ann") =>
    (await done(who, C.steps, { which, states: null, after: null, limit: 200 })).items.map((one) => one.step);
  /** Records that a member looked for something. */
  const look = async (step: string, given: Partial<ArgsOf<typeof C.recordStepLook>> = {}, who: Who = "ann") =>
    (await done(who, C.recordStepLook, { ...looking(step), ...given })).look as C.StepLook;

  /** A look as the assistant's package gives it to the log, in a run, and its id there. */
  let looked = 0;
  function runLook(run: string, given: Partial<LookGiven>): LookId {
    looked += 1;
    const by = { by: actor("ai-1"), class: "assistant", run: id(run) } as const;
    const taken = carryLook(w.looks, ABOVE, `run-look-${looked}`, by, {
      at: at(clock.now()),
      level: "documents",
      authority: { kind: "run", act: id(run) },
      subject: { kind: "address", address: "https://city.example.org/lease" },
      state: "looked_absent",
      governed: false,
      condition: null,
      bound: null,
      result: null,
      change: null,
      detail: null,
      ...given,
    });
    const logged = value(taken);
    return logged.logged === "row" ? logged.look : assert.fail("counted");
  }

  /** What steps puts before a member now. */
  async function items(who: CallerName = "ann", limit = 100): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), limit, new Promise(() => {})));
    const read = producers.find((one) => one.producer.owner === C.STEPS_PACKAGE.name);
    if (read?.answered !== true) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read.items;
  }
  const itemsAfter = async (who: CallerName, after: string | null, limit: number) =>
    value(await readItemsAfter(itemReader(w.catalog), await as(who), "steps", after, limit, new Promise(() => {})));
  /** The codes of what steps puts before a member, by the id of each kind. */
  const told = async (who: CallerName = "ann") => (await items(who)).map((one) => one.summary.code);

  const cleared = async (target: Parameters<typeof purge>[2] | WholeStore): Promise<void> => {
    value(await purge(w.store as Store, "oakland-team" as never, target));
  };
  /** Rows steps holds of a step, by the table. */
  const held = (step: string): Readonly<Record<string, number>> => {
    const { sql } = state.storage;
    const tables = sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_steps%'")
      .toArray();
    const counts = tables.flatMap(({ name }): [string, number][] => {
      const columns = sql.exec(`SELECT name FROM pragma_table_info('${name}')`).toArray();
      if (!columns.some((one) => one.name === "step")) return [];
      const [row] = sql.exec(`SELECT count(*) AS n FROM "${name}" WHERE step = ?`, step).toArray();
      return [[String(name).replace(/^.*slice_steps_+/, ""), Number(row?.n)]];
    });
    return Object.fromEntries(counts.filter(([, n]) => n > 0));
  };
  /** Whether a text stands in any table steps keeps. */
  const keeps = (text: string): readonly string[] => {
    const { sql } = state.storage;
    const tables = sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_steps%'")
      .toArray();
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
    atDoor,
    settle,
    pass,
    arrived,
    read,
    fetched,
    limit,
    open,
    toTeam,
    plan,
    begin: start,
    shown,
    history,
    finds,
    looked: looks,
    listed,
    look,
    runLook,
    items,
    itemsAfter,
    told,
    cleared,
    held,
    keeps,
    fire: () => fire(w.scheduler),
  };
}

// ---- arguments ----

const NOTHING = { question: null, project: null } as const;
const FACT = { classification: "fact", criticality: "supporting" } as const;
const stated = (bytes: Uint8Array): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "minutes.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: null },
  evidence: "document",
  letter: "B",
  weighing: FACT,
  purpose: NOTHING,
  limitedTo: null,
});

export const planning = (work: string): Planning => ({
  work,
  place: { on: "team" },
  project: null,
  day: null,
  apart: [],
  start: false,
});
export const looking = (step: string): ArgsOf<typeof C.recordStepLook> => ({
  step,
  at: null,
  level: "documents",
  subject: { kind: "described", words: "the signed lease" },
  state: "looked_absent",
  result: null,
  note: null,
});
export const PAGE = { after: null, limit: 200 } as const;
export const CONFIDENTIAL = { ground: "confidential" } as const;
export const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
