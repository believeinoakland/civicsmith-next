// What a test does in a world of the docket: it calls ops as a caller named, as another package would; brings documents
// in; asks and claims questions; and lets time pass, with what falls due run on the way.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import type { Extent } from "@civicsmith/found-passages";
import { CAPTURE_PACKAGE } from "@civicsmith/intake-capture";
import {
  beginUpload,
  captureAddress,
  type FileStated,
  finishUpload,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { type Answer, type CallContext, call, type Nature, type Op, serve } from "@civicsmith/kernel-ops";
import { restrictBundles } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import { transact } from "@civicsmith/kernel-store";
import { citeLeg, moveVersion, writeVersion } from "@civicsmith/slice-citing";
import { cite, contentNamed } from "@civicsmith/slice-content";
import { openQuestion } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { createEntity } from "@civicsmith/substrate-entities";
import type { Finding, Paper } from "@civicsmith/world-docket/cases";
import type { startBeneath } from "./beneath.ts";
import { bytesOf, type CallerName, id, value } from "./callers.ts";

type Beneath = Awaited<ReturnType<typeof startBeneath>>;
type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };
/** Who calls: by name, or by the context of a run. */
export type Who = CallerName | CallContext;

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

/** What a test does in the world given. */
export function using(w: Beneath) {
  const { clock, ops, above, as } = w;

  /** Lets the object commit what it has written. Each request is its own in production; run on without a timer between
   *  them, a case is one storage operation, which the platform ends at 30 seconds on a slow machine. */
  const turn = (): Promise<void> => new Promise((resolve) => void setTimeout(resolve, 0));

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
      assert.deepEqual(report.threw, []);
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
      assert.deepEqual(report.threw, []);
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
  async function hold(body: string): Promise<void> {
    w.verdicts.set(sha256(bytesOf(body)), ["Eicar-Signature"]);
    await pass(8 * DAY);
    await settle();
  }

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
    const about = (given.about ?? []).map((one) => ({ entity: one }));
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

  /** The whole of a document as a fact beneath cites it. */
  async function passage(document: Id<string>): Promise<JsonValue> {
    const ctx = await as("ann");
    const { address } = value(await cite(w.contents, ctx, document, { kind: "doc-para", ref: "¶1", para: 0 }));
    const [piece] = contentNamed(w.contents, ctx, [{ document, address }]);
    assert.ok(piece != null);
    return { document, extent: piece.place } as never;
  }

  return {
    passage,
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
    hold,
    entity,
    claimed,
    paper,
  };
}
