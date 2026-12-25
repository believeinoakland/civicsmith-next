// What the cases share: ops called by a caller named, as another package would; time let pass, with what falls due run
// on the way; documents and questions of the team's own; and cases brought in from another team's copy or from files.
import assert from "node:assert/strict";
import { MINUTE } from "@civicsmith/clock";
import {
  beginUpload,
  type FileStated,
  finishUpload,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import { type Answer, type CallContext, call, type Nature, type Op, serve } from "@civicsmith/kernel-ops";
import { auditPage } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import { adoptBiasSet, createBiasSet, moveBiasSet } from "@civicsmith/slice-bias";
import { citeLeg, withdrawLeg } from "@civicsmith/slice-citing";
import { openQuestion } from "@civicsmith/slice-inquiry";
import { createEntity } from "@civicsmith/substrate-entities";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CallerName, id, type Options, value, world as wire } from "./world.ts";

export * from "@civicsmith/clock";
export * from "./case.ts";
export { type Body, Publisher } from "./publisher.ts";
export { actor, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

export const encoded = (text: string): Uint8Array => new TextEncoder().encode(text);
export type World = Awaited<ReturnType<typeof world>>;
type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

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
    return tables.find((one) => one.includes(owner) && one.endsWith(`__${name}`)) ?? assert.fail(`${owner} ${name}`);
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
  /** Has import forget all that no export carries, as in a copy put back, and the check of one edition. */
  function forgets({ imported, edition }: C.ImportedRef): void {
    const held = (name: string) => tableOf("slice_import", name);
    for (const { name, exportClass } of C.IMPORT_PACKAGE.tables)
      if (exportClass === "never") state.storage.sql.exec(`DELETE FROM "${held(name)}"`);
    const id = `(SELECT edition FROM "${held("edition")}" WHERE imported = ? AND number = ?)`;
    for (const name of ["checked", "finding_checked"])
      state.storage.sql.exec(`DELETE FROM "${held(name)}" WHERE edition = ${id}`, imported, edition);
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

  // ---- bringing in ----

  /** Has a member ask for a case by its address, and lets it be brought in. */
  async function bring(
    address: string,
    given: Partial<ArgsOf<typeof C.importFromAddress>> = {},
    who: CallerName = "ann",
  ): Promise<C.Bringing> {
    const asked = await done(who, C.importFromAddress, {
      address,
      edition: null,
      into: "beside",
      again: false,
      ...given,
    });
    await settle();
    // A host is asked no faster than its pace, which lets a case of many files come in over some minutes.
    for (let i = 0; i < 20; i += 1) {
      const now = await bringing(asked.bringing);
      if (now.state !== "coming" || now.waits?.why !== "host_pace") return now;
      await pass(MINUTE);
    }
    assert.fail("the host's pace never lets it end");
  }
  async function bringing(named: string): Promise<C.Bringing> {
    const { items } = await done("ann", C.bringings, { after: null, limit: 200 });
    return items.find((one) => one.bringing === named) ?? assert.fail(`${named} is not listed`);
  }
  /** Has a member send files, whole, and lets the case be brought in from them. */
  async function send(
    files: readonly Uint8Array[],
    what: C.BringingFor = { for: "edition", into: "beside", again: false },
    publisher: string | null = null,
    who: CallerName = "ann",
  ): Promise<C.Bringing> {
    // The host the case gives answers, though it may serve no team's page.
    w.hosts.add("harbor.example.org");
    const { bringing: named } = await done(who, C.openBringing, { what, publisher });
    for (const [i, bytes] of files.entries()) {
      const { file } = await done(who, C.addFile, { bringing: named, name: `file ${i}`, bytes: bytes.length });
      const size = C.IMPORT_LIMITS.pieceBytes;
      for (let index = 0; index * size < bytes.length; index += 1)
        await done(who, C.putPiece, {
          bringing: named,
          file,
          index,
          bytes: bytes.slice(index * size, (index + 1) * size),
        });
    }
    await done(who, C.finishFiles, { bringing: named });
    await settle();
    return bringing(named);
  }
  /** The edition a bringing in that ended well is of. */
  function editionIn(given: C.Bringing): C.ImportedRef {
    if (given.state !== "done") assert.fail(`not brought in: ${JSON.stringify(given)}`);
    return given.edition;
  }

  // ---- reading ----

  const shown = (at: C.ImportedRef, who: CallerName = "ann") => done(who, C.importedEdition, at);
  const findings = async (at: C.ImportedRef, who: CallerName = "ann") =>
    (await done(who, C.importedFindings, { at, after: null, limit: 200 })).items;
  const materials = async (at: C.ImportedRef, who: CallerName = "ann") =>
    (await done(who, C.importedMaterials, { at, after: null, limit: 200 })).items;
  const history = async (at: C.ImportedRef, who: CallerName = "ann") =>
    (await done(who, C.importHistory, { imported: at.imported, after: null, limit: 200 })).items;
  const changes = () => C.importChangesAfter(w.importing, null, 500).items;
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
  /** What import puts before a member now. */
  async function items(who: CallerName = "ann"): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), 200, new Promise(() => {})));
    const read = producers.find((one) => one.producer.owner === C.IMPORT_PACKAGE.name);
    if (read?.answered !== true) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read.items;
  }
  const said = async (who: CallerName = "ann") =>
    (await items(who)).map((item) => [String(item.kind.name), item.summary.code]);

  // ---- the acts ----

  /** Accepts findings of an edition as the member reads it now, stating every gap there is. */
  async function accepts(
    at: C.ImportedRef,
    given: Partial<ArgsOf<typeof C.acceptImported>> = {},
    who: CallerName = "ann",
  ): Promise<C.AcceptanceGiven> {
    const { seen } = await shown(at, who);
    const { items: gaps } = await done(who, C.importedGaps, { at, finding: null, after: null, limit: 200 });
    return done(who, C.acceptImported, {
      ...accepting(at, seen),
      gaps: gaps.map(({ gap }) => ({ gaps: [gap], says: "We looked at it and can do without." })),
      ...given,
    });
  }
  /** Asks a question, limited to a project where one is named, and answers its id. */
  async function question(words = "Was the lease lawful?", who: CallerName = "ann", project: string | null = null) {
    const made = await done(who, openQuestion, {
      question: words,
      project: project as never,
      about: [],
      requirement: null,
      acknowledged: [],
      drafted: null,
    });
    return made.question;
  }
  /** Rests a question on an imported finding. */
  const rest = (on: string, ref: C.ImportedFindingRef, who: CallerName = "ann") => done(who, citeLeg, citing(on, ref));
  const unrest = (on: string, leg: string) =>
    done("ann", withdrawLeg, { question: on, leg, reason: "No longer." } as never);

  /** A statement of the team's own lens, or a project's, in force. */
  async function declares(text: string, named: string, project: string | null = null): Promise<void> {
    const { entity: subject } = await done("ann", createEntity, { kind: "office", label: named, aliases: [] });
    const statement = {
      id: null,
      kind: "scrutiny",
      effect: null,
      subject,
      text,
      justification: "They were revised twice.",
      citations: [],
      overrides: null,
      locked: false,
      measure: null,
      drafted: { text: null, justification: null },
    };
    const content = {
      title: `How we read (${text.slice(0, 20)})`,
      opening: null,
      statements: [statement],
      doesNotEnforce: "It checks no headline.",
      source: null,
      drafted: { title: null, opening: null, doesNotEnforce: null },
    };
    const { set } = await done("ann", createBiasSet, { project, content, standsAt: "proposed" } as never);
    await done("ann", moveBiasSet, { set, revision: 1, to: "adopted", reason: "Agreed." } as never);
    await done("ann", adoptBiasSet, { set, revision: 1, project, reason: "It is how we work." } as never);
  }

  return {
    ...w,
    ask,
    done,
    refused,
    atDoor,
    fired,
    fireAnyhow,
    tableOf,
    empty,
    forgets,
    settle,
    pass,
    upload,
    bring,
    bringing,
    send,
    editionIn,
    shown,
    findings,
    materials,
    history,
    changes,
    filesHeld,
    audit,
    items,
    said,
    accepts,
    question,
    rest,
    unrest,
    declares,
  };
}

// ---- arguments ----

export const citing = (question: string, rests: C.ImportedFindingRef): ArgsOf<typeof citeLeg> => ({
  question,
  rests: { target: rests as unknown as JsonValue },
  role: "supports",
  stated: { capture: null, connection: null },
  hunch: false,
  note: null,
  drafted: null,
  limited: false,
});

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
export const accepting = (at: C.ImportedRef, seen: string): ArgsOf<typeof C.acceptImported> => ({
  at,
  seen,
  findings: "all",
  gaps: [],
  checked: "We read the minutes beside the lease.",
  reason: "It recreated and we need it.",
  credit: "name",
});
export type { Id };
export { id as asId };
