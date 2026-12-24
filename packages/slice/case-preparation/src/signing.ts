// What the package that signs a case takes from here: the case whole, every check run again over its own text, a last
// look in the turn it becomes public, and each file the published record says it is owed.
import { heldDocuments } from "@civicsmith/intake-capture";
import { readForUse } from "@civicsmith/intake-file-safety";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import {
  type CaseDocument,
  type CaseFileEntry,
  type Material,
  writeExtractedText,
} from "@civicsmith/slice-case-document";
import { type Content, contentNamed, readCopy, readObservation } from "@civicsmith/slice-content";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { tokenOf } from "./attest.ts";
import { isObservation } from "./carried.ts";
import { faultsOf } from "./checks.ts";
import { unitsOf, WHOLE } from "./materials.ts";
import { accept, refuse } from "./outcome.ts";
import { composedAgain, documentOf, shownOf } from "./reads.ts";
import { entered } from "./sight.ts";
import { attributedOf } from "./sources.ts";
import { type Prepared, preparedAt, settle, standsNow } from "./standing.ts";
import { getText, PreparingState, type Shelf } from "./state.ts";
import { utf8 } from "./values.ts";

/** The prepared case a call for signing is of, where its caller is the owner who prepared it. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
// canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
function forSigner(state: PreparingState, ctx: CallContext, project: Id<string>, id: unknown) {
  const place = entered(state, ctx, project);
  const one = place === null || typeof id !== "string" ? null : preparedAt(place.shelf, id);
  if (place === null || one === null) return refuse("preparation_unknown");
  if (!place.isOwner) return refuse("not_an_owner");
  if (one.by !== ctx.caller) return refuse("prepared_by_another");
  return accept({ shelf: place.shelf, one });
}

export const preparedFor: typeof C.preparedFor = (preparing, ctx, project, preparation) => {
  const found = forSigner(PreparingState.of(preparing), ctx, project, preparation);
  if (!found.ok) return found;
  const { shelf, one } = found.value;
  const text = getText(shelf, `${one.id}:text`);
  if (standsNow(shelf, one).is !== "held" || text === null) return refuse("not_held");
  const { state, unseen, ...shown } = shownOf(shelf, ctx, one);
  void state;
  void unseen;
  return accept({ ...shown, project: shelf.project, text, document: documentOf(text) });
};

/** The case a signing call was given, found again: the caller's own, and held or untold. */
function again(preparing: C.Preparing, ctx: CallContext, prepared: C.PreparedCase) {
  const found = forSigner(PreparingState.of(preparing), ctx, prepared.project, prepared.preparation);
  if (!found.ok) return found;
  const { shelf, one } = found.value;
  const state = standsNow(shelf, one);
  if (state.is === "void" || state.is === "published") return refuse("not_held", { state });
  return accept({ shelf, one, state });
}

// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
export const recheck: typeof C.recheck = async (preparing, ctx, prepared) => {
  const found = again(preparing, ctx, prepared);
  if (!found.ok) return found;
  const { shelf, one } = found.value;
  const at = shelf.state.instant();
  const now = await composedAgain(shelf, ctx, one);
  if (now === null) return refuse("not_held", { state: standsNow(shelf, one) });
  const faults = await faultsOf(ctx, { document: prepared.document, now });
  // Read again after the waiting, since what moved meanwhile was not in what was composed.
  const state = standsNow(shelf, one);
  if (faults.length > 0 || now.wants.length > 0 || state.is !== "held")
    return refuse("case_not_ready", { state, faults, wants: now.wants });
  return accept({ at });
};

