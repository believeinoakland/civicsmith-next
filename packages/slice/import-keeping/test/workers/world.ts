// The world the cases run in: this package started over what stands beneath it, in the hands of a package above that
// brings files in and has editions kept; and all that is told of a change, in order.
import assert from "node:assert/strict";
import { type Id, type Instant, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { registerActReader } from "@civicsmith/kernel-provenance";
import { askHold, type HoldAnswer, parsePackageName, type Transaction, transact } from "@civicsmith/kernel-store";
import { MANIFEST_PATH } from "@civicsmith/slice-case-judging";
import {
  actor,
  type CasesEnv,
  id,
  at as instantOf,
  type Key,
  type Packed,
  pathOf,
  startBeneathImport,
  value,
} from "@civicsmith/world-imported";
import * as C from "../../contract.ts";

export * from "@civicsmith/world-imported";

export type World = Awaited<ReturnType<typeof world>>;

export async function* one(...parts: readonly Uint8Array[]): AsyncGenerator<Uint8Array> {
  yield* parts;
}

export async function world(state: DurableObjectState, env: CasesEnv) {
  const family = [C.IMPORT_KEEPING_PACKAGE];
  const w = await startBeneathImport(state, env, { packages: family, resting: family });
  const { held, writing } = value(C.startImportKeeping({ ...w.gives, ...w.holdsOf(C.IMPORT_KEEPING_PACKAGE) }));
  const told: C.ImportsHeldChange[] = [];
  value(C.registerImportsHeldTold(writing, (_tx, change) => void told.push(change)));
  // The package that brings cases in answers for the acts that fetch their files.
  value(registerActReader(w.provenance, "import", () => true));
  await w.open();
  const ctx = await w.as("ann");
  const component = value(parsePackageName("@civicsmith/slice-above"));

  /** Runs work as one transaction of the package above, which undoes it all where it refuses. */
  function within<T, K extends string, D extends object>(
    work: (tx: Transaction) => Outcome<T, K, D>,
  ): Outcome<T, K, D> {
    const by = { producedBy: { component, version: "0.1.0" }, actor: actor("ann") };
    return transact(w.aboveStore, by, work) as Outcome<T, K, D>;
  }
  const write = <T>(work: (tx: Transaction) => T): T => value(within((tx) => ({ ok: true, value: work(tx) })));
  const put = async (act: Id<string>, bytes: Uint8Array): Promise<Sha256Hex> => {
    const sha = sha256(bytes);
    assert.deepEqual(value(await C.putCaseFile(writing, act, sha, one(bytes), null)), {
      put: "held",
      bytes: bytes.length,
    });
    return sha;
  };
  /** The bytes of a file, or why they can't be had. */
  const reads = async (sha: Sha256Hex): Promise<string> => {
    const read = await C.readCaseFile(writing, sha, 0, 1_000_000);
    return read.ok ? new TextDecoder().decode(read.value) : read.code;
  };

  /** A case's files put and kept for an act, but for those `without`, and the edition as it is then to be kept. */
  async function coming(
    act: Id<string>,
    { document, manifest, manifestText, files }: Packed,
    key: Key,
    over: Partial<C.EditionToKeep> & { readonly without?: readonly string[] } = {},
  ): Promise<C.EditionToKeep> {
    const { without = [], ...more } = over;
    const manifestSha256 = await put(act, new TextEncoder().encode(manifestText));
    const come: C.FileCome[] = [];
    for (const [path, bytes] of files)
      if (!without.includes(path))
        come.push({ path, is: { held: await put(act, bytes) }, from: null, by: actor("ann") });
    write((tx) => {
      const kept = [{ sha256: manifestSha256, path: MANIFEST_PATH }];
      for (const { path, is } of come) if ("held" in is) kept.push({ sha256: is.held, path });
      assert.deepEqual(C.keepCaseFiles(writing, tx, act, kept), []);
    });
    return {
      act,
      since: instantOf(w.clock.now()),
      by: actor("ann"),
      from: null,
      manifest,
      manifestSha256,
      document,
      signer: key.key,
      keys: null,
      said: null,
      files: come,
      into: "beside",
      again: false,
      ...more,
    };
  }
  const keep = (edition: C.EditionToKeep) => within((tx) => C.keepEdition(writing, tx, ctx, edition));
  /** Keeps an edition whose files are put, and answers it. */
  async function kept(...given: Parameters<typeof coming>): Promise<C.EditionInHand> {
    return value(keep(await coming(...given))).edition;
  }
  /** Runs a removing as one transaction under what is answered now of a hold, and undoes it where it is refused. */
  const removes = (work: (tx: Transaction, hold: HoldAnswer) => string | null): Promise<string | null> =>
    askHold(w.aboveStore, { form: "whole" }, (hold) => {
      const gone = within((tx): Outcome<null, string> => {
        const code = work(tx, hold);
        return code === null ? { ok: true, value: null } : { ok: false, code };
      });
      return gone.ok ? null : gone.code;
    });
  const at = ({ imported, edition }: C.EditionInHand): C.ImportedAsked => ({ imported, edition });
  const page = { after: null, limit: 200 };
  const materials = async (of: C.EditionInHand) =>
    (await w.done("ann", C.importedMaterials, { at: at(of), ...page })).items.map(({ held: its }) => its);
  const gaps = async (of: C.EditionInHand, named: string | null = null) =>
    (await w.done("ann", C.importedGaps, { at: at(of), finding: named, ...page })).items;
  const outcome = (edition: C.ImportedEditionId): C.CheckOutcome => value(C.checkOutcome(held, edition));
  /** Has what is due run, as the package above does once it has committed. */
  const settled = async (): Promise<void> => {
    await C.armImportsHeld(writing);
    await w.settle();
  };
  const inHand = (edition: C.ImportedEditionId): C.EditionInHand => value(C.editionInHand(held, edition));
  return Object.assign(w, {
    held,
    writing,
    told,
    ctx,
    within,
    write,
    put,
    reads,
    coming,
    keep,
    kept,
    removes,
    at,
    materials,
    gaps,
    outcome,
    settled,
    inHand,
  });
}
/** The act of each bringing in here. */
export const ACT = id("BRING-one");
export const NEXT = id("BRING-two");
export const page = (key: Key, team: string, over: Partial<C.KeysRead> = {}): C.KeysRead => ({
  address: "https://harbor.example.org/",
  givenBy: "member",
  readAt: "2026-12-20T10:00:00.000Z" as Instant,
  team: team as C.KeysRead["team"],
  keys: [{ key: key.key, revoked: false }],
  ...over,
});
export { pathOf };
