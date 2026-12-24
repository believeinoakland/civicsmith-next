// What the cases share: ops called by a caller named, as another package would; time let pass, with what falls due run on
// the way; documents, questions, laws and events of the team's own; cases it published; and determinations over them.
import assert from "node:assert/strict";
import type { ContentAddress, Extent } from "@civicsmith/found-passages";
import { beginUpload, CAPTURE_PACKAGE, type FileStated, finishUpload, putUploadPart } from "@civicsmith/intake-capture";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import { type Answer, type CallContext, call, type Nature, type Op, serve } from "@civicsmith/kernel-ops";
import { restrictBundles } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import { transact } from "@civicsmith/kernel-store";
import { contentNamed, markCitable } from "@civicsmith/slice-content";
import {
  citeLeg,
  concludeQuestion,
  moveVersion,
  openQuestion,
  readQuestion,
  readVersion,
  writeVersion,
} from "@civicsmith/slice-inquiry";
import { createEntity, resolve } from "@civicsmith/substrate-entities";
import { recordFact } from "@civicsmith/substrate-money";
import { declareNorm, holdPortion } from "@civicsmith/substrate-norms";
import { addParticipant, holdEvent, recordDatedFacts } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type Finding, publish } from "./editions.ts";
import { really } from "./time.ts";
import { type CallerName, id, type Options, TIPS, value, world as wire } from "./world.ts";

