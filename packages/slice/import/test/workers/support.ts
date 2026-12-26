// What the cases share: ops called by a caller named, as another package would; time let pass, with what falls due run
// on the way; documents and questions of the team's own; and cases brought in from another team's copy or from files.
import assert from "node:assert/strict";
import { MINUTE } from "@civicsmith/clock";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import type { Op } from "@civicsmith/kernel-ops";
import { adoptBiasSet, createBiasSet, moveBiasSet } from "@civicsmith/slice-bias";
import { citeLeg, withdrawLeg } from "@civicsmith/slice-citing";
import { IMPORT_KEEPING_PACKAGE } from "@civicsmith/slice-import-keeping";
import { openQuestion } from "@civicsmith/slice-inquiry";
import { createEntity } from "@civicsmith/substrate-entities";
import { type CallerName, type CasesEnv, id, value } from "@civicsmith/world-imported";
import * as C from "../../contract.ts";
import { type Options, world as wire } from "./world.ts";

export * from "@civicsmith/clock";
export * from "@civicsmith/world-imported";

export const encoded = (text: string): Uint8Array => new TextEncoder().encode(text);
export type World = Awaited<ReturnType<typeof world>>;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await wire(state, env, options);
  const { as, done, settle, pass, tableOf } = w;

  /** Has the two packages forget all that no export carries, as in a copy put back, and the check of one edition. */
  function forgets({ imported, edition }: C.ImportedRef): void {
    for (const [owner, { tables }] of [
      ["slice_import", C.IMPORT_PACKAGE],
      ["slice_import_keeping", IMPORT_KEEPING_PACKAGE],
    ] as const)
      for (const { name, exportClass } of tables)
        if (exportClass === "never") state.storage.sql.exec(`DELETE FROM "${tableOf(owner, name)}"`);
    const held = (name: string) => tableOf("slice_import_keeping", name);
    const named = `(SELECT edition FROM "${held("edition")}" WHERE imported = ? AND number = ?)`;
    for (const name of ["checked", "finding_checked"])
      state.storage.sql.exec(`DELETE FROM "${held(name)}" WHERE edition = ${named}`, imported, edition);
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

  return Object.assign(w, {
    forgets,
    bring,
    bringing,
    send,
    editionIn,
    shown,
    findings,
    materials,
    history,
    changes,
    items,
    said,
    accepts,
    question,
    rest,
    unrest,
    declares,
  });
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
