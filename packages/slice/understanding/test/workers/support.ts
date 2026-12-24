// What the cases share: ops called by a caller named, as another package would; documents brought in; questions asked and
// claimed; cases published of them; what is filed and signed on their dockets; and time let pass, with what falls due
// run on the way.
import assert from "node:assert/strict";
import type { Extent } from "@civicsmith/found-passages";
import {
  beginUpload,
  CAPTURE_PACKAGE,
  captureAddress,
  expungeDocument,
  type FileStated,
  finishUpload,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-capture";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { itemReader, type ReadItem, readItems, readItemsAfter } from "@civicsmith/kernel-notice";
import { type Answer, type CallContext, call, type Nature, type Op, serve } from "@civicsmith/kernel-ops";
import { restrictBundles } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import { purge, type Store, transact } from "@civicsmith/kernel-store";
import { attestText, cite, contentNamed, markCitable, type PieceNamed, readContent } from "@civicsmith/slice-content";
import * as D from "@civicsmith/slice-docket";
import {
  citeLeg,
  concludeQuestion,
  moveVersion,
  openQuestion,
  readQuestion,
  readVersion,
  writeVersion,
} from "@civicsmith/slice-inquiry";
import type { EditionRef } from "@civicsmith/slice-publication";
import { createEntity } from "@civicsmith/substrate-entities";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type About, type Finding, type Paper, publish } from "./editions.ts";
import type { Key } from "./keys.ts";
import { DAY, really } from "./time.ts";
import { bytesOf, type CallerName, id, type Options, TIPS, value, world as wire } from "./world.ts";

