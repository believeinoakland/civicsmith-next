// What the cases share: ops called by a caller named, as another package would; documents brought in; claims of the
// team's own made and accepted; candidates over them; and time let pass, with what falls due run on the way.
import assert from "node:assert/strict";
import { CAPTURE_PACKAGE } from "@civicsmith/intake-capture";
import { beginUpload, type FileStated, finishUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { itemReader, type ReadItem, readItems, readItemsAfter } from "@civicsmith/kernel-notice";
import { type Answer, type CallContext, call, type Nature, type Op, serve } from "@civicsmith/kernel-ops";
import { restrictBundles } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import { purge, type Store, transact, type WholeStore } from "@civicsmith/kernel-store";
import { citeLeg, concludeQuestion, moveVersion, readVersion, writeVersion } from "@civicsmith/slice-citing";
import { markCitable } from "@civicsmith/slice-content";
import * as L from "@civicsmith/slice-contradiction";
import { openQuestion } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { createEntity, resolve } from "@civicsmith/substrate-entities";
import { recordFact } from "@civicsmith/substrate-money";
import { declareNorm, holdPortion } from "@civicsmith/substrate-norms";
import { recordDatedFacts } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CallerName, id, type Options, value, world as wire } from "./world.ts";

export * from "@civicsmith/clock";
export { ABOVE, actor, at, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

export const ZONE = "America/New_York";
const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export type World = Awaited<ReturnType<typeof world>>;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Refusal = {
  readonly ok: false;
  readonly code: string;
  readonly items?: readonly string[];
  readonly facts?: readonly { readonly name: string; readonly value?: unknown; readonly code?: string }[];
};
/** How a refusal names a side. */
export const sideTold = (side: string) => ({ name: "side", code: side, owner: L.CONTRADICTION_PACKAGE.name });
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

  /** A file a member brought in, scanned and read. */
  async function read(
    file: string | Uint8Array,
    given: Partial<FileStated> = {},
    who: CallerName = "ann",
  ): Promise<Id<string>> {
    const body = typeof file === "string" ? bytesOf(file) : file;
    const { upload } = await done(who, beginUpload, { ...stated(body), ...given });
    await done(who, putUploadPart, { upload, index: 0, bytes: body });
    const { document } = await done(who, finishUpload, { upload });
    await settle();
    return document;
  }
  /** A passage of a document, marked so that it can be cited. */
  const passage = async (document: string, para: number | null = null, who: CallerName = "ann") => {
    const place = para === null ? null : PARA(para);
    const { address } = await done(who, markCitable, { document, place, quote: null });
    return { passage: { document, address: String(address) } } as const;
  };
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

  const entity = async (kind: string, label: string): Promise<string> =>
    (await done("ann", createEntity, { kind, label, aliases: [] })).entity;
  /** Has a document read as naming an entity by its own identifier in the source, which is established. */
  const names = (document: string, name: string, key: string, para = 0) =>
    done("ann", resolve, {
      document,
      references: [{ passage: { document, extent: PARA(para) }, text: name, key, name }],
    } as never);

  /** Has a document state a date of itself, drawn for a question that cites it. */
  const dated = (document: string, question: string, value: JsonValue, kind = "issued") =>
    done("ann", recordDatedFacts, {
      document,
      requestedBy: question,
      facts: [{ passage: { document, extent: PARA(0) }, kind, value, method: "as printed", grade: "B" }],
    });
  /** A money fact read from a document: what one party paid another. */
  const paid = async (document: string, figure: string, payer: string, payee: string, more: object = {}) =>
    (
      await done("ann", recordFact, {
        figure,
        kind: "payment",
        phase: "actual",
        stage: "paid",
        adjusts: null,
        standing: null,
        basis: "cash",
        period: { period: { value: "2026-03-01", precision: "day", zone: ZONE }, fiscal: null },
        debtPart: null,
        payer: { stated: true, entity: payer },
        payee: { stated: true, entity: payee },
        balanceClass: null,
        buys: null,
        concerns: [],
        source: { passage: { document, extent: PARA(0) } },
        method: "typed",
        inquiry: null,
        ...more,
      })
    ).fact;
  /** A law whose text stands at a place of a document, its first paragraph where none is given, with one portion of it
   *  held, answered as a side. */
  async function law(document: string, path = "1", extent: JsonValue = PARA(0)) {
    const { id: norm } = await done("ann", declareNorm, {
      citation: "P.E.B.L. § 12",
      kind: "ordinance",
      issuer: { name: "Port Ellery Selectboard" },
      held: { state: "text", text: [{ document, extent }] },
      copy: { declared: "official", saysOfItself: [], currentThrough: null },
      period: { start: { stated: false }, end: { stated: false } },
      basis: null,
      supersedes: null,
      reason: "The selectboard governs the town under it.",
      inquiry: null,
      restrictedTo: null,
      detail: null,
    } as never);
    await done("ann", holdPortion, { norm, path, passage: { document, extent }, requires: [] });
    return { rule: { norm: String(norm), portion: path } } as const;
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
  /** Cites something to a question, and answers the leg. */
  const cite = async (question: string, rests: Citing["rests"], given: Partial<Citing> = {}, who: CallerName = "ann") =>
    (
      await done(who, citeLeg, {
        question,
        rests,
        role: "supports",
        stated: { capture: null, connection: null },
        hunch: false,
        note: null,
        drafted: null,
        limited: false,
        ...given,
      })
    ).leg.leg;
  /** Writes a version of the question's own legs that states a claim, by the caller, and answers its digest. */
  async function version(question: string, name: string, claim: string | null, who: CallerName = "ann") {
    const { basis, seen } = await done(who, readQuestion, { question });
    await done(who, writeVersion, {
      question,
      seen,
      derivedFrom: null,
      name,
      description: "the account as it stands",
      claim,
      legs: basis.legs.map((one) => one.leg),
      grounds: [],
      regroupedWhy: null,
      drafted: null,
    });
    return (await done(who, readVersion, { question, version: name })).digest;
  }
  const move = (question: string, name: string, to: "accepted" | "rejected" | "considering", who: CallerName = "ann") =>
    done(who, moveVersion, { question, version: name, to, reason: "It is how it stands." });

  /** A question the team holds a claim on: asked, resting on a document, its version accepted; answered with the side
   *  the claim is. */
  async function claims(
    words: string,
    claim: string,
    given: {
      readonly about?: readonly string[];
      readonly on?: string;
      readonly project?: Id<string>;
      readonly who?: CallerName;
    } = {},
  ) {
    const { about = [], who = "ann", project = null } = given;
    const question = await open(words, { about: about.map((one) => ({ entity: one })), project }, who);
    const document = given.on ?? (await read(`The ledger, for this: ${words}\n`, {}, who));
    await cite(question, { document, place: null }, {}, who);
    const digest = await version(question, "first", claim, who);
    await move(question, "first", "accepted", who);
    await settle();
    return { question, digest, claim, side: { claim: { question, version: "first" } } as const };
  }
  /** Has the team conclude a question of its own on the version it accepted first. */
  async function settled(question: string, who: CallerName = "ann"): Promise<void> {
    const { seen } = await done(who, readQuestion, { question });
    const stated = {
      version: "first",
      falsifier: { none: true },
      drafted: null,
      againstOffice: { against: false },
    } as const;
    await done(who, concludeQuestion, { question, seen, ...stated });
    await settle();
  }
  type Claimed = Awaited<ReturnType<typeof claims>>;
  /** Two claims of the team's that cannot both be so, about one office. */
  async function apart(
    given: Parameters<typeof claims>[2] = {},
  ): Promise<{ one: Claimed; other: Claimed; office: string }> {
    const office = await entity("office", "the harbor office");
    const one = await claims("What did the harbor office pay?", "The office paid 40,000 dollars.", { about: [office] });
    const other = await claims("What was the harbor office's cost?", "The office paid 90,000 dollars.", {
      about: [office],
      ...given,
    });
    return { one, other, office };
  }
  /** Has a project conclude on a version of a question it draws on, and answers that conclusion as an op is given it. */
  async function concludes(project: Id<string>, question: string, name: string, claim: string, by: CallerName) {
    const { digest } = await done("ann", readVersion, { question, version: name });
    await w.draw(project, question, true, { version: name, digest, claim, by });
    await settle();
    return { conclusion: { question, project } } as const;
  }

  /** Has a member say that two things conflict, and answers the candidate. */
  const flag = async (a: L.SideAsked, b: L.SideAsked, who: Who = "ann") =>
    (await done(who, C.flagCandidate, { a, b, reason: "They cannot both be so." })).candidate;
  const shown = (candidate: string, who: Who = "ann") => done(who, L.readCandidate, { candidate });
  const listed = async (given: Partial<ArgsOf<typeof L.candidates>> = {}, who: Who = "ann") =>
    (await done(who, L.candidates, { ...LISTING, ...given })) as {
      readonly items: readonly L.CandidateShown[];
      readonly next: string | null;
      readonly noConflict: { readonly precision: number; readonly unrelated: number };
      readonly none: L.NoneShown | null;
    };
  const ids = async (given: Partial<ArgsOf<typeof L.candidates>> = {}, who: Who = "ann") =>
    (await listed(given, who)).items.map((one) => one.candidate);
  const history = async (candidate: string, who: Who = "ann") =>
    (await done(who, L.candidateHistory, { candidate, after: null, limit: 50 })).items as readonly L.CandidateAct[];
  /** The marks beside a side, as a caller reads them. */
  const marks = async (side: L.SideAsked, who: Who = "ann") =>
    ((await done(who, L.marksOn, { sides: [side] }))[0]?.marks ?? []) as readonly L.SideMark[];
  const taking = (candidate: string) => ({ ...TAKING, candidate });
  /** Takes a candidate up as a question, and answers it. */
  const takeUp = async (candidate: string, given: Partial<ArgsOf<typeof C.takeUpCandidate>> = {}, who: Who = "ann") =>
    (await done(who, C.takeUpCandidate, { ...TAKING, candidate, ...given })).question;
  /** Concludes a question of a candidate on a version of its own legs. */
  async function conclude(
    question: string,
    turnedOut: C.TurnedOut,
    who: CallerName = "ann",
    name = "as found",
    claim = "What the two said, and why.",
  ): Promise<ArgsOf<typeof C.concludeCandidate>> {
    await version(question, name, claim, who);
    const { seen } = await done(who, readQuestion, { question });
    const againstOffice = { against: false } as const;
    return { question, seen, version: name, falsifier: { none: true }, drafted: null, againstOffice, turnedOut };
  }

  /** What contradiction puts before a member now. */
  async function items(who: CallerName = "ann", limit = 100): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), limit, new Promise(() => {})));
    const read = producers.find((one) => one.producer.owner === C.CONTRADICTION_ACTS_PACKAGE.name);
    if (read?.answered !== true) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read.items;
  }
  /** A page of what contradiction puts before a member, on from a position. */
  async function itemsAfter(who: CallerName, after: string | null, limit: number) {
    const reader = itemReader(w.catalog);
    const read = value(
      await readItemsAfter(reader, await as(who), "contradiction_acts", after, limit, new Promise(() => {})),
    );
    if (!read.answered) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read;
  }
  /** Each item put before a member: its kind and what it says. */
  const told = async (who: CallerName = "ann") => (await items(who)).map((one) => [one.kind.name, one.summary.code]);

  const cleared = async (target: Parameters<typeof purge>[2] | WholeStore): Promise<void> => {
    value(await purge(w.store as Store, "oakland-team" as never, target));
    await settle();
  };
  /** The tables of contradiction's that a text stands in. */
  const keeps = (text: string): readonly string[] => {
    const { sql } = state.storage;
    const tables = sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_contradiction_acts%'")
      .toArray();
    return tables.flatMap(({ name }) =>
      sql
        .exec(`SELECT * FROM "${name}"`)
        .toArray()
        .some((row) => JSON.stringify(row).includes(text))
        ? [String(name).replace(/^.*slice_contradiction_acts_+/, "")]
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
    read,
    passage,
    limit,
    entity,
    names,
    dated,
    paid,
    law,
    open,
    cite,
    version,
    move,
    claims,
    settled,
    apart,
    concludes,
    flag,
    shown,
    listed,
    ids,
    history,
    marks,
    takeUp,
    taking,
    conclude,
    items,
    itemsAfter,
    told,
    cleared,
    keeps,
  };
}

