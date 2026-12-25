// What the cases share: ops called by a caller named, as another package would; documents brought in, scanned and read;
// questions asked and legs cited on them; and time let pass, with what falls due run on the way.
import assert from "node:assert/strict";
import { CAPTURE_PACKAGE } from "@civicsmith/intake-capture";
import {
  beginUpload,
  captureAddress,
  type FileStated,
  finishUpload,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { type Id, type Instant, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import { type Answer, type CallContext, call, type Nature, type Op, serve } from "@civicsmith/kernel-ops";
import { auditPage, restrictBundles } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import { transact } from "@civicsmith/kernel-store";
import { adoptBiasSet, createBiasSet, moveBiasSet } from "@civicsmith/slice-bias";
import { attestText, markCitable, readContent } from "@civicsmith/slice-content";
import { createEntity, resolve } from "@civicsmith/substrate-entities";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { MINUTE, WEEK } from "./time.ts";
import { type CallerName, id, type OcrClient, type Options, value, world as wire } from "./world.ts";

export * from "./time.ts";
export { ABOVE, actor, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);

export type Seen = { readonly question: C.QuestionId; readonly seen: C.Seen };
export type World = Awaited<ReturnType<typeof world>>;
type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };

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
    const body = bytesOf(text);
    const { upload } = await done(who, beginUpload, stated(body, given));
    for (let index = 0; index * UPLOAD_PART_BYTES < body.length; index += 1)
      await done(who, putUploadPart, {
        upload,
        index,
        bytes: body.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES),
      });
    const { document } = await done(who, finishUpload, { upload });
    await settle();
    return document;
  }
  /** Has a member capture an address, which answers so, and answers the document. */
  async function fetched(who: CallerName, path: string, text: string): Promise<Id<string>> {
    const address = `https://city.example.org/${path}`;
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

  /** Has the scanner find something in a document's file, which holds it out of use. */
  async function hold(text: string): Promise<void> {
    w.verdicts.set(sha256(bytesOf(text)), ["Eicar-Signature"]);
    await pass(WEEK + MINUTE);
    await settle();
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

  /** A thing the registry holds, by its label and what else it is called. */
  const entity = async (kind: string, label: string, aliases: readonly string[] = [], who: CallerName = "ann") =>
    (await done(who, createEntity, { kind, label, aliases })).entity;

  /** Has a document read as naming something at a place, which correspondence alone resolves, at C. */
  const mention = (document: string, name: string, extent: JsonValue) =>
    done("ann", resolve, { document, references: [{ passage: { document, extent }, text: name, key: null, name }] });

  /** Has a member mark a place of a document and attest its text, which puts B in the place of an unmeasured reading. */
  async function attest(document: string, place: JsonValue | null = null, who: CallerName = "ann"): Promise<string> {
    const { address } = await done(who, markCitable, { document, place, quote: null });
    const { text } = await done(who, readContent, { document, address });
    const shown = "digest" in text ? text.digest : "";
    await done(who, attestText, { document, address, shown, compared: "I read it beside the original." });
    return document;
  }

  /** Has every passage held of a document stand on another reading than its current one, as a new engine leaves them. */
  function readOtherwise(document: string): void {
    const { sql } = state.storage;
    const named = (type: string, name: string) =>
      sql.exec("SELECT name, tbl_name FROM sqlite_master WHERE type = ? AND tbl_name LIKE ?", type, name).toArray();
    const [piece] = named("table", "%slice_content%_piece");
    const [stale] = named("table", "%slice_content%_stale").filter((one) => !String(one.name).includes("attestation"));
    for (const { name } of named("trigger", String(piece?.name))) sql.exec(`DROP TRIGGER "${name}"`);
    sql.exec(`UPDATE "${piece?.name}" SET chain = replace(chain, '"text"', '"html"') WHERE document = ?`, document);
    sql.exec(
      `INSERT INTO "${stale?.name}" SELECT document, address, ?, rowid FROM "${piece?.name}" WHERE document = ?`,
      at(clock.now()),
      document,
    );
  }

  /** A statement that has what an office says read with scrutiny, in force for the team or in a project's lens. */
  async function scrutiny(
    subject: string,
    project: string | null = null,
    adopted = true,
  ): Promise<{ readonly set: string; readonly statement: string }> {
    const statement = {
      id: null,
      kind: "scrutiny",
      effect: null,
      subject,
      text: "Read this office's words beside the record.",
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
    if (adopted) await adopt(set, project);
    return { set, statement: "s0001" };
  }
  async function adopt(set: string, project: string | null = null): Promise<void> {
    await done("ann", moveBiasSet, { set, revision: 1, to: "adopted", reason: "Agreed." } as never);
    await done("ann", adoptBiasSet, { set, revision: 1, project, reason: "It is how we work." } as never);
  }

  /** Has the assistant suggest an account whose legs rest on the documents given, and answers its proposal. */
  async function suggest(
    question: string,
    documents: readonly string[],
    given: Partial<C.VersionProposal> = {},
    who: CallerName = "run",
  ): Promise<string> {
    const legs = documents.map((document) => ({
      rests: inDocument(document),
      role: "supports" as const,
      note: null,
      limited: false,
    }));
    const proposal = {
      question,
      derivedFrom: null,
      name: "from the minutes",
      description: "Rests on the minutes alone.",
      claim: null,
      legs,
      ...given,
    };
    const { proposal: held } = await done(who, C.suggestVersion, { request: null, proposal });
    return held ?? assert.fail("not held");
  }
  const surface = async (question: string, instance: string, who: CallerName = "team", about: object[] = []) =>
    (
      await done(who, C.surfaceQuestion, {
        question,
        about: about as never,
        from: { instances: [instance], why: "Two copies differ." },
      })
    ).question;

  /** Asks a question as a member. */
  const open = async (question: string, given: Partial<Asked> = {}, who: CallerName = "ann"): Promise<Seen> => {
    const made = await done(who, C.openQuestion, { ...asking(question), ...given });
    return { question: made.question, seen: await seen(made.question, who) };
  };
  const shown = (question: string, who: CallerName | CallContext = "ann") => done(who, C.readQuestion, { question });
  const seen = async (question: string, who: CallerName = "ann"): Promise<C.Seen> => (await shown(question, who)).seen;
  /** Cites a place of a document, or whatever else is named, to a question. */
  const cite = async (question: string, rests: Rests, given: Partial<Citing> = {}, who: CallerName = "ann") =>
    (await done(who, C.citeLeg, { ...citing(question, rests), ...given })).leg;

  /** Writes a version of the question's own legs, or of those named. */
  async function version(question: string, name: string, given: Partial<Writing> = {}, who: CallerName = "ann") {
    const now = await shown(question, who);
    const legs = given.legs ?? now.basis.legs.map((one) => one.leg);
    return done(who, C.writeVersion, { ...writing(question, name, now.seen), ...given, legs });
  }
  /** Concludes a question on a version of its own legs, written for it. */
  async function conclude(question: string, claim: string, who: CallerName = "ann") {
    const name = `on ${claim.slice(0, 20).replace(/[^\w ]/g, "")}`.trim();
    await version(question, name, { claim }, who);
    const args = { question, seen: await seen(question, who), version: name, falsifier: NONE, drafted: null };
    return done(who, C.concludeQuestion, args);
  }

  /** Has the record's audit go over every question, and asserts that it finds nothing wrong with one. */
  async function audit(): Promise<void> {
    const found: unknown[] = [];
    const probe = async () => true;
    for (let after: number | null = 0; after !== null; ) {
      const page = await auditPage(w.recordKernel, await as("scheduler"), probe, [], after, 100);
      found.push(...page.findings.filter((one) => String(one.bundle).startsWith("INQ-")));
      after = page.next;
    }
    assert.deepEqual(found, []);
  }

  /** What inquiry puts before a member now. */
  async function items(who: CallerName = "ann", limit = 100): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), limit, new Promise(() => {})));
    const read = producers.find((one) => one.producer.owner === C.INQUIRY_PACKAGE.name);
    if (read?.answered !== true) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read.items;
  }

  return {
    ...w,
    items,
    audit,
    ask,
    done,
    refused,
    atDoor,
    settle,
    pass,
    read,
    fetched,
    limit,
    entity,
    attest,
    hold,
    readOtherwise,
    mention,
    scrutiny,
    adopt,
    suggest,
    surface,
    open,
    shown,
    seen,
    cite,
    version,
    conclude,
    fire: () => fire(w.scheduler),
  };
}