export * from "./time.ts";
export { ABOVE, actor, at, bytesOf, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

export type World = Awaited<ReturnType<typeof world>>;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };
type Who = CallerName | CallContext;

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await wire(state, env, options);
  const { clock, ops, above, as } = w;

  /** Lets the object commit what it has written. Each request is its own in production; run on without a timer between
   *  them, a case is one storage operation, which the platform ends at 30 seconds on a slow machine. */
  const turn = (): Promise<void> => really(0);

  /** Calls an op as another package would, by a caller: an authored op's answer is what it wrote. */
  async function ask<A, T extends JsonValue, K extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<{ readonly ok: true; readonly value: T } | Refusal> {
    await turn();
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
      await turn();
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
      await turn();
      const report = await fire(w.scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
    if (clock.now() < until) clock.advance(until - clock.now());
  }
  const today = (): string => new Date(clock.now()).toISOString().slice(0, 10);

  // ---- documents ----

  /** A file a member brought in, not yet scanned. */
  async function brought(
    body: Uint8Array,
    given: Partial<FileStated> = {},
    who: CallerName = "ann",
  ): Promise<Id<string>> {
    const { upload } = await done(who, beginUpload, { ...statedOf(body), ...given });
    for (let i = 0; i * UPLOAD_PART_BYTES < body.length; i += 1) {
      const bytes = body.slice(i * UPLOAD_PART_BYTES, (i + 1) * UPLOAD_PART_BYTES);
      await done(who, putUploadPart, { upload, index: i, bytes });
    }
    return (await done(who, finishUpload, { upload })).document;
  }
  /** A text a member brought in, scanned and read. */
  async function read(text: string, given: Partial<FileStated> = {}, who: CallerName = "ann"): Promise<Id<string>> {
    const document = await brought(bytesOf(text), given, who);
    await settle();
    return document;
  }
  /** A text a member fetched from an address; `saved` has a public archive take a copy of it. */
  async function fetched(path: string, text: string, saved = false, who: CallerName = "ann"): Promise<Id<string>> {
    const address = `https://city.example.org/${path}`;
    w.pages.set(address, { type: "text/plain", body: bytesOf(text) });
    const outcome = await done(who, captureAddress, {
      address,
      page: "as_served",
      weighing: FACT,
      purpose: NOTHING,
      archiveSave: saved ? "ask" : "declined",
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
  /** Has the scanner find something in a file, which takes it out of use at the next scan. */
  async function quarantine(body: string): Promise<void> {
    w.verdicts.set(sha256(bytesOf(body)), ["Eicar-Signature"]);
    await pass(8 * DAY);
    await settle();
  }

  /** A document whole, marked so that it can be named as a piece. */
  const passage = async (document: string, who: Who = "ann"): Promise<PieceNamed> =>
    ({
      document,
      address: (await done(who, markCitable, { document, place: null, quote: null })).address,
    }) as PieceNamed;

  /** Has a member read a document's text beside its original, and answers the document. */
  async function attest(document: string, who: Who = "ann"): Promise<string> {
    const { address } = await done(who, markCitable, { document, place: null, quote: null });
    const { text } = await done(who, readContent, { document, address });
    const shown = "digest" in text ? text.digest : "";
    await done(who, attestText, { document, address, shown, compared: "I read it beside the original." });
    return document;
  }

  /** Has a member remove a document for good. */
  const expunge = async (
    document: string,
    ground: "unlawful_to_hold" | "confidential" = "unlawful_to_hold",
    who: Who = "ann",
  ): Promise<void> => {
    await done(who, expungeDocument, { document, ground: { ground } as never, reason: "It may not be held." });
  };

  // ---- questions and cases ----

  const entity = async (kind: string, label: string): Promise<string> =>
    (await done("ann", createEntity, { kind, label, aliases: [] })).entity;
  /** A question the team holds a claim on, resting on a paragraph of a document, or on all of it, with what a case says
   *  of it as a finding. */
  async function claimed(
    key: string,
    claim: string,
    body: string,
    given: { readonly about?: readonly string[]; readonly document?: Id<string>; readonly para?: number | null } = {},
  ): Promise<Finding> {
    const document = given.document ?? (await read(body));
    await attest(document);
    // A question about the document its passage is of earns the letters its edition states.
    const about = [...(given.about ?? []).map((one) => ({ entity: one })), { document }];
    const opened = { project: null, about, requirement: null, acknowledged: [], drafted: null };
    const { question } = await done("ann", openQuestion, { question: `What is so of ${key}?`, ...opened });
    const place = given.para == null ? null : { kind: "doc-para", ref: `¶${given.para + 1}`, para: given.para };
    await done("ann", citeLeg, {
      question,
      rests: { document, place },
      role: "supports",
      stated: { capture: null, connection: null },
      hunch: false,
      note: null,
      drafted: null,
      limited: false,
    });
    const { basis, seen } = await done("ann", readQuestion, { question });
    await done("ann", writeVersion, {
      question,
      seen,
      derivedFrom: null,
      name: "first",
      description: "the account as it stands",
      claim,
      legs: basis.legs.map((one) => one.leg),
      grounds: [],
      regroupedWhy: null,
      drafted: null,
    });
    await done("ann", moveVersion, { question, version: "first", to: "accepted", reason: "It is how it stands." });
    return { key, question, claim, papers: [await paper(document, body, place)] };
  }
  /** A passage of a document as a case quotes it. */
  async function paper(document: Id<string>, body: string, place: JsonValue | null = null): Promise<Paper> {
    const ctx = await as("ann");
    const { address } = value(await cite(w.contents, ctx, document, place));
    const [piece] = contentNamed(w.contents, ctx, [{ document, address }]);
    assert.ok(piece != null);
    return {
      document,
      body,
      address,
      place: piece.place as Extent,
      chain: piece.chain,
      quoted: piece.text.words ?? "the whole of it",
    };
  }

  const keyOf = (member: string): Key => {
    const key = w.keys.get(member);
    assert.ok(key !== undefined);
    return key;
  };

  // ---- the docket ----

  /** Files a letter that contests an edition, by the word of who files it. */
  const contested = async (of: EditionRef, document: string, who: Who = "dee", contests = true): Promise<string> =>
    (
      await done(who, D.fileToDocket, {
        states: {
          kind: "response",
          case: of.case,
          edition: of.edition,
          reason: "It answers the case.",
          from: { who: "subject", name: OFFICE },
          received: "2026-12-22",
          origin: "a letter to the team",
          contests,
          namesPrivatePerson: false,
          homeDetails: "none",
          inPlaceOf: null,
          where: { on: "public" },
        } as never,
        rests: { document } as never,
      })
    ).filing;

  // ---- questions ----

  /** Asks a question, in a project or in none, and answers its id. */
  const open = async (question: string, given: Partial<ArgsOf<typeof openQuestion>> = {}, who: Who = "ann") =>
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
  const cited = async (
    question: string,
    rests: ArgsOf<typeof citeLeg>["rests"],
    given: Partial<ArgsOf<typeof citeLeg>> = {},
    who: Who = "ann",
  ) =>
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
  /** Writes a version of the question's own legs that states a claim, has it accepted, and answers its digest. */
  async function version(question: string, name: string, claim: string, who: Who = "ann") {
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
    await done(who, moveVersion, { question, version: name, to: "accepted", reason: "It is how it stands." });
    return (await done(who, readVersion, { question, version: name })).digest;
  }
  /** Has the team conclude a question of its own on a version. */
  async function concluded(question: string, name = "first", who: Who = "ann"): Promise<void> {
    const { seen } = await done(who, readQuestion, { question });
    const stated = { version: name, falsifier: { none: true }, drafted: null } as const;
    await done(who, concludeQuestion, { question, seen, ...stated });
    await settle();
  }

  // ---- understanding ----

  const hold = async (question: string, given: Partial<ArgsOf<typeof C.holdHypothesis>> = {}, who: Who = "ann") =>
    (
      await done(who, C.holdHypothesis, {
        question,
        project: null,
        kind: "other",
        statement: say("The money went to somebody."),
        joins: null,
        about: [],
        acknowledged: [],
        fromFinding: null,
        ...given,
      })
    ).hypothesis;
  const looked = async (question: string, who: Who = "ann") => done(who, C.reevaluationOf, { question });
  /** Why each cause that stands on a question does, as a caller reads it. */
  const causes = async (question: string, who: Who = "ann") =>
    (await looked(question, who)).causes.map(({ why }) => why);
  const close = (question: string, of: readonly string[], who: Who = "ann") =>
    done(who, C.recordReevaluation, { question, causes: of, note: say("I looked, and it holds.") });

  /** What understanding puts before a member now. */
  async function items(who: CallerName = "ann", limit = 100): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), limit, new Promise(() => {})));
    const read = producers.find((one) => one.producer.owner === C.UNDERSTANDING_PACKAGE.name);
    if (read?.answered !== true) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read.items;
  }
  /** Each item put before a member: its kind and what it says. */
  const told = async (who: CallerName = "ann") => (await items(who)).map((one) => [one.kind.name, one.summary.code]);
  async function itemsAfter(who: CallerName, after: string | null, limit: number) {
    const read = value(
      await readItemsAfter(itemReader(w.catalog), await as(who), "understanding", after, limit, new Promise(() => {})),
    );
    if (!read.answered) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read;
  }
  const cleared = async (target: Parameters<typeof purge>[2]): Promise<void> => {
    value(await purge(w.store as Store, "oakland-team" as never, target));
    await settle();
  };

  /** The tables of understanding's that a text stands in. */
  const keeps = (text: string): readonly string[] => {
    const { sql } = state.storage;
    const tables = sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_understanding%'")
      .toArray();
    assert.ok(tables.length > 10);
    return tables.flatMap(({ name }) =>
      sql
        .exec(`SELECT * FROM "${name}"`)
        .toArray()
        .some((row) => JSON.stringify(row).includes(text))
        ? [String(name).replace(/^.*slice_understanding_+/, "")]
        : [],
    );
  };

  const self = {
    ...w,
    ask,
    done,
    refused,
    atDoor,
    settle,
    pass,
    today,
    brought,
    read,
    fetched,
    limit,
    passage,
    attest,
    expunge,
    quarantine,
    entity,
    claimed,
    paper,
    keyOf,
    contested,
    open,
    cited,
    version,
    concluded,
    held: hold,
    looked,
    causes,
    close,
    cleared,
    items,
    itemsAfter,
    told,
    keeps,
  };
  return self;
}

/** A published case of bo's project, whose one finding is against an office and rests on minutes that name a person. */
export async function published(
  w: World,
  given: Partial<About> = {},
): Promise<EditionRef & { readonly finding: Finding }> {
  const finding = await w.claimed("lease", "The lease was approved without a vote", MINUTES);
  const about: About = {
    project: TIPS,
    findings: [{ ...finding, office: "The Port of Oakland" }],
    people: ["Dana Whitfield"],
    ...given,
  };
  const edition = await publish(w, about);
  await w.settle();
  return { ...edition, finding };
}
export const MINUTES = "The Board approved the lease of pier one.\n\nNo vote was held.\n";
export const OFFICE = "The Port of Oakland";

// ---- arguments ----

/** A text as an act is given it, drafted by no machine. */
export const say = (words: string): C.Wording => ({ words, drafted: null });
export const PAGE = { after: null, limit: 50 } as const;
const FACT = { classification: "fact", criticality: "supporting" } as const;
const NOTHING = { question: null, project: null } as const;
const statedOf = (bytes: Uint8Array): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "letter.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: { address: "https://port.example.org/letter" } },
  evidence: "document",
  letter: "B",
  weighing: FACT,
  purpose: NOTHING,
  limitedTo: null,
});
