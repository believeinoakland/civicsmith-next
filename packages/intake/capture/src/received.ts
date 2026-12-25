// What reaches the record by another package's hand: a file that waits in the inbox and is pulled from it, a file of a
// case another team published, and a source cited that cannot be captured.
import { armAttestations } from "@civicsmith/intake-attestations";
import { type MemberGone, readPublicAddress } from "@civicsmith/intake-fetch";
import { type Id, type JsonValue, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ImportedEdition, PartOfRegister } from "@civicsmith/kernel-provenance";
import {
  type Actor,
  askHold,
  type GroundIncomplete,
  type HoldInPlace,
  type HoldUnknown,
  joinTransaction,
  putFile,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  AlreadyHeld,
  Captured,
  Capturing,
  DocumentUnknown,
  FileNotWaiting,
  FilesUnavailable,
  GivingWay,
  GradeNote,
  HeldOpenly,
  InformationId,
  LetterMalformed,
  LimitRefused,
  OverLimit,
  Pulled,
  Purpose,
  PurposeUnknown,
  WaitingFiles,
  Weighing,
  WordsMalformed,
} from "../contract.ts";
import { keyOf } from "./address.ts";
import { createDocument } from "./bundle.ts";
import { expungeIn } from "./expunge.ts";
import { arrive, askFor, type Filing, fileArrival, weigh } from "./filing.ts";
import { noteOf, strongest } from "./grade.ts";
import { weighingOf } from "./held.ts";
import { loosen, spare, unname } from "./keep.ts";
import { nextNumber } from "./numbers.ts";
import { accept, must, refuse } from "./outcome.ts";
import { filedOutcome } from "./outcomes.ts";
import { documentRow, ownSession, seesPurpose } from "./sight.ts";
import { CaptureState, idOf, runIn } from "./state.ts";
import { DOCUMENT, WAITING_FILE } from "./tables.ts";
import { judgeTaken, overCode, piecesOf, type Taken, takeIn } from "./take.ts";
import { isReceivedLetter, limitsRefused } from "./uploads.ts";
import { json, said, saidOrNull, textOrNull, written } from "./values.ts";

/** What is kept of a file as it waits: what it is, or that it is over the largest of its kind. */
type Waited = { readonly took: Taken } | { readonly over: OverLimit };

// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
// canon:kdt899 — What arrives at the doorbell is material, never an act
export function waitingFiles(capturing: Capturing): WaitingFiles {
  const state = CaptureState.of(capturing);
  return Object.freeze({
    put: async (digest, bytes) => {
      if (sha256(bytes) !== digest) return refuse("digest_mismatch");
      const holder = `waiting:${digest}`;
      if (!spare(state, digest, bytes.length, holder)) return refuse("files_unavailable");
      const put = await putFile(state.given.files, digest, bytes);
      if (!put.ok) return put;
      // What it is is told now, while its bytes are at hand: a pull joins the inbox's own transaction and reads none.
      const file = { capture: digest, bytes: bytes.length, parts: [] };
      const end = await judgeTaken(state, file, bytes, { mediaType: null, address: null });
      if (end === "files_unavailable") return refuse(end);
      const waited: Waited = "over" in end ? { over: overCode(end) } : { took: end.took };
      state.write(null, (tx) => {
        runIn(
          tx,
          sql`INSERT INTO ${WAITING_FILE} (capture, bytes, taken) VALUES (${digest}, ${bytes.length}, ${written(waited)}) ON CONFLICT DO NOTHING`,
        );
        unname(tx, holder);
      });
      return accept(true);
    },
    drop: async (digest) => {
      state.write(null, (tx) => {
        runIn(tx, sql`DELETE FROM ${WAITING_FILE} WHERE capture = ${digest}`);
        loosen(tx, digest);
      });
      await state.arm();
      return accept(true);
    },
  } satisfies WaitingFiles);
}

type PullCode =
  | "not_a_session"
  | "capability_missing"
  | FileNotWaiting
  | WordsMalformed
  | "observation_malformed"
  | LetterMalformed
  | PurposeUnknown
  | OverLimit
  | LimitRefused
  | HeldOpenly;

// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
export function admitPulled(
  capturing: Capturing,
  tx: Transaction,
  ctx: CallContext,
  pulled: Pulled,
): Outcome<Captured | AlreadyHeld, PullCode> {
  const state = CaptureState.of(capturing);
  const own = joinTransaction(tx, state.given.store);
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const [waiting] = runIn(own, sql`SELECT * FROM ${WAITING_FILE} WHERE capture = ${pulled.capture}`);
  if (waiting === undefined || Number(waiting.bytes) !== pulled.bytes) return refuse("file_not_waiting");
  const { name, mediaType, note } = pulled;
  if (![name, mediaType].every(saidOrNull)) return refuse("words_malformed");
  if (pulled.receipt.trim() === "") return refuse("observation_malformed");
  if (!isReceivedLetter(pulled.letter)) return refuse("letter_malformed");
  if (!seesPurpose(state, ctx, pulled.purpose)) return refuse("purpose_unknown");
  const waited = json<Waited>(waiting.taken);
  if ("over" in waited) return refuse(waited.over);
  const limits = limitsRefused(state, ctx, pulled.limitedTo);
  if (limits !== null) return refuse(limits);
  // canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
  const filed = fileArrival(state, own, ctx, {
    taken: waited.took,
    name: name === null ? null : { text: name, fromAddress: false },
    mediaType,
    note,
    address: null,
    served: { by: "no_address", at: null },
    observed: () => ({
      route: "doorbell",
      locator: { locator: "in_hand", custody: pulled.receipt },
      source: { source: "unnamed_sender", receipt: pulled.receipt },
    }),
    route: "doorbell",
    came: "pulled",
    parent: null,
    signedIn: null,
    place: null,
    unprotected: false,
    member: ctx.caller,
    evidence: pulled.evidence,
    letter: { letter: pulled.letter, by: ctx.caller, rests: "member" },
    weighing: { ...pulled.weighing, by: ctx.caller },
    purpose: pulled.purpose,
    asker: ctx.caller,
    limitedTo: pulled.limitedTo,
    archiveSave: "declined",
    fetched: false,
    transport: null,
    validators: null,
    rendered: null,
    redacted: null,
  });
  if (!filed.ok) {
    if (filed.code === "assistant_capture" || filed.code === "capturer_as_source")
      throw new TypeError(`capture: a pulled file was refused by provenance (${filed.code})`);
    return filed as Outcome<never, PullCode>;
  }
  return accept(filedOutcome(state, ctx, filed.value.document, filed.value.held));
}

// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
// canon:rwrmga — Every submission carries its classification and its criticality
export async function admitImported(
  capturing: Capturing,
  ctx: CallContext,
  observed: ImportedEdition,
  file: AsyncIterable<Uint8Array>,
  name: string | null,
  mediaType: string | null,
  letter: "A" | "B" | "C" | null,
  named?: Actor,
): Promise<
  Outcome<
    Captured | AlreadyHeld,
    | "not_a_session"
    | "capability_missing"
    | MemberGone
    | "assistant_capture"
    | "observation_malformed"
    | OverLimit
    | FilesUnavailable,
    { readonly bytes?: number }
  >
> {
  const state = CaptureState.of(capturing);
  if (ctx.class === "assistant") return refuse("assistant_capture");
  const member = named ?? ctx.caller;
  if (ctx.class === "scheduler") {
    if (named === undefined) throw new TypeError("capture: a file filed in the scheduler's call names its member");
    if (state.given.activeMember(named) !== true) return refuse("member_gone");
  } else {
    if (member !== ctx.caller) throw new TypeError("capture: a member files another team's file in their own name");
    if (!ownSession(state, ctx)) return refuse("not_a_session");
    if (!state.given.contribute(ctx)) return refuse("capability_missing");
  }
  const { address } = observed.locator;
  const holder = `import:${state.drawn()}`;
  const took = await takenIn(state, holder, file, mediaType, address);
  if (!took.ok) return took;
  const filing: Filing = {
    taken: took.value,
    name: name === null ? null : { text: name, fromAddress: false },
    mediaType,
    note: null,
    address,
    served: { by: "stated", at: null },
    observed: () => observed,
    route: "imported",
    came: "imported",
    parent: null,
    signedIn: observed.fetch === null ? null : observed.fetch.signedInAs !== null,
    place: null,
    unprotected: false,
    member,
    evidence: "document",
    letter: { letter: letter === "A" || letter === "B" ? "B" : "C", by: null, rests: "imported" },
    weighing: { classification: "analysis", criticality: "supporting", by: null },
    purpose: { question: null, project: null },
    asker: member,
    limitedTo: null,
    archiveSave: "declined",
    fetched: observed.fetch !== null,
    transport: null,
    validators: null,
    rendered: null,
    redacted: null,
  };
  return await landed(state, ctx, holder, filing);
}

/** Takes in a file another package gives as its bytes arrive, kept for the holder until it is filed. One stopped before
 *  its end is told so, whatever stopped it. */