/** The documents of which the case says more of a source than may be told now. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
function lapsedSources(shelf: Shelf, ctx: CallContext, document: CaseDocument): readonly Sha256Hex[] {
  const isTold = (material: Material): boolean => {
    if (isObservation(material.document)) return true;
    const now = attributedOf(shelf.state, ctx, material.document);
    if (now === null) return false;
    const isWithheld = material.source !== null && "withheld" in material.source;
    if (isWithheld || now.isWithheld) return isWithheld && now.isWithheld;
    if (now.told.rests !== "named") return true;
    return (
      material.source !== null &&
      "named" in material.source &&
      now.named?.named === material.source.named &&
      now.named.basis === material.source.basis
    );
  };
  return document.materials.filter((one) => !isTold(one)).map(({ sha256: digest }) => digest);
}

// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const lastLook: typeof C.lastLook = (preparing, ctx, prepared) => {
  const found = again(preparing, ctx, prepared);
  if (!found.ok) return found;
  const { shelf, state } = found.value;
  const lapsed = lapsedSources(shelf, ctx, prepared.document);
  if (lapsed.length === 0 && state.is === "held") return accept(true);
  const faults = lapsed.map(
    (material): C.CaseFault => ({
      check: "source_not_consented",
      told: "owners",
      finding: null,
      leg: null,
      material,
      calculation: null,
      determination: null,
      outcome: null,
      axis: null,
      part: null,
      sentence: null,
      name: null,
      hour: null,
    }),
  );
  return refuse("case_not_ready", { state, faults });
};

// ---- the files ----

type Bytes = { readonly bytes: Uint8Array; readonly size: number };
const cut = (whole: Uint8Array, { offset, length }: { readonly offset: number; readonly length: number }): Bytes => ({
  bytes: whole.slice(offset, offset + length),
  size: whole.length,
});

// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const readOwedFile: typeof C.readOwedFile = async (preparing, ctx, prepared, file, range) => {
  const found = forSigner(PreparingState.of(preparing), ctx, prepared.project, prepared.preparation);
  if (!found.ok) return refuse("preparation_unknown");
  const { shelf, one } = found.value;
  const isRange =
    Number.isSafeInteger(range.offset) && Number.isSafeInteger(range.length) && range.offset >= 0 && range.length > 0;
  if (!isRange) return refuse("range_malformed");
  if (standsNow(shelf, one).is !== "held") return refuse("not_held");
  if (typeof file.as === "string") return refuse("file_not_owed");
  const read = await bytesOf(shelf, ctx, one, prepared.document, file.as, file.sha256, range);
  // What is given is never taken back, so whether it may be is judged again as it is given.
  return standsNow(shelf, one).is === "held" ? read : refuse("not_held");
};

type Read = Awaited<ReturnType<typeof C.readOwedFile>>;
async function bytesOf(
  shelf: Shelf,
  ctx: CallContext,
  one: Prepared,
  document: CaseDocument,
  entry: CaseFileEntry,
  digest: Sha256Hex,
  range: { readonly offset: number; readonly length: number },
): Promise<Read> {
  const { given } = shelf.state;
  if (entry.is === "calculation_input" || entry.is === "workbook") {
    if (entry.is === "calculation_input") {
      const text = getText(shelf, `${one.id}:file:${entry.sha256}`);
      return text === null || entry.sha256 !== digest ? refuse("file_not_owed") : accept(cut(utf8(text), range));
    }
    const isStated = document.calculations.some(({ workbook }) => workbook?.copy === digest);
    const pin = one.pins.documents.find(({ copy }) => copy === digest);
    return !isStated || pin === undefined ? refuse("file_not_owed") : copyOf(shelf, ctx, pin.document, digest, range);
  }
  if (!("material" in entry)) return refuse("file_not_owed");
  const material = document.materials.find((held) => held.sha256 === entry.material);
  const pin =
    material === undefined ? undefined : one.pins.documents.find((held) => held.document === material.document);
  if (material === undefined || pin === undefined || pin.capture === null) return refuse("file_not_owed");
  switch (entry.is) {
    case "original": {
      // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
      if (material.travels.as !== "whole" || digest !== material.sha256) return refuse("file_not_owed");
      return isObservation(pin.document)
        ? accountOf(shelf, ctx, pin.document, digest, range)
        : fromUse(await readForUse(given.safety, ctx, pin.document, null, range));
    }
    case "extracted_text": {
      if (material.text !== digest) return refuse("file_not_owed");
      const text = await textOf(shelf, ctx, one, material);
      return text === null || sha256(text) !== digest ? refuse("file_absent") : accept(cut(utf8(text), range));
    }
    case "copy":
      return "copy" in material.travels && material.travels.copy === digest
        ? copyOf(shelf, ctx, pin.document, digest, range)
        : refuse("file_not_owed");
    case "attestation": {
      const isStated = material.attestations.some((held) => held.by === "timestamp" && held.token === digest);
      if (!isStated) return refuse("file_not_owed");
      const token = tokenOf(shelf, ctx, { document: pin.document, capture: pin.capture }, digest);
      return token === null ? refuse("file_absent") : accept(cut(token, range));
    }
    case "container": {
      if (material.travels.as !== "whole" || material.travels.container !== digest) return refuse("file_not_owed");
      const from = heldArchive(shelf, ctx, pin.document);
      return from === null ? refuse("file_absent") : fromUse(await readForUse(given.safety, ctx, from, null, range));
    }
    default:
      return refuse("file_not_owed");
  }
}
const fromUse = (read: Awaited<ReturnType<typeof readForUse>>): Read => {
  if (read.ok) return read;
  if (read.code === "range_malformed" || read.code === "files_unavailable") return refuse(read.code);
  return refuse("file_absent");
};
async function copyOf(
  shelf: Shelf,
  ctx: CallContext,
  document: Id<string>,
  copy: Sha256Hex,
  range: { readonly offset: number; readonly length: number },
): Promise<Read> {
  const read = await readCopy(shelf.state.given.contents, ctx, document, copy, range);
  if (read.ok) return read;
  return read.code === "range_malformed" || read.code === "files_unavailable"
    ? refuse(read.code)
    : refuse("file_absent");
}
const heldArchive = (shelf: Shelf, ctx: CallContext, document: Id<string>): Id<string> | null =>
  heldDocuments(shelf.state.given.capturing, ctx, [document])[0]?.cutFrom ?? null;

async function accountOf(
  shelf: Shelf,
  ctx: CallContext,
  observation: Id<string>,
  digest: Sha256Hex,
  range: { readonly offset: number; readonly length: number },
): Promise<Read> {
  const read = await call(shelf.state.given.ops, ctx, readObservation, { observation });
  if (!read.ok) return refuse("file_absent");
  const bytes = utf8(read.value.words);
  return sha256(read.value.words) === digest ? accept(cut(bytes, range)) : refuse("file_absent");
}

/** The text a case carries with a document, made again from the reading it was made of. */
async function textOf(shelf: Shelf, ctx: CallContext, one: Prepared, material: Material): Promise<string | null> {
  if (isObservation(material.document)) {
    const read = await call(shelf.state.given.ops, ctx, readObservation, { observation: material.document });
    const passages = documentPlaces(await citedIn(shelf, ctx, one, material.document));
    return read.ok ? writeExtractedText([{ extent: passages, text: read.value.words }]) : null;
  }
  const units = unitsOf(
    shelf,
    ctx,
    { document: material.document, cited: await citedIn(shelf, ctx, one, material.document) },
    material.travels,
  );
  return units === null ? null : writeExtractedText(units);
}
const documentPlaces = (cited: readonly Content[]) => cited[0]?.place ?? WHOLE;
async function citedIn(
  shelf: Shelf,
  ctx: CallContext,
  { pins }: Prepared,
  document: Id<string>,
): Promise<readonly Content[]> {
  const pieces = pins.pieces.filter((one) => one.document === document);
  return contentNamed(shelf.state.given.contents, ctx, pieces).filter((one) => one !== null);
}

// ---- once it is published ----

// canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const preparedWasPublished: typeof C.preparedWasPublished = (preparing, project, preparation, as) => {
  const state = PreparingState.of(preparing);
  const isHeld = state.given.everyProject().some((held) => held === project);
  const shelf = isHeld ? state.shelf(project) : null;
  const one = shelf === null ? null : preparedAt(shelf, preparation);
  if (shelf === null || one === null) return refuse("preparation_unknown");
  const isThat = one.at.case === as.case && one.at.edition === as.edition;
  const edition = editionsOf(state.given.publication, as.case).find((held) => held.edition === as.edition);
  if (!isThat || edition === undefined || edition.sha256 !== one.sha256) return refuse("edition_unknown");
  closePublished(shelf, one);
  return accept(true);
};
/** Closes a prepared case whose text is published: a second call changes nothing. */
export function closePublished(shelf: Shelf, one: Prepared): void {
  const { state, project } = shelf;
  // The outcomes it states wait for no edition any more, said first and said again where this was stopped.
  if (one.pins.outcomes.length > 0) state.determinations?.published(project, one.pins.outcomes, one.at);
  if (one.stands === "published") return;
  shelf.write(null, (tx) => settle(tx, shelf, one, { is: "published" }));
}
