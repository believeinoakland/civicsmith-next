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
import { purge, type Store, type Transaction, transact, type WholeStore } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { LegTarget } from "@civicsmith/slice-basis";
import {
  armCiting,
  citeLeg,
  concludeFor,
  concludeQuestion,
  type LegOpened,
  moveVersion,
  openFor,
  readVersion,
  readyLegs,
  writeVersion,
} from "@civicsmith/slice-citing";
import { markCitable } from "@civicsmith/slice-content";
import { openQuestion, type QuestionId } from "@civicsmith/slice-inquiry";
import { basesHeld, readQuestion } from "@civicsmith/slice-question-reading";
import { createEntity, resolve } from "@civicsmith/substrate-entities";
import { recordFact } from "@civicsmith/substrate-money";
import { declareNorm, holdPortion } from "@civicsmith/substrate-norms";
import { recordDatedFacts } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { ABOVE, bytesOf, type CallerName, DUES, id, type Options, TIPS, value, world as wire } from "./world.ts";

export * from "@civicsmith/clock";
export { ABOVE, actor, at, bytesOf, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

export const ZONE = "America/New_York";
export type World = Awaited<ReturnType<typeof world>>;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };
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
  /** The document each amount was read from. */
  const readFrom = new Map<string, string>();
  /** A money fact read from a document: what one party paid another. */
  const paid = async (document: string, figure: string, payer: string, payee: string, more: object = {}) => {
    const { fact } = await done("ann", recordFact, {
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
    });
    readFrom.set(fact, document);
    return fact;
  };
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
  async function version(
    question: string,
    name: string,
    claim: string | null,
    who: CallerName = "ann",
    limited = false,
  ) {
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
      limited,
    });
    return (await done(who, readVersion, { question, version: name })).digest;
  }
  const move = (
    question: string,
    name: string,
    to: "accepted" | "rejected" | "considering",
    who: CallerName = "ann",
    limited = false,
  ) => done(who, moveVersion, { question, version: name, to, reason: "It is how it stands.", limited });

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
      /** Whether what it rests on is limited to projects. */
      readonly limited?: boolean;
    } = {},
  ) {
    const { about = [], limited = false, who = "ann", project = null } = given;
    const question = await open(words, { about: about.map((one) => ({ entity: one })), project }, who);
    const document = given.on ?? (await read(`The ledger, for this: ${words}\n`, {}, who));
    await cite(question, { document, place: null }, { limited }, who);
    const digest = await version(question, "first", claim, who, limited);
    await move(question, "first", "accepted", who, limited);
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

  /** Runs work in one transaction of the package above, as `slice/contradiction-acts` calls the hold. */
  async function together<T extends Outcome<unknown, string, object>>(
    who: Who,
    work: (tx: Transaction, ctx: CallContext) => T,
  ): Promise<T> {
    const ctx = typeof who === "string" ? await as(who) : who;
    const by = { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: ctx.caller };
    return transact(w.aboveStore, by, (tx) => work(tx, ctx)) as T;
  }
  type Raising = Parameters<typeof C.raiseCandidate>[3];
  /** Raises a candidate over two sides: a member's own word, unless a judgment is given. */
  const raise = (a: C.SideAsked, b: C.SideAsked, given: Partial<Raising> = {}, who: Who = "ann") =>
    together(who, (tx, ctx) =>
      C.raiseCandidate(w.acting, tx, ctx, {
        a,
        b,
        joined: null,
        judged: null,
        reason: "They cannot both be so.",
        ...given,
      }),
    );
  /** Has a member say that two things conflict, and answers the candidate. */
  const flag = async (a: C.SideAsked, b: C.SideAsked, who: Who = "ann") =>
    value(await raise(a, b, {}, who)).candidate ?? assert.fail("not told");
  let judgments = 0;
  /** Has the two judged to stand as a label says, by the assistant unless another is named, and answers the candidate. */
  const judged = async (
    a: C.SideAsked,
    b: C.SideAsked,
    label: C.JudgmentLabel,
    given: Partial<Pick<Raising, "joined" | "reason">> = {},
    who: Who = "run",
  ) => {
    judgments += 1;
    const ctx = typeof who === "string" ? await as(who) : who;
    const [pair] = value(C.pairsStanding(w.acting, ctx, null))([{ a, b, through: null }]);
    if (pair == null) assert.fail("no pair");
    const [one, other] = await C.sidesShown(w.acting, ctx, [pair.a, pair.b]);
    const quoted = { a: String(one?.words), b: String(other?.words) };
    const proposal = `proposal-${String(judgments).padStart(32, "0")}` as WorkProposalId;
    const reason = "The two cannot both be so.";
    return (
      value(await raise(a, b, { reason, ...given, judged: { label, quoted, proposal } }, who)).candidate ??
      assert.fail("not told")
    );
  };
  /** Keeps what a member did on a candidate, by the hold. */
  const act = (candidate: string, kept: C.ActToKeep, who: Who = "ann") =>
    together(who, (tx, ctx) => C.keepAct(w.acting, tx, ctx, candidate as C.CandidateId, kept));
  let recommendations = 0;
  /** Holds a respect recommended for a candidate, and answers its proposal. */
  const recommend = async (candidate: string, respect: C.Respect, reason: string, who: Who = "ann") => {
    recommendations += 1;
    const proposal = `proposal-${String(recommendations).padStart(32, "f")}` as WorkProposalId;
    const held = { proposal, request: null, candidate: candidate as C.CandidateId, respects: [{ respect, reason }] };
    return value(await together(who, (tx, ctx) => C.holdRecommendation(w.acting, tx, ctx, held))).proposal;
  };
  const shown = (candidate: string, who: Who = "ann") => done(who, C.readCandidate, { candidate });
  const listed = async (given: Partial<ArgsOf<typeof C.candidates>> = {}, who: Who = "ann") =>
    (await done(who, C.candidates, { ...LISTING, ...given })) as {
      readonly items: readonly C.CandidateShown[];
      readonly next: string | null;
      readonly noConflict: { readonly precision: number; readonly unrelated: number };
      readonly none: C.NoneShown | null;
    };
  const ids = async (given: Partial<ArgsOf<typeof C.candidates>> = {}, who: Who = "ann") =>
    (await listed(given, who)).items.map((one) => one.candidate);
  const history = async (candidate: string, who: Who = "ann") =>
    (await done(who, C.candidateHistory, { candidate, after: null, limit: 50 })).items as readonly C.CandidateAct[];
  /** The marks beside a side, as a caller reads them. */
  const marks = async (side: C.SideAsked, who: Who = "ann") =>
    ((await done(who, C.marksOn, { sides: [side] }))[0]?.marks ?? []) as readonly C.SideMark[];
  /** What a question's leg on a side rests on: of an amount, the passage it was read from, by which it is cited. */
  const targetOf = async (side: C.Side): Promise<LegTarget> => {
    if ("claim" in side) return { kind: "inquiry", inquiry: side.claim.question };
    if ("conclusion" in side) return { kind: "inquiry", inquiry: side.conclusion.question };
    if ("passage" in side) return { kind: "content", ...side.passage };
    if ("rule" in side) return { kind: "standard", norm: side.rule.norm, portion: side.rule.portion };
    const from = readFrom.get(side.amount) ?? assert.fail("no such amount");
    return { kind: "content", ...((await passage(from, 0)).passage as { document: never; address: never }) };
  };
  /** Takes a candidate up as a question, side `a` supporting its claim, and answers it. */
  async function takeUp(candidate: string, project: Id<string> | null = null, who: CallerName = "ann") {
    const ctx = await as(who);
    const one = C.candidateToActOn(w.acting, ctx, { candidate });
    if (one === null) return assert.fail("no candidate");
    const leg = async (side: C.Side, role: "supports" | "cuts_against"): Promise<LegOpened> => {
      return { target: await targetOf(side), role, note: null, drafted: null, limited: false };
    };
    const [forIt, against] = [await leg(one.a.side, "supports"), await leg(one.b.side, "cuts_against")];
    const legs = value(await readyLegs(w.opener, ctx, project, [forIt, against]));
    const taken = await together(ctx, (tx) => {
      const words = "Which of the two figures holds?";
      const more = { drafted: null, about: [], acknowledged: [], surfaced: null, concludesItself: true };
      const of = `${candidate} ${one.timesTakenUp + 1}`;
      const { question } = value(openFor(w.opener, tx, ctx, { words, project, of, legs, ...more }));
      const [live] = value(basesHeld(w.start.reading, ctx, question, null, 1)).items;
      const keyOf = (role: string) =>
        live?.legs.find((each) => each.role === role)?.leg ?? assert.fail("opened without its legs");
      const named = { a: keyOf("supports"), b: keyOf("cuts_against") };
      value(C.takenUpAs(w.acting, tx, ctx, one.candidate, { question, legs: named }));
      return { ok: true, value: question } as const;
    });
    await armCiting(w.start.citing);
    return taken.value;
  }
  type TurnedOut = Extract<C.ActToKeep, { readonly did: "resolved_by_question" }>["turnedOut"];
  /** Concludes a question of a candidate on a version of its own legs, with what the conflict turned out to be. */
  async function conclude(
    question: Id<string>,
    turnedOut: TurnedOut,
    who: CallerName = "ann",
    name = "as found",
  ): Promise<void> {
    await version(question, name, "What the two said, and why.", who);
    const { seen } = await done(who, readQuestion, { question });
    value(
      await together(who, (tx, ctx) => {
        const candidate = C.candidateToActOn(w.acting, ctx, { question })?.candidate ?? assert.fail("no candidate");
        const againstOffice = { against: false } as const;
        const asked = {
          question,
          seen,
          version: name,
          falsifier: { none: true },
          drafted: null,
          againstOffice,
        } as const;
        value(concludeFor(w.opener, tx, ctx, asked));
        const did = { did: "resolved_by_question", question: question as QuestionId, turnedOut } as const;
        return C.keepAct(w.acting, tx, ctx, candidate, did);
      }),
    );
    await armCiting(w.start.citing);
  }

  /** What contradiction puts before a member now. */
  async function items(who: CallerName = "ann", limit = 100): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), limit, new Promise(() => {})));
    const read = producers.find((one) => one.producer.owner === C.CONTRADICTION_PACKAGE.name);
    if (read?.answered !== true) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read.items;
  }
  /** A page of what contradiction puts before a member, on from a position. */
  async function itemsAfter(who: CallerName, after: string | null, limit: number) {
    const reader = itemReader(w.catalog);
    const read = value(
      await readItemsAfter(reader, await as(who), "contradiction", after, limit, new Promise(() => {})),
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
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_contradiction%'")
      .toArray();
    return tables.flatMap(({ name }) =>
      sql
        .exec(`SELECT * FROM "${name}"`)
        .toArray()
        .some((row) => JSON.stringify(row).includes(text))
        ? [String(name).replace(/^.*slice_contradiction_+/, "")]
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
    together,
    raise,
    flag,
    judged,
    act,
    recommend,
    shown,
    listed,
    ids,
    history,
    marks,
    takeUp,
    conclude,
    items,
    itemsAfter,
    told,
    cleared,
    keeps,
  };
}

// ---- two projects' conclusions ----

export const LAWFUL = "The lease was put to a vote.";
export const NOT_LAWFUL = "The lease was signed with no vote.";
/** Two projects that conclude otherwise on one question, and a member who sees both saying that they conflict. */
export async function concluded(w: World) {
  const question = await w.open("Was the lease lawful?");
  await w.cite(question, { document: await w.read("The lease, signed.\n"), place: null });
  for (const [name, claim] of [
    ["yes", LAWFUL],
    ["no", NOT_LAWFUL],
  ] as const) {
    await w.version(question, name, claim);
    await w.move(question, name, "accepted");
  }
  const tips = await w.concludes(TIPS, question, "yes", LAWFUL, "bo");
  const dues = await w.concludes(DUES, question, "no", NOT_LAWFUL, "cy");
  return { question, tips, dues, candidate: await w.flag(tips, dues) };
}
// ---- arguments ----

export const PAGE = { after: null, limit: 50 } as const;
export const LISTING = { about: null, weights: null, states: null, order: "newest", after: null, limit: 50 } as const;
export type Citing = ArgsOf<typeof citeLeg>;
export const DIFFERS: Extract<C.ActToKeep, { readonly did: "said_to_differ" }> = {
  did: "said_to_differ",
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
export const asked = ({ side }: Pick<C.SideShown, "side">): C.SideAsked => side as unknown as C.SideAsked;