async function takenIn(
  state: CaptureState,
  holder: string,
  file: AsyncIterable<Uint8Array>,
  mediaType: string | null,
  address: string | null,
): Promise<Outcome<Taken, OverLimit | FilesUnavailable, { readonly bytes?: number }>> {
  let came = 0;
  const pieces = piecesOf(file);
  const next = async () => {
    const piece = await pieces.next();
    if (piece instanceof Uint8Array) came += piece.length;
    return piece;
  };
  const how = { holder, mediaType, stated: null, until: null, from: null, address };
  const took = await takeIn(state, next, how).finally(pieces.stop);
  if (took === "files_unavailable" || "over" in took) {
    state.write(null, (tx) => unname(tx, holder));
    return took === "files_unavailable" ? refuse(took) : refuse(overCode(took), { bytes: came });
  }
  if ("partly" in took) throw new TypeError("capture: a file given by a package broke off without saying so");
  return accept(took.took);
}

/** Files what was taken in for a holder, and arms what follows it. */
async function landed(
  state: CaptureState,
  ctx: CallContext,
  holder: string,
  filing: Filing,
): Promise<Outcome<Captured | AlreadyHeld, "observation_malformed">> {
  const filed = state.commit(ctx.caller, (tx) => {
    const done = fileArrival(state, tx, ctx, filing);
    if (done.ok) unname(tx, holder);
    return done;
  });
  if (!filed.ok) {
    state.write(null, (tx) => unname(tx, holder));
    if (filed.code === "observation_malformed") return refuse(filed.code);
    throw new TypeError(`capture: a file given by a package was refused (${filed.code})`);
  }
  await armAttestations(state.given.attesting);
  await state.arm();
  return accept(filedOutcome(state, ctx, filed.value.document, filed.value.held));
}

// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export async function admitRegisterPart(
  capturing: Capturing,
  ctx: CallContext,
  observed: PartOfRegister,
  file: AsyncIterable<Uint8Array>,
  name: string,
  member: Actor,
): Promise<
  Outcome<
    Captured | AlreadyHeld,
    MemberGone | DocumentUnknown | "observation_malformed" | OverLimit | FilesUnavailable,
    { readonly bytes?: number }
  >
> {
  const state = CaptureState.of(capturing);
  if (ctx.class !== "scheduler" && !(ownSession(state, ctx) && ctx.caller === member))
    throw new TypeError("capture: a register's part is filed in its member's own call or the scheduler's");
  if (state.given.activeMember(member) !== true) return refuse("member_gone");
  const { fetch, fromDocument } = observed;
  const holder = `register:${state.drawn()}`;
  const took = await takenIn(state, holder, file, "text/csv; charset=utf-8", null);
  if (!took.ok) return took;
  const from = fromDocument === null ? null : documentRow(state, fromDocument);
  if (fromDocument !== null && from === null) {
    state.write(null, (tx) => unname(tx, holder));
    return refuse("document_unknown");
  }
  const source = fromDocument === null ? null : strongest(state, fromDocument);
  return await landed(state, ctx, holder, {
    taken: took.value,
    name: { text: name, fromAddress: false },
    mediaType: "text/csv; charset=utf-8",
    note: null,
    // It is one of many parts of what the address serves, so it is no version of that address's document.
    address: null,
    served: { by: "no_address", at: null },
    observed: () => observed,
    route: "register_part",
    came: "register_part",
    parent: null,
    keptFrom: fromDocument as InformationId | null,
    signedIn: fetch === null ? null : fetch.signedInAs !== null,
    place: null,
    unprotected: source?.unprotected ?? false,
    member,
    evidence: "document",
    letter: { letter: source?.letter ?? "B", by: null, rests: "register_part" },
    weighing: null,
    purpose: { question: null, project: null },
    asker: member,
    limitedTo: null,
    archiveSave: "declined",
    fetched: fetch !== null,
    transport: null,
    validators: null,
    rendered: null,
    redacted: null,
  });
}

