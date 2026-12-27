// Another team's case as this one holds it: an edition kept, checked and accepted, and what that team's page says of itself.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { parseActor, parsePackageName, type Transaction, transact } from "@civicsmith/kernel-store";
import { MANIFEST_PATH } from "@civicsmith/slice-case-judging";
import { DETERMINATIONS_PACKAGE, type FindingAsked } from "@civicsmith/slice-determinations";
import { acceptImported, importedEdition, importedFindings, importedGaps } from "@civicsmith/slice-import";
import {
  armImportsHeld,
  type FileCome,
  keepCaseFiles,
  keepEdition,
  keepSaid,
  type PageSaid,
  putCaseFile,
} from "@civicsmith/slice-import-keeping";
import { at, value, type World } from "@civicsmith/world";
import { caseOf, LEASED, newKey, pack, TEAM } from "@civicsmith/world-imported";
import { keepingImportsOf } from "@civicsmith/world-stances/reevaluating";

const PUBLISHER = "https://harbor.example.org";
const PAGE = { after: null, limit: 200 };
async function* whole(bytes: Uint8Array): AsyncGenerator<Uint8Array> {
  yield bytes;
}

/** Has another team's case accepted whole, and answers a finding of it, and what has that team's page read again. */
export async function theirs(w: World) {
  const writing = keepingImportsOf(w);
  const key = await newKey();
  const { document, manifest, manifestText, files } = await pack(caseOf(), key);
  const [act, by, readAt] = ["BRING-1" as Id<string>, value(parseActor("ann")), at(w.clock.now())];
  const { store } = w.holds(DETERMINATIONS_PACKAGE);
  const producedBy = { component: value(parsePackageName("@civicsmith/slice-above")), version: "0.1.0" };
  async function writes<T>(work: (tx: Transaction) => T): Promise<T> {
    const written = value(transact(store, { producedBy, actor: by }, (tx) => ({ ok: true as const, value: work(tx) })));
    await armImportsHeld(writing);
    await w.settle();
    return written;
  }
  const said: PageSaid = {
    identity: { team: { slug: TEAM, displayName: "Harbor Watch" }, domain: null, logo: null, stake: null },
    matterStake: "stake_none",
    address: `${PUBLISHER}/`,
    readAt,
    editions: null,
    docketWhole: false,
  };
  const put = async (bytes: Uint8Array) => {
    const sha = sha256(bytes);
    value(await putCaseFile(writing, act, sha, whole(bytes), null));
    return sha;
  };
  const manifestSha256 = await put(new TextEncoder().encode(manifestText));
  const come: FileCome[] = [];
  for (const [path, bytes] of files) come.push({ path, is: { held: await put(bytes) }, from: null, by });
  const all = come.flatMap(({ path, is }) => ("held" in is ? [{ sha256: is.held, path }] : []));
  const ctx = await w.as("ann");
  const { edition } = await writes((tx) => {
    assert.deepEqual(keepCaseFiles(writing, tx, act, [{ sha256: manifestSha256, path: MANIFEST_PATH }, ...all]), []);
    const keys = [{ key: key.key, revoked: false }];
    return value(
      keepEdition(writing, tx, ctx, {
        ...{ act, since: readAt, by, manifest, manifestSha256, document, signer: key.key, said, files: come },
        from: `${PUBLISHER}/public/cases/${document.case}`,
        keys: { address: `${PUBLISHER}/`, givenBy: "member", readAt, team: TEAM, keys },
        into: "beside",
        again: false,
      }),
    );
  });
  const its = { imported: edition.imported, edition: edition.edition };
  const { seen } = await w.done("ann", importedEdition, its);
  const { items: gaps } = await w.done("ann", importedGaps, { at: its, finding: null, ...PAGE });
  await w.done("ann", acceptImported, {
    at: its,
    seen,
    findings: "all",
    gaps: gaps.map(({ gap }) => ({ gaps: [gap], says: "We can do without." })),
    checked: "We read the minutes.",
    credit: "team",
    reason: "It holds.",
  } as never);
  const { items } = await w.done("ann", importedFindings, { at: its, ...PAGE });
  const ref = items.find(({ ref: { finding } }) => String(finding) === LEASED)?.ref ?? assert.fail("no such finding");
  const page = (over: Partial<PageSaid>) =>
    writes((tx) => keepSaid(writing, tx, edition.imported, { ...said, ...over, readAt: at(w.clock.now()) }));
  const pageSays = (matterStake: PageSaid["matterStake"]) => page({ matterStake });
  /** Has the page list every document of the edition as deleted, or none. */
  const pageLists = (isDeleted: boolean) => {
    const why = { ground: "unlawful_to_hold", reason: "It named a child." } as const;
    const materials = [...new Set(all.map(({ sha256: sha }) => sha))];
    const stamps = isDeleted
      ? materials.map((material, n) => ({
          at: readAt,
          is: "document_deleted" as const,
          entry: n + 2,
          material,
          ...why,
        }))
      : [];
    return page({
      editions: [
        {
          edition: its.edition,
          document: manifest.document,
          publishedAt: readAt,
          standing: { newest: null, withdrawn: false, stamps },
        },
      ],
    });
  };
  const { imported, finding } = ref;
  const asked: FindingAsked = { from: "accepted", imported, edition: its.edition, finding };
  return { at: its, finding: asked, pageSays, pageLists };
}
