// The world of this package's tests: what it rests on, started by the shared starters, and itself over it.
import assert from "node:assert/strict";
import { localDay } from "@civicsmith/found-civil-time";
import {
  approveRedaction,
  archiveEntries,
  beginUpload,
  putUploadPart,
  redactDocument,
  registerRestingReader,
} from "@civicsmith/intake-capture";
import { type Id, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import { INQUIRY_PACKAGE } from "@civicsmith/slice-inquiry";
import type { CourtOrder, EditionRef } from "@civicsmith/slice-publication";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, bytesOf, type Given, starter, TIPS, value, type World } from "@civicsmith/world";
import { type About, carried, placed, published } from "@civicsmith/world/editions";
import { bring, capturingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { contentsOf } from "@civicsmith/world/slice-content";
import { concluded, inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import {
  DOCKET_ITEMS,
  DOCKET_PACKAGE,
  type EntryDid,
  entryMoved,
  type FilingId,
  type FilingStated,
  RESPONSE_WORK,
  restingReader,
  startDocket,
} from "../../contract.ts";
import { State } from "../../src/state.ts";

export const docketOf = starter("slice-docket", (w) => {
  const own = w.holds(DOCKET_PACKAGE);
  const docket = value(
    startDocket({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      record: own.record(),
      work: own.work([RESPONSE_WORK]),
      items: own.items(DOCKET_ITEMS),
      sources: sourcesOf(w),
      capturing: capturingOf(w),
      fetching: fetchingOf(w),
      safety: safetyOf(w),
      contents: contentsOf(w),
      publication: publicationOf(w),
      contribute: w.authority.contribute,
      owners: w.authority.owners,
      hidden: w.authority.hidden,
      jurisdiction: w.jurisdiction,
      demandKinds: w.demandKinds,
      today: () => String(localDay(instantAt(w.clock.now(), "second"), "America/Halifax")),
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerRestingReader(capturingOf(w), DOCKET_PACKAGE.name, restingReader(docket)));
  return docket;
});

export function world(state: DurableObjectState, env: CasesEnv, given: Omit<Given, "resting"> = {}) {
  const w = begin(state, env, { ...given, resting: [DOCKET_PACKAGE.name, INQUIRY_PACKAGE.name] });
  inquiriesOf(w);
  docketOf(w);
  return w;
}

/** A case of one edition, published. */
export async function aCase(w: World, names: Pick<About, "office" | "people"> = {}) {
  const paper = await bring(w, "The Board approved the lease.\n");
  const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document as never);
  const about = { project: TIPS, question, papers: [paper] };
  return { ...(await published(w, { ...about, ...names })), about };
}
export const response = (of: string, over: object = {}) =>
  ({
    kind: "response",
    case: of,
    edition: 1,
    reason: "They answered us.",
    from: { who: "subject", name: "The Port Board" },
    received: "2026-12-22",
    origin: "A letter to the team",
    contests: true,
    namesPrivatePerson: false,
    where: { on: "public" },
    inPlaceOf: null,
    homeDetails: "none",
    ...over,
  }) as unknown as FilingStated & { readonly kind: "response" };
export const NEIGHBOR = { from: { who: "other", name: "A neighbor" } } as const;
export const outcome = (of: string, over: object = {}) =>
  ({
    kind: "outcome",
    case: of,
    edition: 1,
    reason: "It came.",
    outcome: "success",
    on: "2026-12-22",
    says: "The lease was put to a vote.",
    drafted: null,
    origin: "By mail",
    printed: { is: "none" },
    ...over,
  }) as unknown as FilingStated;
/** Places a court order on a case's docket, without its copy. */
export async function orders(w: World, on: EditionRef, says: string, order: CourtOrder): Promise<void> {
  const { document, bytes } = await bring(w, "It is ordered.");
  const captured = { sha256: carried(w, bytes), sealed: false, copy: null, origin: "The court", grade: null } as const;
  const body = { kind: "court_order", shelf: "listed", order, says } as const;
  const stated = { ...captured, archived: null, carried: false } as const;
  await placed(w, on, { ...body, captured: stated }, "ann", { brings: document });
}
/** What a filing made from a document of the record rests on, where its arrival needs no asking. */
export const on = (document: string) => ({ document, came: null });
/** Says, as the package that places entries does in a commit of its own, what became of a filing's entry. */
export function moves(w: World, filing: string, did: EntryDid): string {
  const docket = docketOf(w);
  const done = State.of(docket).transact(null, (tx) => entryMoved(docket, tx, filing as FilingId, did));
  return done.ok ? "accepted" : done.code;
}
/** How a member states and weighs what somebody sent. */
export const STATED = {
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
} as const;
export const zipped = async (bytes: Uint8Array) => {
  const all = new Response(new Blob([new Uint8Array(bytes)]).stream().pipeThrough(new CompressionStream("gzip")));
  return new Uint8Array(await all.arrayBuffer());
};
/** The archive of one text with another name stated in it, so that the same file stands in both. */
export const renamed = async (text: string) => {
  const packed = await zipped(bytesOf(text));
  const head = [...packed.slice(0, 3), 8, ...packed.slice(4, 10)];
  return Uint8Array.from([...head, ...bytesOf("a.txt\0"), ...packed.slice(10)]);
};
/** The document that the one file of an archive became. */
export const fileOf = async (w: World, archive: string) => {
  const asked = { document: archive, state: null, after: null, limit: 1 };
  const [entry] = (await w.done("ann", archiveEntries, asked)).entries.items;
  assert.ok(entry !== undefined && "document" in entry.state && entry.state.document !== null);
  return entry.state.document as string;
};
/** A redacted copy of a document that the project may hold alone, approved for the whole team: a text, or an archive as its
 *  bytes. */
export const redacted = async (
  w: World,
  document: Id<string>,
  text: string | Uint8Array,
  removes = "home_address",
  copyTo = "team",
) => {
  const bytes = typeof text === "string" ? bytesOf(text) : text;
  const name = typeof text === "string" ? "copy.txt" : "copy.txt.gz";
  const file = { sha256: sha256(bytes), bytes: bytes.length, name, mediaType: null, limitedTo: null };
  const arrival = { came: "given", from: "me", where: null };
  const purpose = { question: null, project: null };
  const { upload } = await w.done("ann", beginUpload, { ...file, ...STATED, arrival, purpose } as never);
  await w.done("ann", putUploadPart, { upload, index: 0, bytes });
  const removals = [{ place: { at: "page", page: 0 }, class: removes, reason: "A home." }];
  const copy = { made: "by_member", upload };
  const { redaction } = await w.done("ann", redactDocument, { document, removals, copy } as never);
  await w.settle();
  const { approved } = await w.done("ann", approveRedaction, {
    redaction,
    copyTo,
    reason: "It is covered.",
  } as never);
  await w.settle();
  return approved?.document ?? assert.fail("it was approved");
};