/** Files a redacted copy of a document in its place, and expunges the document, in one commit. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export async function giveWayToCopy(
  capturing: Capturing,
  ctx: CallContext,
  given: GivingWay,
  file: AsyncIterable<Uint8Array>,
  also: (tx: Transaction, copy: InformationId) => void,
): Promise<
  Outcome<
    { readonly copy: InformationId; readonly underHold: boolean },
    DocumentUnknown | GroundIncomplete | HoldInPlace | HoldUnknown | FilesUnavailable
  >
> {
  const state = CaptureState.of(capturing);
  if (!ownSession(state, ctx)) throw new TypeError("capture: a document gives way to its copy in a member's own call");
  const { document, ground, reason, removed } = given;
  const row = documentRow(state, document);
  if (row === null) return refuse("document_unknown");
  const holder = `register:${state.drawn()}`;
  const mediaType = textOrNull(row.media_type);
  const took = await takenIn(state, holder, file, mediaType, null);
  if (!took.ok) {
    if (took.code === "files_unavailable") return refuse(took.code);
    throw new TypeError(`capture: a redacted copy was not taken (${took.code})`);
  }
  let stood = false;
  const over = { form: "bundle", bundle: document as Id<string> } as const;
  const done = await askHold(state.given.store, over, (hold) => {
    stood = hold.stands !== false;
    return state.commit(ctx.caller, (tx) => {
      const source = documentRow(state, document);
      if (source === null) return refuse("document_unknown");
      const { letter, unprotected } = strongest(state, document);
      const weighing = weighingOf(state, document);
      const filed = must(
        fileArrival(state, tx, ctx, {
          taken: took.value,
          name: row.name === null ? null : { text: String(row.name), fromAddress: false },
          mediaType,
          note: null,
          address: null,
          served: { by: "no_address", at: null },
          observed: () => ({
            route: "redacted",
            original: String(source.capture) as Sha256Hex,
            originalDocument: idOf(document),
            made: "here",
            madeBy: ctx.caller,
            madeAt: state.instant(),
            removed: [removed],
          }),
          route: "redacted",
          came: "redacted",
          parent: { document: idOf<"INFO">(document), made: "redacted", at: null, limits: true },
          signedIn: null,
          place: null,
          unprotected,
          member: String(source.brought_by) as Actor,
          evidence: String(source.evidence) as Filing["evidence"],
          letter: { letter, by: null, rests: "original" },
          weighing: weighing.by === null ? null : weighing,
          purpose: { question: null, project: null },
          asker: ctx.caller,
          limitedTo: null,
          archiveSave: "declined",
          fetched: false,
          transport: null,
          validators: null,
          rendered: null,
          redacted: { withheld: [removed], made: "here", leftOut: [] } as unknown as JsonValue,
        }),
        "the filing of a redacted copy",
      );
      unname(tx, holder);
      also(tx, filed.document);
      const gone = expungeIn(state, tx, ctx, { document, ground, reason, hold });
      return gone.ok ? accept({ copy: filed.document }) : gone;
    });
  });
  if (!done.ok) {
    state.write(null, (tx) => unname(tx, holder));
    return done;
  }
  await armAttestations(state.given.attesting);
  await state.arm();
  return accept({ copy: done.value.copy, underHold: stood });
}

/** Records a source that cannot be captured as a document that holds no bytes. */
// canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export function recordUncaptured(
  state: CaptureState,
  ctx: CallContext,
  given: {
    readonly source: { readonly address: string } | { readonly words: string };
    readonly why: string;
    readonly weighing: Weighing;
    readonly purpose: Purpose;
  },
): Outcome<
  { readonly document: InformationId; readonly grade: GradeNote },
  "address_malformed" | "address_not_https" | "address_not_public" | WordsMalformed | PurposeUnknown
> {
  const { source, why } = given;
  let address: string | null = null;
  if ("address" in source) {
    const read = readPublicAddress(source.address);
    if (!read.ok) return read;
    address = read.value;
  } else if (!said(source.words)) return refuse("words_malformed");
  if (!said(why)) return refuse("words_malformed");
  if (!seesPurpose(state, ctx, given.purpose)) return refuse("purpose_unknown");
  const words = "words" in source ? source.words : null;
  const document = state.write(ctx.caller, (tx) => {
    const made = must(
      createDocument(state, tx, ctx, { capture: null, limitedTo: null, from: null }),
      "the document of a source cited",
    );
    const at = state.instant();
    runIn(
      tx,
      sql`INSERT INTO ${DOCUMENT} (seq, document, uncaptured, name, name_from_address, address, address_key, entered, brought_by, captured_by, limited) VALUES (${nextNumber(tx, DOCUMENT)}, ${made}, ${why}, ${words}, 0, ${address}, ${address === null ? null : keyOf(address)}, ${at}, ${ctx.caller}, ${ctx.caller}, 0)`,
    );
    arrive(
      tx,
      made,
      {
        address,
        served: { by: address === null ? "no_address" : "stated", at: null },
        route: "cited",
        came: "cited",
        note: null,
        parent: null,
        signedIn: null,
        place: null,
        unprotected: false,
        letter: { letter: "C", by: null, rests: "cited_only" },
        transport: null,
        validators: null,
        member: ctx.caller,
      },
      at,
      "same_bytes",
      true,
    );
    weigh(tx, made, { ...given.weighing, by: ctx.caller }, at, null);
    askFor(tx, made, given.purpose, ctx.caller, at);
    return made;
  });
  return accept({ document, grade: noteOf(state, ctx, document) });
}