// ---- arguments ----

export const PAGE = { after: null, limit: 50 } as const;
export const LISTING = { about: null, weights: null, states: null, order: "newest", after: null, limit: 50 } as const;
export const TAKING = {
  around: "a",
  words: "Which of the two figures holds?",
  drafted: null,
  project: null,
  about: [],
  acknowledged: [],
  limited: false,
} as const;
export type Citing = ArgsOf<typeof citeLeg>;
export const DIFFERS: ArgsOf<typeof C.sayHowTheyDiffer> = {
  candidate: "",
  respects: [{ respect: "time_or_occasion", accepted: null, shownBy: [] }],
  words: "They speak of two years.",
  said: { a: "of 2024", b: "of 2025" },
};
/** A paragraph of a plain text, the first 0, as a place. */
export const PARA = (para: number) => ({ kind: "doc-para" as const, ref: `¶${para + 1}`, para });
export const text = (...paragraphs: readonly string[]): string => `${paragraphs.join("\n\n")}\n`;
const stated = (bytes: Uint8Array): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "minutes.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: null },
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
  purpose: { question: null, project: null },
  limitedTo: null,
});
export const CONFIDENTIAL = { ground: "confidential" } as const;
export const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
/** A side as it was shown, asked for again. */
export const asked = ({ side }: Pick<L.SideShown, "side">): L.SideAsked => side as unknown as L.SideAsked;