export * from "./time.ts";
export { ABOVE, actor, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

export const ZONE = "America/New_York";
const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export type World = Awaited<ReturnType<typeof world>>;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };
type Who = CallerName | CallContext;

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await wire(state, env, options);
  /** What tells each document of a case from the others. */
  let facts = 0;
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

  /** A text a member brought in, scanned and read. */
  async function read(text: string, given: Partial<FileStated> = {}, who: CallerName = "ann"): Promise<Id<string>> {
    // The platform ends one storage operation at 30 seconds, and a case that never waits is one.
    await really(0);
    const body = bytesOf(text);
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

  /** A money fact read from a document: what one party paid another. */
  const paid = async (document: string, figure: string, payer: string, payee: string, more: object = {}) =>
    (
      await done("ann", recordFact, {
        figure,
        kind: "payment",
        phase: "actual",
        stage: "paid",
        adjusts: null,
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
  /** An act of an office's: an event on a day, or in a year, as a document of its own states it. */
  async function event(
    office: string,
    on: string,
    given: { readonly by?: string; readonly kind?: string; readonly limitedTo?: readonly Id<string>[] } = {},
  ) {
    const document = await read(text(`The office did it on ${on}, as this says (${(facts += 1)}).`));
    const asked = await open("When was it done?");
    if (given.limitedTo !== undefined) await limit(document, given.limitedTo);
    await cite(asked, { document, place: null }, { limited: given.limitedTo !== undefined });
    const [fact] = await done("ann", recordDatedFacts, {
      document,
      requestedBy: asked,
      facts: [
        {
          passage: { document, extent: PARA(0) },
          kind: "meeting",
          value: on.length === 10 ? on : { value: on, precision: "edtf", zone: ZONE },
          method: "as printed",
          grade: "B",
        },
      ],
    });
    const made = await done("ann", holdEvent, {
      kind: given.kind ?? "discretion",
      status: "scheduled",
      attestation: { datedFact: fact?.id, passage: null },
      where: null,
      concerns: [office],
      within: null,
    } as never);
    if (given.by !== undefined)
      await done("ann", addParticipant, {
        event: made.id,
        entity: given.by,
        role: "decider",
        attestation: made.attestations[0]?.id,
        vote: null,
      } as never);
    return { event: String(made.id), document } as const;
  }
  /** A law in force from the day given to another, which binds the office where that office issued it. `text` is whether
   *  its own text is held, and two of one citation are versions of one law. */
  async function law(
    issuer: string | null,
    given: {
      readonly from?: string;
      readonly to?: string;
      readonly paths?: readonly string[];
      readonly text?: boolean;
      readonly citation?: string;
    } = {},
  ) {
    const { from = "2020-01-01", to = "2030-12-31", paths = [], text: isHeld = true } = given;
    const document = await read(text(`Each letter is answered in ten days (${(facts += 1)}).`));
    const { id: norm } = await done("ann", declareNorm, {
      citation: given.citation ?? `P.E.B.L. § ${facts}`,
      kind: "ordinance",
      issuer: issuer === null ? { name: "Port Ellery Selectboard" } : { entity: issuer },
      held: isHeld
        ? { state: "text", text: [{ document, extent: PARA(0) }] }
        : { state: "cited", citedBy: { document, extent: PARA(0) } },
      copy: { declared: "official", saysOfItself: [], currentThrough: null },
      period: {
        start: { stated: true, date: day(from), cites: { document, extent: PARA(0) } },
        end: { stated: true, date: day(to), cites: { document, extent: PARA(0) } },
      },
      basis: null,
      supersedes: null,
      reason: "The selectboard governs the town under it.",
      inquiry: null,
      restrictedTo: null,
      detail: null,
    } as never);
    for (const path of paths)
      await done("ann", holdPortion, { norm, path, passage: { document, extent: PARA(0) }, requires: [] });
    return { norm: String(norm), requires: (await passage(document)).passage } as const;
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
    const stated = { version: "first", falsifier: { none: true }, drafted: null } as const;
    await done(who, concludeQuestion, { question, seen, ...stated });
    await settle();
  }
  /** Has a project conclude on a version of a question it draws on, and answers that conclusion as an op is given it. */
  async function concludes(project: Id<string>, question: string, name: string, claim: string, by: CallerName) {
    const { digest } = await done("ann", readVersion, { question, version: name });
    await w.draw(project, question, true, { version: name, digest, claim, by });
    await settle();
    return { conclusion: { question, project } } as const;
  }

  /** A finding of the team's as a case of its own states it, resting on a document. */
  async function claimed(key: string): Promise<Finding> {
    const body = text(`The Board approved the lease. The minutes say it of ${key} (${(facts += 1)}).`);
    const document = await read(body);
    const claim = `It was so of ${key}`;
    const { question } = await claims(`What is so of ${key}?`, claim, { on: document });
    const ctx = await as("ann");
    const { address } = (await passage(document)).passage;
    const [piece] = contentNamed(w.contents, ctx, [{ document, address: address as ContentAddress }]);
    assert.ok(piece != null);
    const place = piece.place as Extent;
    const paper = { document, body, address, place, chain: piece.chain, quoted: piece.text.words ?? "the whole" };
    return { key, question, claim, papers: [paper] };
  }

  // ---- the office, the law and the act a case starts from ----

  /** An office, a law that binds it, an act of its on a day, and a finding of the team's, published. */
  async function scene(day = "2026-03-03") {
    const office = await entity("office", "the harbor office");
    const clerk = await entity("person", "Rosa Vale");
    const { norm, requires } = await law(office);
    const { event: of, document } = await event(office, day, { by: clerk });
    const shown = (await passage(document)).passage;
    const finding = await claimed("lease");
    const at = await publish(w as never, { project: TIPS, findings: [finding] });
    const stated: ArgsOf<typeof C.determine> = {
      project: TIPS,
      act: { event: of, office, shownBy: [shown] },
      findings: [{ from: "published", case: at.case, edition: at.edition, finding: finding.question }],
      norms: [breached(norm, requires, shown)],
      cause: null,
      comparison: null,
    };
    return { office, clerk, norm, requires, event: of, shown, finding, at, stated } as const;
  }
  type Determining = ArgsOf<typeof C.determine>;
  const determines = async (stated: Determining, who: Who = "bo") =>
    (await done(who, C.determine, stated)).determination;
  const shownOf = async (determination: string, who: Who = "bo") =>
    (await done(who, C.readDetermination, { determination })).determination;
  /** What happened to determinations, as the feed says it. */
  const fed = () =>
    C.determinationsChangedAfter(w.determinations, null, 500).changes.map((one) => [one.determination, one.did]);

  /** What determinations puts before a member now. */
  async function items(who: CallerName = "ann", limit = 100): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), limit, new Promise(() => {})));
    const read = producers.find((one) => one.producer.owner === C.DETERMINATIONS_PACKAGE.name);
    if (read?.answered !== true) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read.items;
  }
  const told = async (who: CallerName = "ann") =>
    (await items(who)).map((one) => [one.subject.id, one.summary.code, one.addressed]);

  /** The tables of determinations' that a text stands in. */
  const keeps = (text: string): readonly string[] => {
    const { sql } = state.storage;
    const tables = sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_determinations%'")
      .toArray();
    return tables.flatMap(({ name }) =>
      sql
        .exec(`SELECT * FROM "${name}"`)
        .toArray()
        .some((row) => JSON.stringify(row).includes(text))
        ? [String(name).replace(/^.*slice_determinations_+/, "")]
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
    paid,
    event,
    law,
    open,
    cite,
    version,
    move,
    claims,
    settled,
    concludes,
    claimed,
    scene,
    determines,
    shownOf,
    fed,
    items,
    told,
    keeps,
  };
}

// ---- arguments ----

const day = (value: string) => ({ value, precision: "day", zone: ZONE }) as const;

export type Citing = ArgsOf<typeof citeLeg>;
type Piece = { readonly document: string; readonly address: string };
export const by = (words: string): C.Wording => ({ words, drafted: null });
/** A norm found not kept, on one row that diverges. */
export const breached = (norm: string, requires: Piece, did: Piece): C.NormAsked => ({
  norm,
  portion: null,
  outcome: "noncompliant",
  rows: [{ requires, did: { piece: did }, reading: "diverges", note: null }],
  questions: [],
});
export const kept = (norm: string, requires: Piece, did: Piece): C.NormAsked => ({
  norm,
  portion: null,
  outcome: "compliant",
  rows: [{ requires, did: { piece: did }, reading: "aligns", note: null }],
  questions: [],
});
export const LISTING = {
  project: null,
  event: null,
  office: null,
  norm: null,
  finding: null,
  outcome: null,
  superseded: false,
  after: null,
  limit: 50,
} as const;
/** A paragraph of a plain text, the first 0, as a place. */
export const PARA = (para: number): JsonValue => ({ kind: "doc-para", ref: `¶${para + 1}`, para });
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
