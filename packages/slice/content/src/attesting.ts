// A member's word that a text matches the page, and their taking it back.
import type { DocumentNotInUse, WordsMalformed } from "@civicsmith/intake-capture";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type {
  AttestationShown,
  AttestationUnknown,
  AttestationWithdrawn,
  AttestedAlready,
  AttestingOver,
  ContentShown,
  ContentStale,
  ContentUnknown,
  NothingToAttest,
  OwnTyping,
  PieceAsked,
  WordsChanged,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { pieceAt } from "./pieces.ts";
import { keyOf } from "./places.ts";
import { takeUp } from "./proposed.ts";
import { seenPiece } from "./reads.ts";
import {
  type Attested,
  attestationShown,
  attestationStands,
  attestationsOf,
  attestedAs,
  isCurrent,
  shownPiece,
} from "./standing.ts";
import { add, type ContentState } from "./state.ts";
import { ATTESTATION, ATTESTATION_WITHDRAWN } from "./tables.ts";
import { typistOf } from "./typing.ts";
import { isRecordReason, KEPT_WORDS_MAX, said, written } from "./values.ts";
import { Viewer } from "./viewer.ts";

type Refused =
  | ContentUnknown
  | DocumentNotInUse
  | NothingToAttest
  | OwnTyping
  | ContentStale
  | AttestingOver
  | WordsChanged
  | AttestedAlready
  | WordsMalformed;

// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
// canon:vfj8fz — The refusals on the content axis are mechanical preconditions, never another person's approval
export function attestText(
  state: ContentState,
  ctx: CallContext,
  asked: PieceAsked & { readonly shown: string; readonly compared: string },
): Outcome<ContentShown, Refused> {
  const viewer = new Viewer(state, ctx);
  const seen = seenPiece(viewer, asked);
  if (seen === null) return refuse("content_unknown");
  const { piece, holder } = seen;
  const { document, address, place, rests, chain, digest } = piece;
  if (holder.is === "document" && holder.heldFrom !== null) return refuse("document_not_in_use");
  if (digest === null || rests === "own" || rests === "bytes") return refuse("nothing_to_attest");
  // canon:j7dqx8 — A second member's attestation raises a typing; the typist's own attestation is refused
  if (typistOf(state, document, address) === ctx.caller) return refuse("own_typing");
  if (!isCurrent(piece, viewer.current(document))) return refuse("content_stale");
  // canon:6k9gjx — Nothing outside an attested extent inherits the attestation
  if (piece.characters > KEPT_WORDS_MAX) return refuse("attesting_over");
  if (asked.shown !== digest) return refuse("words_changed");
  const isMade = attestationsOf(state, document).some(
    (one) => one.address === address && one.by === ctx.caller && attestationStands(one),
  );
  if (isMade) return refuse("attested_already");
  if (!said(asked.compared)) return refuse("words_malformed");
  state.write(ctx.caller, (tx) => {
    takeUp(tx, piece);
    add(tx, ATTESTATION, {
      id: state.drawn("attestation"),
      document,
      address,
      place: written(place),
      canon: keyOf(place),
      rests,
      chain,
      by_member: ctx.caller,
      at: state.instant(),
      compared: asked.compared,
    });
  });
  return accept(shownPiece(viewer, piece, holder));
}

/** An attestation of the caller's own, of a document they may see. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function ownAttestation(state: ContentState, ctx: CallContext, attestation: string): Attested | null {
  const found = attestedAs(state, attestation);
  if (found === null || found.by !== ctx.caller) return null;
  return new Viewer(state, ctx).document(found.document) === null ? null : found;
}

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function withdrawAttestation(
  state: ContentState,
  ctx: CallContext,
  { attestation, reason }: { readonly attestation: string; readonly reason: string },
): Outcome<AttestationShown, AttestationUnknown | AttestationWithdrawn | WordsMalformed> {
  const found = ownAttestation(state, ctx, attestation);
  const piece = found === null ? null : pieceAt(state, found.document, found.address);
  if (found === null || piece === null) return refuse("attestation_unknown");
  if (found.withdrawn !== null) return refuse("attestation_withdrawn");
  if (!isRecordReason(reason)) return refuse("words_malformed");
  const withdrawn = { at: state.instant(), reason };
  state.write(ctx.caller, (tx) =>
    add(tx, ATTESTATION_WITHDRAWN, { id: found.id, document: found.document, ...withdrawn }),
  );
  return accept(attestationShown({ ...found, withdrawn }, piece));
}
