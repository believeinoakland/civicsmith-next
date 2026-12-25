// What a test does in this package's world: it brings documents in, and asks, writes and reads questions by the keeper's
// own writer, as the packages above do.
import assert from "node:assert/strict";
import { CAPTURE_PACKAGE } from "@civicsmith/intake-capture";
import {
  beginUpload,
  type FileStated,
  finishUpload,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { type Answer, call, type Nature, type Op } from "@civicsmith/kernel-ops";
import { restrictBundles } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import { transact } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import {
  type HeldAct,
  type HeldLeg,
  type HeldNext,
  type HeldOpening,
  type HeldQuestion,
  heldQuestion,
  openHeld,
  QUESTION_KEEPING_PACKAGE,
  writeHeld,
} from "@civicsmith/slice-question-keeping";
import { citableStill, judgeLeg, type LegShown, type LegToJudge, legRead } from "../../contract.ts";
import { bytesOf, type CallerName, value } from "./callers.ts";
import type { World } from "./world.ts";

const statedOf = (bytes: Uint8Array, address: string): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "letter.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: { address } },
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
  purpose: { question: null, project: null },
  limitedTo: null,
});
const BY = { component: QUESTION_KEEPING_PACKAGE.name, version: "1.0.0" };
/** A paragraph of a text, counted from zero. */
export const para = (n: number): JsonValue => ({ kind: "doc-para", ref: `¶${n + 1}`, para: n });
export type More = Partial<Pick<HeldLeg, "hunch" | "note" | "stated" | "role" | "ground">>;

export function using(w: World) {
  const { clock } = w;
  /** Each request is its own in production: a case lets the object commit between two. */
  const turn = (): Promise<void> => new Promise((resolve) => void setTimeout(resolve, 0));
  async function ask<A, T extends JsonValue, K extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<{ readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }> {
    await turn();
    const answer = (await call(w.above, await w.as(who), op, args)) as Outcome<Answer<T, N>, string>;
    if (!answer.ok) return answer;
    const written = answer.value as { readonly written?: T };
    return { ok: true, value: (op.description.nature === "authored" ? written.written : answer.value) as T };
  }
  async function done<A, T extends JsonValue, K extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<T> {
    const answer = await ask(who, op, args);
    return answer.ok ? answer.value : assert.fail(`${op.description.name} refused with ${JSON.stringify(answer)}`);
  }
  /** Runs what is due, until nothing is or the clock would have to move. */
  async function settle(): Promise<void> {
    for (let i = 0; i < 80; i += 1) {
      const alarm = w.alarm();
      if (i > 0 && (alarm === null || alarm > clock.now())) return;
      await turn();
      assert.deepEqual((await fire(w.scheduler)).threw, [], "a consumer threw");
    }
  }
  async function pass(milliseconds: number): Promise<void> {
    const until = clock.now() + milliseconds;
    for (let i = 0; i < 600; i += 1) {
      const alarm = w.alarm();
      if (alarm === null || alarm > until) break;
      if (alarm > clock.now()) clock.advance(alarm - clock.now());
      await turn();
      assert.deepEqual((await fire(w.scheduler)).threw, [], "a consumer threw");
    }
    if (clock.now() < until) clock.advance(until - clock.now());
  }
  /** A text a member brought in, that came from an address, scanned and read. */
  async function read(text: string, address = "https://port.example.org/letter"): Promise<Id<string>> {
    const body = bytesOf(text);
    const { upload } = await done("ann", beginUpload, statedOf(body, address));
    for (let i = 0; i * UPLOAD_PART_BYTES < body.length; i += 1) {
      const bytes = body.slice(i * UPLOAD_PART_BYTES, (i + 1) * UPLOAD_PART_BYTES);
      await done("ann", putUploadPart, { upload, index: i, bytes });
    }
    const { document } = await done("ann", finishUpload, { upload });
    await settle();
    return document;
  }
  /** Limits a document to projects by the record alone, as one given in confidence is. */
  async function limit(document: Id<string>, restrictedTo: readonly Id<string>[]): Promise<void> {
    const ctx = await w.as("ann");
    const projects = [...ctx.sight.projects] as Id<string>[];
    const by = { producedBy: { component: CAPTURE_PACKAGE.name, version: "1.0.0" }, actor: ctx.caller };
    value(
      transact(w.captureStore, by, (tx) =>
        restrictBundles(w.captureRecord, tx, ctx, {
          bundles: [document],
          restrictedTo,
          projects,
          reason: "it was given in confidence",
        }),
      ),
    );
  }

  const held = async (question: string, who: CallerName = "ann"): Promise<HeldQuestion> =>
    value(heldQuestion(w.held, await w.as(who), question));
  /** Asks a question, in a project or none. */
  async function asked(
    words: string,
    about: HeldOpening["about"] = [],
    project: Id<string> | null = null,
  ): Promise<HeldQuestion> {
    const ctx = await w.as("ann");
    const opening: HeldOpening = {
      words,
      drafted: null,
      about,
      requirement: null,
      acknowledged: [],
      project,
      legs: [],
      surfaced: null,
      opened: null,
      dividedFrom: null,
    };
    return value(
      transact(w.keepingStore, { producedBy: BY, actor: ctx.caller }, (tx) => openHeld(w.writing, tx, ctx, opening)),
    ).question;
  }
  async function write(question: string, next: HeldNext, act: Partial<HeldAct> & Pick<HeldAct, "did">) {
    clock.advance(1000);
    const ctx = await w.as("ann");
    return value(
      transact(w.keepingStore, { producedBy: BY, actor: ctx.caller }, (tx) =>
        writeHeld(w.writing, tx, ctx, value(heldQuestion(w.held, ctx, question)), next, {
          said: {},
          acknowledged: [],
          ...act,
        }),
      ),
    );
  }
  /** Judges a leg as an act does before its transaction, and answers the refusal, or `null`. */
  async function judged(question: HeldQuestion, leg: LegToJudge, limited = false, who: CallerName = "ann") {
    return await judgeLeg(w.reading, await w.as(who), question, leg, limited);
  }
  const cites = (target: LegTarget | { readonly document: string; readonly place: JsonValue | null }): LegToJudge => ({
    as: "cited",
    rests: "kind" in target ? { target: target as unknown as JsonValue } : target,
    role: "supports",
  });
  /** Cites something on a question, as the act does: judged, judged again within, and written. */
  async function cited(question: string, leg: LegToJudge, more: More = {}, limited = false): Promise<HeldLeg> {
    const ctx = await w.as("ann");
    const before = await held(question);
    const fit = value(await judged(before, leg, limited));
    const attribution = { producedBy: BY, actor: ctx.caller };
    const made = value(transact(w.keepingStore, attribution, (tx) => citableStill(w.reading, tx, ctx, before, fit)));
    const one: HeldLeg = {
      ground: null,
      stated: {},
      hunch: false,
      note: null,
      by: { by: "member", member: "ann" },
      at: new Date(clock.now() + 1000).toISOString() as HeldLeg["at"],
      drafted: null,
      applied: [],
      ...made,
      ...more,
    };
    const live = { ...before.live, legs: [...before.live.legs, one] };
    await write(
      question,
      { live },
      { did: "leg_cited", said: { on: { leg: one.leg, target: one.target, stood: one.stood } } },
    );
    return one;
  }
  const shown = async (question: string, leg: HeldLeg, who: CallerName = "ann"): Promise<LegShown> =>
    legRead(w.reading, await w.as(who), await held(question, who), null, leg.leg);
  return { ask, done, settle, pass, read, limit, held, asked, write, judged, cites, cited, shown };
}
