// The world the cases run in: `slice/import-keeping`, `slice/import` and this package on it, as the composition root
// starts them, over what stands beneath the family; editions kept as the package that brings cases in keeps them; and
// what the cases ask of all three.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { parsePackageName, transact } from "@civicsmith/kernel-store";
import { adoptBiasSet, createBiasSet, moveBiasSet } from "@civicsmith/slice-bias";
import { MANIFEST_PATH } from "@civicsmith/slice-case-judging";
import {
  IMPORT_ITEMS,
  IMPORT_PACKAGE,
  importedEdition,
  importedFindings,
  importHistory,
  startImport,
} from "@civicsmith/slice-import";
import {
  type FileCome,
  IMPORT_KEEPING_PACKAGE,
  type ImportedRef,
  keepCaseFiles,
  keepEdition,
  putCaseFile,
  startImportKeeping,
} from "@civicsmith/slice-import-keeping";
import { openQuestion } from "@civicsmith/slice-inquiry";
import { createEntity } from "@civicsmith/substrate-entities";
import {
  actor,
  type CallerName,
  type CasesEnv,
  id,
  at as instantOf,
  type Key,
  type Packed,
  startBeneathImport,
  value,
} from "@civicsmith/world-imported";
import * as C from "../../contract.ts";

export * from "@civicsmith/world-imported";
export type World = Awaited<ReturnType<typeof world>>;

async function* whole(bytes: Uint8Array): AsyncGenerator<Uint8Array> {
  yield bytes;
}

export async function world(state: DurableObjectState, env: CasesEnv) {
  const w = await startBeneathImport(state, env, {
    packages: [IMPORT_KEEPING_PACKAGE, IMPORT_PACKAGE, C.IMPORT_LENS_PACKAGE],
    resting: [],
  });
  const { held, writing } = value(startImportKeeping({ ...w.gives, ...w.holdsOf(IMPORT_KEEPING_PACKAGE) }));
  const { importing, within } = value(
    startImport({
      ...w.gives,
      ...w.holdsOf(IMPORT_PACKAGE),
      items: w.itemsOf(IMPORT_PACKAGE, IMPORT_ITEMS),
      held,
      writing,
    }),
  );
  const lens = value(C.startImportLens({ ...w.gives, ...w.holdsOf(C.IMPORT_LENS_PACKAGE), held, within }));
  await w.open();
  const { as, done } = w;
  const component = value(parsePackageName("@civicsmith/slice-above"));

  /** Keeps an edition whose files all came, as the package that brings cases in does, and answers it. */
  async function kept({ document, manifest, manifestText, files }: Packed, { key }: Key): Promise<ImportedRef> {
    const act = id("BRING-one");
    const ctx = await as("ann");
    const put = async (bytes: Uint8Array) => {
      const sha = sha256(bytes);
      value(await putCaseFile(writing, act, sha, whole(bytes), null));
      return sha;
    };
    const manifestSha256 = await put(new TextEncoder().encode(manifestText));
    const all = [{ sha256: manifestSha256, path: MANIFEST_PATH }];
    const come: FileCome[] = [];
    for (const [path, bytes] of files) {
      const sha = await put(bytes);
      all.push({ sha256: sha, path });
      come.push({ path, is: { held: sha }, from: null, by: actor("ann") });
    }
    const { edition } = value(
      transact(w.aboveStore, { producedBy: { component, version: "0.1.0" }, actor: actor("ann") }, (tx) => {
        assert.deepEqual(keepCaseFiles(writing, tx, act, all), []);
        return keepEdition(writing, tx, ctx, {
          act,
          since: instantOf(w.clock.now()),
          by: actor("ann"),
          from: null,
          manifest,
          manifestSha256,
          document,
          signer: key,
          keys: null,
          said: null,
          files: come,
          into: "beside",
          again: false,
        });
      }),
    );
    return { imported: edition.imported, edition: edition.edition };
  }

  const shown = (at: ImportedRef, who: CallerName = "ann") => done(who, importedEdition, at);
  const findings = async (at: ImportedRef) =>
    (await done("ann", importedFindings, { at, after: null, limit: 200 })).items;
  const history = async (at: ImportedRef, who: CallerName = "ann") =>
    (await done(who, importHistory, { imported: at.imported, after: null, limit: 200 })).items;
  /** Asks a question of the whole team, and answers its id. */
  async function question(words: string): Promise<Id<string>> {
    const made = await done("ann", openQuestion, {
      question: words,
      project: null,
      about: [],
      requirement: null,
      acknowledged: [],
      drafted: null,
    });
    return made.question;
  }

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

  return Object.assign(w, { held, writing, importing, lens, kept, shown, findings, history, question, declares });
}
