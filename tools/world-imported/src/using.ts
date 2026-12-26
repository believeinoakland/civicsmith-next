// What a case does in a world of the family: it calls ops as a caller named, as another package would; lets time pass, with
// what falls due run on the way; brings documents of the team's own in; and looks at what is held.
import assert from "node:assert/strict";
import {
  beginUpload,
  type FileStated,
  finishUpload,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { type Answer, type CallContext, call, type Nature, type Op, serve } from "@civicsmith/kernel-ops";
import { auditPage } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import type { Beneath, CallerName } from "./world.ts";

type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };

/** What a case does in the world given. */
export function using(w: Beneath, env: CasesEnv) {
  const { clock, ops, above, as, state } = w;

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

  /** Runs one firing, in which no consumer throws. */
  async function fired(): Promise<void> {
    const report = await fire(w.scheduler);
    assert.deepEqual(report.threw, [], "a consumer threw");
  }
  /** Runs one firing, whatever stops in it. */
  const fireAnyhow = () => fire(w.scheduler);
  /** The name a package's table has in the case's object; an owner of "" is whichever package keeps a table so named. */
  function tableOf(owner: string, name: string): string {
    const tables = state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
      .toArray()
      .map((row) => String(row.name));
    return tables.find((one) => one.endsWith(`${owner}__${name}`)) ?? assert.fail(`${owner} ${name}`);
  }
  /** Has a package hold nothing in one of its tables, though that table may only be added to. */
  function empty(owner: string, name: string): void {
    const table = tableOf(owner, name);
    const guards = state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = ?", table)
      .toArray();
    for (const guard of guards) state.storage.sql.exec(`DROP TRIGGER "${String(guard.name)}"`);
    state.storage.sql.exec(`DELETE FROM "${table}"`);
  }
  /** Runs what is due, firing after firing, until nothing is due any more or the clock would have to move. */
  async function settle(firings = 200): Promise<void> {
    for (let i = 0; i < firings; i += 1) {
      const alarm = w.alarm();
      // What another package did arms nothing here, so one firing asks every consumer afresh.
      if (i > 0 && (alarm === null || alarm > clock.now())) return;
      await fired();
    }
    assert.fail("what is due never ends");
  }
  /** Lets time pass, running what falls due on the way. */
  async function pass(milliseconds: number): Promise<void> {
    const until = clock.now() + milliseconds;
    for (let i = 0; i < 1000; i += 1) {
      const alarm = w.alarm();
      if (alarm === null || alarm > until) break;
      if (alarm > clock.now()) clock.advance(alarm - clock.now());
      await fired();
    }
    if (clock.now() < until) clock.advance(until - clock.now());
  }

  /** A file a member brought in, scanned. */
  async function upload(bytes: Uint8Array, given: Partial<FileStated> = {}, who: CallerName = "ann") {
    const { upload: begun } = await done(who, beginUpload, stated(bytes, given));
    for (let index = 0; index * UPLOAD_PART_BYTES < bytes.length; index += 1)
      await done(who, putUploadPart, {
        upload: begun,
        index,
        bytes: bytes.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES),
      });
    const { document } = await done(who, finishUpload, { upload: begun });
    await settle();
    return document;
  }

  /** The digests of the imported files the store holds. */
  async function filesHeld(): Promise<readonly string[]> {
    const { objects } = await env.FILES.list({ prefix: w.importedPrefix });
    return objects.map(({ key }) => key.slice(w.importedPrefix.length));
  }
  /** Has the record's audit go over every question, and asserts that it finds nothing wrong with one. */
  async function audit(): Promise<void> {
    const page = await auditPage(w.recordKernel, await as("scheduler"), async () => true, [], 0, 100);
    assert.deepEqual(
      page.findings.filter((one) => String(one.bundle).startsWith("INQ-")),
      [],
    );
  }
  return {
    ask,
    done,
    refused,
    atDoor,
    fired,
    fireAnyhow,
    tableOf,
    empty,
    settle,
    pass,
    upload,
    filesHeld,
    audit,
  };
}

export const stated = (bytes: Uint8Array, given: Partial<FileStated> = {}): FileStated => ({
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
  ...given,
});
