// The world the cases run in: `slice/import-keeping` and this package on it, as the composition root starts them, over
// what stands beneath the family; editions kept, checked again and moved as the package that brings cases in does it;
// and what the cases ask of both.
import assert from "node:assert/strict";
import { registerRestingReader } from "@civicsmith/intake-withholding";
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { Op } from "@civicsmith/kernel-ops";
import { registerActReader } from "@civicsmith/kernel-provenance";
import { parsePackageName, type Transaction, transact } from "@civicsmith/kernel-store";
import { MANIFEST_PATH } from "@civicsmith/slice-case-judging";
import { citeLeg, withdrawLeg } from "@civicsmith/slice-citing";
import {
  armImportsHeld,
  checkAnew,
  type EditionToKeep,
  editionInHand,
  type FileCome,
  IMPORT_KEEPING_PACKAGE,
  importsResting,
  type KeysRead,
  keepCaseFiles,
  keepEdition,
  keepKeys,
  keepSaid,
  type MoveShown,
  type PageSaid,
  putCaseFile,
  recordMove,
  startImportKeeping,
} from "@civicsmith/slice-import-keeping";
import { openQuestion } from "@civicsmith/slice-inquiry";
import {
  actor,
  type CallerName,
  type CasesEnv,
  id,
  at as instantOf,
  type Key,
  type Packed,
  startBeneathImport,
  TEAM,
  value,
} from "@civicsmith/world-imported";
import * as C from "../../contract.ts";

export * from "@civicsmith/world-imported";

type Options = {
  /** What each package above fills its slot with, `null` where none has: nothing to say or remove, unless given. */
  readonly writtenOn?: C.WrittenOnEdition | null;
  readonly arrivals?: C.ArrivalsAbove | null;
};
/** How an edition is kept: `shown` to be its team's by a page a member gave, or from files, with whose it is unread. */
type Keeping = Partial<Pick<EditionToKeep, "into" | "again">> & { readonly from?: "page" | "files" };
export type World = Awaited<ReturnType<typeof world>>;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