// ---- a scan ----

/** A PDF of one page that is a picture alone. */
export function scan(): string {
  const image = "0".repeat(2400);
  const paints = "q 600 0 0 800 0 0 cm /Im Do Q";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Contents 4 0 R /Resources << /XObject << /Im 5 0 R >> >> >>",
    `<< /Length ${paints.length} >>\nstream\n${paints}\nendstream`,
    `<< /Type /XObject /Subtype /Image /Width 60 /Height 40 /ColorSpace /DeviceGray /BitsPerComponent 8 /Length ${image.length} >>\nstream\n${image}\nendstream`,
  ];
  let file = "%PDF-1.7\n";
  const offsets = objects.map((body, n) => {
    const at = file.length;
    file += `${n + 1} 0 obj\n${body}\nendobj\n`;
    return `${String(at).padStart(10, "0")} 00000 n \n`;
  });
  const size = objects.length + 1;
  const table = `xref\n0 ${size}\n0000000000 65535 f \n${offsets.join("")}`;
  return `${file}${table}trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${file.length}\n%%EOF\n`;
}
/** A worker that reads scans, one line a page: what it reads and by which version of its engine, as a case has it. */
type Says = { readonly line: string; readonly version: string };
export function reader(says: Says): { readonly client: OcrClient; readonly now: { says: Says } } {
  const now = { says };
  const client: OcrClient = {
    readPage: async ({ page }) =>
      ({
        ok: true,
        build: "ocr-1",
        engine: { name: "tesseract", version: now.says.version, model: "eng" },
        page,
        kind: "page",
        digestChecked: true,
        lines: [
          {
            text: now.says.line,
            confidence: { basis: "engine", value: 0.9 },
            source: { kind: "pdf-page", page, rect: [0, 0, 100, 9], space: "image-px" },
          },
        ],
        dropped: { blank: 0, unanchored: 0 },
        image: {},
        legibility: { words: 10, read: 10 },
        notes: [],
        cap: "C",
        measuredBy: "a measurement",
      }) as never,
    version: async () => ({ ok: false, code: "worker-unreachable", status: null }),
  };
  return { client, now };
}