const PUBLISHER = "https://harbor.example.org";
/** The address an edition brought in from its publisher's page was asked at. */
const casePage = (document: Packed["document"]) => `${PUBLISHER}/public/cases/${document.case}`;
const keyPage = (key: Key, at: KeysRead["readAt"], over: Partial<KeysRead> = {}): KeysRead => ({
  address: `${PUBLISHER}/`,
  givenBy: "member",
  readAt: at,
  team: TEAM,
  keys: [{ key: key.key, revoked: false }],
  ...over,
});
async function* whole(bytes: Uint8Array): AsyncGenerator<Uint8Array> {
  yield bytes;
}

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await startBeneathImport(state, env, {
    packages: [IMPORT_KEEPING_PACKAGE, C.IMPORT_PACKAGE],
    resting: [IMPORT_KEEPING_PACKAGE],
  });
  const { held, writing } = value(startImportKeeping({ ...w.gives, ...w.holdsOf(IMPORT_KEEPING_PACKAGE) }));
  const { importing, within } = value(C.startImport({ ...w.gives, ...w.holdsOf(C.IMPORT_PACKAGE), held, writing }));
  const {
    writtenOn = () => null,
    arrivals = { watched: () => false, awaited: () => false, checked: () => {}, forgets: () => {} },
  } = options;
  if (writtenOn !== null) value(C.registerWrittenOn(within, writtenOn));
  if (arrivals !== null) value(C.registerArrivals(within, arrivals));
  value(registerRestingReader(w.withholding, IMPORT_KEEPING_PACKAGE.name, importsResting(held)));
  // The package that brings cases in answers for the acts that fetch their files.
  value(registerActReader(w.provenance, "import", () => true));
  await w.open();
  const { as, done, settle } = w;
  const component = value(parsePackageName("@civicsmith/slice-above"));
  const now = () => instantOf(w.clock.now());
  /** When the publisher declared its stake, which each page says alike. */
  const began = now();

  // ---- what the package that brings cases in does ----

  /** Writes as one transaction of that package's, and lets what follows of it run. */
  async function writes<T>(work: (tx: Transaction) => T, isRun = true): Promise<T> {
    const by = { producedBy: { component, version: "0.1.0" }, actor: actor("ann") };
    const written = value(transact(w.aboveStore, by, (tx) => ({ ok: true as const, value: work(tx) })));
    if (isRun) {
      await armImportsHeld(writing);
      await settle();
    }
    return written;
  }
  let acts = 0;
  /** Keeps an edition whose files all came, lets it be checked, and answers it. */
  async function kept(
    { document, manifest, manifestText, files }: Packed,
    key: Key,
    { from = "page", into = "beside", again = false }: Keeping = {},
  ): Promise<C.ImportedRef> {
    acts += 1;
    const act = id(`BRING-${acts}`);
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
    const isPage = from === "page";
    const { edition } = await writes((tx) => {
      assert.deepEqual(keepCaseFiles(writing, tx, act, all), []);
      return value(
        keepEdition(writing, tx, ctx, {
          act,
          since: now(),
          by: actor("ann"),
          from: isPage ? casePage(document) : null,
          manifest,
          manifestSha256,
          document,
          signer: key.key,
          keys: isPage ? keyPage(key, now()) : null,
          said: isPage ? said() : null,
          files: come,
          into,
          again,
        }),
      );
    });
    return { imported: edition.imported, edition: edition.edition };
  }
  /** What a publisher's page says of itself. */
  function said(over: Partial<PageSaid> = {}): PageSaid {
    return {
      identity: {
        team: { slug: TEAM, displayName: "Harbor Watch" },
        domain: null,
        logo: null,
        stake: { says: "Two of us rent a berth", since: began },
      },
      matterStake: "stake_none",
      address: `${PUBLISHER}/`,
      readAt: now(),
      editions: null,
      docketWhole: false,
      ...over,
    };
  }
  const pageSays = (at: C.ImportedRef, over: Partial<PageSaid> = {}) =>
    writes((tx) => keepSaid(writing, tx, at.imported, said(over)));
  /** Has an edition checked anew, with what the publisher's page lists now where that was read. */
  const checks = (at: C.ImportedRef, key: Key, keys: KeysRead["keys"] | null = null, isRun = true) =>
    writes((tx) => {
      if (keys !== null) keepKeys(writing, tx, at.imported, keyPage(key, now(), { keys }));
      value(checkAnew(writing, tx, value(editionInHand(held, at)).id));
    }, isRun);
  const moves = async (at: C.ImportedRef, move: MoveShown) => {
    const ctx = await as("ann");
    await writes((tx) => recordMove(writing, tx, ctx, at.imported, move));
  };

  // ---- reading ----

  const shown = (at: C.ImportedRef, who: CallerName = "ann") => done(who, C.importedEdition, at);
  const findings = async (at: C.ImportedRef, who: CallerName = "ann") =>
    (await done(who, C.importedFindings, { at, after: null, limit: 200 })).items;
  const materials = async (at: C.ImportedRef, who: CallerName = "ann") =>
    (await done(who, C.importedMaterials, { at, after: null, limit: 200 })).items;
  const history = async (at: C.ImportedRef, who: CallerName = "ann") =>
    (await done(who, C.importHistory, { imported: at.imported, after: null, limit: 200 })).items;
  const changes = () => C.importChangesAfter(importing, null, 500).items;
  /** What is raised on the acceptances here, for the package that tells of it. */
  const raised = () => value(C.acceptancesRaised(within, null, 200)).items;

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

  return Object.assign(w, {
    importing,
    within,
    accepted: C.acceptedFindings(importing),
    kept,
    pageSays,
    checks,
    moves,
    shown,
    findings,
    materials,
    history,
    changes,
    raised,
    accepts,
    question,
    rest,
    unrest,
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