// ---- arguments ----

export const NOTHING = { question: null, project: null } as const;
export const FACT = { classification: "fact", criticality: "supporting" } as const;
export const NONE = { none: true } as const;

export const stated = (bytes: Uint8Array, given: Partial<FileStated> = {}): FileStated => ({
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
  ...given,
});
/** What a member says of a file that was published at an address. */
export const from = (address: string): Partial<FileStated> => ({
  arrival: { came: "given", from: "the city's site", where: { address } },
});

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type Asked = ArgsOf<typeof C.openQuestion>;
export type Citing = ArgsOf<typeof C.citeLeg>;
export type Writing = ArgsOf<typeof C.writeVersion>;
export type Rests = Citing["rests"];

export const asking = (question: string): Asked => ({
  question,
  project: null,
  about: [],
  requirement: null,
  acknowledged: [],
  drafted: null,
});
export const citing = (question: string, rests: Rests): Citing => ({
  question,
  rests,
  role: "supports",
  stated: { capture: null, connection: null },
  hunch: false,
  note: null,
  drafted: null,
  limited: false,
});
export const writing = (question: string, name: string, seen: string): Writing => ({
  question,
  seen,
  derivedFrom: null,
  name,
  description: "the account as it stands",
  claim: null,
  legs: [],
  grounds: [],
  regroupedWhy: null,
  drafted: null,
});

/** An ordinance as a member declares it, its text one paragraph of a document. */
export const statute = (document: string, over: object = {}) => ({
  citation: "P.E.B.L. § 12",
  kind: "ordinance",
  issuer: { name: "Port Ellery Selectboard" },
  held: { state: "text", text: [{ document, extent: PARA(0) }] },
  copy: { declared: "official", saysOfItself: [], currentThrough: null },
  period: { start: { stated: false }, end: { stated: false } },
  basis: null,
  supersedes: null,
  reason: "The selectboard governs the town under it.",
  inquiry: null,
  restrictedTo: null,
  detail: null,
  ...over,
});

export const MEMBER = (member: string) => ({ by: "member", member }) as const;
/** A paragraph of a plain text, the first 0, as a place. */
export const PARA = (para: number) => ({ kind: "doc-para" as const, ref: `¶${para + 1}`, para });
export const text = (...paragraphs: readonly string[]): string => `${paragraphs.join("\n\n")}\n`;
export const inDocument = (document: string, place: JsonValue | null = null): Rests => ({ document, place });
export const onQuestion = (inquiry: string): Rests => ({ target: { kind: "inquiry", inquiry } });
export const at = (ms: number) => new Date(ms).toISOString() as Instant;
