// The contract of `found/text-chain`: the rules of the transcription provenance chain. How the text at an extent was
// produced, written out as its ordered steps, each naming what performed it; the derivation cap those steps support,
// for the whole document or one page of it; what a chain covers; and the confidence and anchor a machine reading
// carries. It holds no engine and no calibration: a step's letter and its calibration's id arrive from the caller.
// Pure: no storage, no clock, no words. Attestation and the grade a leg may claim are `slice/content`'s; the reading
// ladder and the calibrations themselves are `intake/acquisition`'s.

import type { Extent, Rect } from "@civicsmith/found-passages";
import { anchorOf as anchorOfImpl } from "./src/anchor.ts";
import {
  appendStep as appendStepImpl,
  convertedChain as convertedChainImpl,
  layerChain as layerChainImpl,
  mergedChain as mergedChainImpl,
} from "./src/build.ts";
import { canonicalChain as canonicalChainImpl } from "./src/canonical.ts";
import { derivationCap as derivationCapImpl, stepCovers as stepCoversImpl } from "./src/cap.ts";
import {
  applyConfidenceFloor as applyConfidenceFloorImpl,
  confidenceOf as confidenceOfImpl,
} from "./src/confidence.ts";
import { machineReadKinds as machineReadKindsImpl, stepKinds as stepKindsImpl } from "./src/kinds.ts";
import {
  calibrationsOf as calibrationsOfImpl,
  chainKindFor as chainKindForImpl,
  isTranscribed as isTranscribedImpl,
  terminalStep as terminalStepImpl,
  tiersEvidenced as tiersEvidencedImpl,
} from "./src/questions.ts";
import { readChain as readChainImpl } from "./src/read.ts";

// ---- the kinds of step ----

/** The kinds of step a chain is written in. */
// canon:qc1at8 — Extraction method
export type StepKind =
  /** The document's own text layer, decoded through the file's own character map: itself a transcription made by
   *  whoever produced the file. */
  | "layer"
  /** A page turned into pixels, rendered or taken from the one image the page paints. */
  | "pixels"
  /** An OCR engine reading pixels. */
  | "ocr"
  /** A model that rewrote text another step produced: cleaning, joining, correcting. */
  | "ai"
  /** A model that read a page that is only a picture, producing its text. */
  | "ai_transcription"
  /** A conversion of the document, made by whoever served it before any text was read, such as a hosted office
   *  document's export. */
  | "convert"
  /** A member's typing of what a page says. */
  | "typed"
  /** A member's check of the text against the page: verification, never derivation. */
  | "attested";

/** The fields a step may be required to name. */
export type NamedField = "engine" | "version" | "format" | "member";

/** What a kind of step is, read by every rule here so that no rule tests a kind's name. `role`: a derivation produced
 *  or changed the text and only ever weakens it; a verification checked it and takes no part in the cap. `tier`: the
 *  rung of the extraction ladder the kind is (`step` where the step states its own, `null` where the kind is no
 *  rung). `machine`: an engine read or rewrote the text. `names`: the fields a step of the kind must name, each a
 *  non-blank text. `place`: `first` where a step of the kind stands only at the head of a chain, `after_derivation`
 *  where it works on text a derivation step before it produced, `anywhere` otherwise. `letter`: `measured` where a
 *  letter may be stated, `calibrated` only beside the calibration it rests on, `never` where a letter is refused. */
export interface StepKindDeclaration {
  readonly role: "derivation" | "verification";
  readonly tier: number | "step" | null;
  readonly machine: boolean;
  readonly names: readonly NamedField[];
  readonly place: "first" | "after_derivation" | "anywhere";
  readonly letter: "measured" | "calibrated" | "never";
}

/** Every kind of step with its declaration. */
// canon:e9kdw0 — A chain, never a token
// canon:ka42q5 — A conversion made at fetch time is a step in the chain, ahead of the text layer
// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
// canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
// canon:aavje3 — A member's typing is a step of its own kind in the chain: its cap undetermined by declaration, and a letter on it refused
// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
export const stepKinds: { readonly [K in StepKind]: StepKindDeclaration } = stepKindsImpl;

/** The kinds whose step is an engine reading or rewriting the text, in the order `stepKinds` lists them. */
export const machineReadKinds: readonly StepKind[] = machineReadKindsImpl;

// ---- the chain ----

/** A letter of the capture scale a step's fidelity can support, from A down to C. */
// canon:xxh3eq — There is no third scale: fidelity bounds the capture grade as its weakest link
// canon:8399w9 — Capture grade
export type CapLetter = "A" | "B" | "C";

/** The pages of the document a derivation step covers, by index from zero, and, where two parts of one document
 *  cover a page in common, the index of the part the step belongs to. */
export interface StepPages {
  readonly kind: "pages";
  readonly pages: readonly number[];
  readonly part?: number;
}

/** One step: its kind and what performed it. `engine` names the engine, model, AI function or converting host;
 *  `version` its version; `format` what a conversion produced; `member` the member who typed or checked the text and
 *  `at` when; `tier` the ladder's rung a text layer was decoded on (`null` where not recorded); `container` the
 *  container a text layer was read from; `cap` the strongest letter the step can support, a measurement, `null` where
 *  unmeasured; `calibration` the id of the calibration that letter rests on; `measuredBy` where the letter was
 *  measured, as written; `textSha256` the digest of the text a member typed. `extent` is the pages a derivation step
 *  covers: absent or `null` for the whole document, a `StepPages` for those pages only, and any other value, kept as
 *  given, for pages that cannot be read off. Fields of a step read from outside that this grammar does not name are
 *  kept as given and mean nothing here, so a chain read back is the chain that was written. */
export interface Step {
  readonly step: StepKind;
  readonly engine?: string | null;
  readonly version?: string | null;
  readonly format?: string | null;
  readonly member?: string | null;
  readonly at?: string | null;
  readonly tier?: number | null;
  readonly container?: string | null;
  readonly cap?: CapLetter | null;
  readonly calibration?: string | null;
  readonly measuredBy?: string | null;
  readonly textSha256?: string | null;
  readonly extent?: unknown;
}

declare const chainBrand: unique symbol;

/** A chain: one or more steps in the order they happened, each well formed and no derivation stronger than what it
 *  received. Made only by this package's readers and builders. */
// canon:60vvqp — Chain
// canon:e9kdw0 — A chain, never a token
export type Chain = readonly Step[] & { readonly [chainBrand]: true };

/** The value is a single label where a chain of steps was wanted. */
// canon:e9kdw0 — A chain, never a token
export interface ChainCollapsed {
  readonly ok: false;
  readonly code: "chain_collapsed";
}

/** The value is not a list of steps, or names none. */
export interface ChainEmpty {
  readonly ok: false;
  readonly code: "chain_empty";
}

/** The step at `index` is not an object, or not one a stored row holds as given: it holds a cycle, a number that is
 *  not finite, a value JSON cannot hold (a function, a symbol, a big integer, `undefined` in a list), an object of a
 *  class, or a field that throws when read. */
export interface StepShape {
  readonly ok: false;
  readonly code: "step_shape";
  readonly index: number;
}

/** The step at `index` is of no kind this grammar lists. */
export interface StepUnknown {
  readonly ok: false;
  readonly code: "step_unknown";
  readonly index: number;
}

/** The step at `index` does not name a field its kind must name. */
// canon:e9kdw0 — A chain, never a token
export interface StepUnnamed {
  readonly ok: false;
  readonly code: "step_unnamed";
  readonly index: number;
  readonly field: NamedField;
}

/** A field of the step at `index` holds a value of the wrong form: a text field that is not text, a tier that is not
 *  a whole number at or above zero, a cap that is not a letter of `CapLetter`, or a calibration that is not a
 *  non-blank text; or a renamed field (`measuredBy`, `textSha256`) written in the other form than the one read,
 *  refused as `measuredBy`. `null` stands for absent in every field. */
export interface StepFieldInvalid {
  readonly ok: false;
  readonly code: "step_field_invalid";
  readonly index: number;
  readonly field: keyof Step;
}

/** The step at `index` states a letter that only a calibration may give, and names none. */
// canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
export interface LetterUncalibrated {
  readonly ok: false;
  readonly code: "letter_uncalibrated";
  readonly index: number;
}

/** The step at `index` is a member's act, a typing or a check against the page, and states a letter. */
// canon:aavje3 — A member's typing is a step of its own kind in the chain: its cap undetermined by declaration, and a letter on it refused
// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
export interface LetterOnPerson {
  readonly ok: false;
  readonly code: "letter_on_person";
  readonly index: number;
}

/** The step at `index` stands where its kind may not: a kind whose place is `first` anywhere but the head of the
 *  chain, or one whose place is `after_derivation` with no derivation step before it. */
// canon:ka42q5 — A conversion made at fetch time is a step in the chain, ahead of the text layer
// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export interface StepMisplaced {
  readonly ok: false;
  readonly code: "step_misplaced";
  readonly index: number;
}

/** A derivation step claims a stronger letter (`claimed`) than the cap of what it received (`have`). */
// canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
export interface ChainStrengthens {
  readonly ok: false;
  readonly code: "chain_strengthens";
  readonly claimed: CapLetter;
  readonly have: CapLetter;
}

/** Why a step is refused; `index` is the step's place, from zero, in the chain read or the chain it would join. */
export type StepRefused =
  StepShape | StepUnknown | StepUnnamed | StepFieldInvalid | LetterUncalibrated | LetterOnPerson | StepMisplaced;

/** A chain read or built, or why not. */
export type ChainResult = { readonly ok: true; readonly chain: Chain } | ChainCollapsed | ChainEmpty | StepRefused;

/** Takes a value from outside (a stored row, a reader's output) and returns it as a chain, the shape of the whole
 *  judged before any step, each step's kind before its fields and its fields before its place; or refuses it. Each
 *  step is judged as given, before it is copied, and is refused as `step_shape` where the copy would not hold it as
 *  given. Field names are read as stored
 *  (`measured_by`, `text_sha256`) and returned as `measuredBy` and `textSha256`. It does not judge the order of the
 *  steps' letters: a chain written whole is read as written. Never throws. */
// canon:e9kdw0 — A chain, never a token
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
export const readChain: (value: unknown) => ChainResult = readChainImpl;

declare const canonicalChainBrand: unique symbol;

/** A chain's canonical form: the text a content address is taken over, beside the extent's. */
export type CanonicalChain = string & { readonly [canonicalChainBrand]: true };

/** Takes a chain and returns its one canonical form: each step as stored (`measuredBy` written `measured_by`,
 *  `textSha256` written `text_sha256`, every field kept as read, an absent field left out), keys sorted at every
 *  depth, no white space. A chain read from a stored row gives back the form it was stored in, so no imported content
 *  address moves. */
// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
export const canonicalChain: (chain: Chain) => CanonicalChain = canonicalChainImpl;

/** Takes a chain and a step and returns a new chain with the step appended, neither input changed; or refuses the
 *  step as `readChain` would at its place, or a derivation step whose letter is stronger than the chain's cap over the whole
 *  document. A verification step, and a step with no letter, are appended whatever the chain's cap. */
// canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export const appendStep: (chain: Chain, step: Step) => ChainResult | ChainStrengthens = appendStepImpl;

/** The fields of a document's own text layer as one step: the ladder's rung, the container, the letter, its
 *  calibration and where it was measured, each `null` where not stated. */
export interface LayerFields {
  readonly tier?: number | null;
  readonly container?: string | null;
  readonly cap?: CapLetter | null;
  readonly calibration?: string | null;
  readonly measuredBy?: string | null;
}

/** Takes the fields of a text layer and returns the one-step chain it produced, every field present and `null` where
 *  not given; or refuses a field as `readChain` would. */
export const layerChain: (fields: LayerFields) => ChainResult = layerChainImpl;

/** Takes a conversion step and the chain read from the converted bytes and returns a new chain with the conversion
 *  first, neither input changed; or refuses the step as `readChain` would, a step given as the conversion whose
 *  kind's place is not `first` (`step_misplaced` at 0), a step of the chain whose kind's place is `first` (at its
 *  place in the new chain), or a derivation step of the chain whose letter is stronger than the conversion's. */
// canon:ka42q5 — A conversion made at fetch time is a step in the chain, ahead of the text layer
// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
// canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
export const convertedChain: (conversion: Step, chain: Chain) => ChainResult | ChainStrengthens = convertedChainImpl;

/** One stretch of a document with a provenance of its own: its chain and the pages it covers. */
export interface ChainPart {
  readonly chain: Chain;
  readonly pages: readonly number[];
}

/** Takes the parts of a document and returns its chain: `null` for no parts, since a document that never reached a
 *  text surface has no chain; the one part's chain unchanged for one part; otherwise the parts' steps in order, each
 *  derivation step stamped with its part's pages (whole numbers at or above zero, once each, ascending) and, where
 *  two parts share a page, its part's index, the parts counted in order and a part whose own chain is in parts
 *  counting as its parts. A derivation step that already names pages keeps those of them within its part's; one
 *  whose pages cannot be read off keeps its extent as given. Verification steps are copied unstamped. A part whose
 *  pages are none, or name one that is not a whole number at or above zero, covers pages that cannot be read off,
 *  stamped as given with a number that is not finite stored as `null`; so does a step none of whose own pages is
 *  its part's. Refuses a step of a later part whose kind's place is `first`, at its place in the joined chain. */
// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
// canon:33jd38 — A document that never reached a text surface carries no chain
export const mergedChain: (parts: readonly ChainPart[]) => Chain | StepMisplaced | null = mergedChainImpl;

// ---- the cap ----

/** Why a cap is undetermined. */
export type CapUndetermined =
  /** A derivation step covers pages that cannot be read off. */
  | "unreadable_pages"
  /** A derivation step (`step`) over what was asked carries no letter. */
  | "unmeasured_step"
  /** Asked of the whole document, a derivation step scoped to some of its pages, a part's, carries no letter. */
  | "unmeasured_part"
  /** No derivation step bounds what was asked. */
  | "none_measured"
  /** No derivation step covers the page asked about. */
  | "not_covered";

/** A derivation cap: the letter, or undetermined with its reason, never resolved into a letter. */
// canon:4zqfx2 — Derivation cap
// canon:8ghvb1 — Undetermined is a first-class answer
export type Cap =
  | { readonly letter: CapLetter }
  | { readonly letter: null; readonly undetermined: "unmeasured_step"; readonly step: StepKind }
  | {
      readonly letter: null;
      readonly undetermined: Exclude<CapUndetermined, "unmeasured_step">;
    };

/** Takes a chain and, optionally, the extent asked about, and returns the cap its derivation steps support there:
 *  for the whole document, the weakest letter over its unscoped steps and its parts; for an extent on one page (a
 *  page or region of a PDF, an image painted on one), the weakest letter of the steps covering that page. Every
 *  derivation step that bounds what was asked must carry a letter: one that carries none makes the cap undetermined,
 *  whatever the others measured, the first such step in chain order naming the reason. For any other extent the whole document's cap is answered, which is a floor and
 *  says nothing of any one place. Verification steps take no part. */
// canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
// canon:h12s7h — The cap is computed; a caller never declares it
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
// canon:xzdsjw — A mixed document's cap is undetermined unless every part is measured
// canon:wmpx5f — A one-figure summary of a mixed document takes its weakest page, and is only a floor
// canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
export const derivationCap: (chain: Chain, at?: Extent) => Cap = derivationCapImpl;

/** Takes a step and a page index and returns whether the step covers that page: `true` for an unscoped step, the
 *  page's presence in its pages otherwise, and `null` where its pages cannot be read off, which is never read as
 *  covering nothing or everything. */
// canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
export const stepCovers: (step: Step, page: number) => boolean | null = stepCoversImpl;

// ---- what a chain says ----

/** Takes a chain and returns the ids of the calibrations its steps rest on, once each, in the order first named. */
// canon:8yraw6 — Calibration
export const calibrationsOf: (chain: Chain) => readonly string[] = calibrationsOfImpl;

/** Takes a chain and returns whether any step derived the text, so that the text is a transcription rather than text
 *  the record authored. A text layer counts. */
export const isTranscribed: (chain: Chain) => boolean = isTranscribedImpl;

/** Takes a chain and returns the kind of its last step, whatever page it covers. */
export const terminalStep: (chain: Chain) => StepKind = terminalStepImpl;

/** How a page was read: one kind, or `mixed` where parts of the document of different kinds cover it. */
export type ChainKind = StepKind | "mixed";

/** Takes a chain and the extent asked about and returns how its page was read: the kind of the last derivation step
 *  of each part covering it, one kind where they agree and `mixed` where they differ; an unscoped step after the parts
 *  answers alone. `null` where it is undetermined: the extent is on no one page, no derivation step covers the page,
 *  or a step's pages cannot be read off. */
// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
// canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
export const chainKindFor: (chain: Chain, at: Extent) => ChainKind | null = chainKindForImpl;

/** What a step covers: every page, pages that cannot be read off, or those pages. */
export type Coverage = "all" | "unreadable" | readonly number[];

/** One rung of the extraction ladder a chain evidences: the rung (`null` for a text layer whose rung was not
 *  recorded), the kinds of its steps in chain order, and what they cover together. */
export interface TierEvidence {
  readonly tier: number | null;
  readonly steps: readonly StepKind[];
  readonly covers: Coverage;
}

/** Takes a chain and returns the rungs of the extraction ladder its steps evidence, in the order each first
 *  appeared; a kind that is no rung adds none. Two steps of one rung cover every page where either is unscoped,
 *  whatever the other covers; otherwise pages that cannot be read off where either's cannot; otherwise the union of
 *  their pages. */
// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
export const tiersEvidenced: (chain: Chain) => readonly TierEvidence[] = tiersEvidencedImpl;

// ---- a machine reading's regions ----

/** A region's confidence: the stated `none` where the engine supplies none, or a value from 0 to 1 the engine
 *  computed from its own decode. */
// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
export type Confidence = "none" | { readonly basis: "engine"; readonly value: number } | { readonly basis: "none" };

/** A confidence names a basis other than the engine's own decode or none, such as a model's report on itself,
 *  whatever its value. */
// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
export interface ConfidencePseudo {
  readonly ok: false;
  readonly code: "confidence_pseudo";
}

/** A confidence is neither the stated `none` nor an object with a basis, or the engine's value is not a number from
 *  0 to 1. An absent confidence is this, never `none`. */
export interface ConfidenceShape {
  readonly ok: false;
  readonly code: "confidence_shape";
}

/** Takes a value from outside and returns it as a confidence, or refuses it. Never throws. */
// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
export const confidenceOf: (
  value: unknown,
) => { readonly ok: true; readonly confidence: Confidence } | ConfidencePseudo | ConfidenceShape = confidenceOfImpl;

/** A region a machine read: its text, its confidence as the engine gave it, and `source`, the anchor of the image it
 *  read; any other field is the reader's. */
export interface Region {
  readonly text?: string | null;
  readonly confidence?: unknown;
  readonly source?: unknown;
}

/** Why a region was made undetermined: its engine-computed `value` fell below `floor`, or its confidence was
 *  refused. */
export type RegionUndetermined =
  | { readonly code: "below_floor"; readonly value: number; readonly floor: number }
  | { readonly code: "confidence_pseudo" }
  | { readonly code: "confidence_shape" };

/** A region made undetermined: its anchor kept where it had one, so a reader can be pointed at the pixels nobody
 *  could read; every other field dropped, since a reader's field may carry the text; its text discarded, its
 *  confidence the stated `none`, and why. */
// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
export type UndeterminedRegion<R extends Region> = {
  readonly source?: R["source"];
  readonly text: null;
  readonly confidence: "none";
  readonly undetermined: true;
  readonly why: RegionUndetermined;
};

/** The regions after the floor, in order, and how many were made undetermined. */
export interface FlooredRegions<R extends Region> {
  readonly ok: true;
  readonly regions: readonly (R | UndeterminedRegion<R>)[];
  readonly undetermined: number;
}

/** The floor is neither `null` nor a number from 0 to 1. */
export interface FloorInvalid {
  readonly ok: false;
  readonly code: "floor_invalid";
}

/** Takes a machine reading's regions and the floor (`null` for none) and returns each region as a new object:
 *  unchanged where its confidence is the stated `none` or at or above the floor, otherwise undetermined, its text
 *  discarded rather than kept beside a flag. A region whose confidence is refused, or that is not an object, is
 *  undetermined too. Refuses a floor that is not a number from 0 to 1. */
// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
export const applyConfidenceFloor: <R extends Region>(
  regions: readonly R[],
  floor: number | null,
) => FlooredRegions<R> | FloorInvalid = applyConfidenceFloorImpl;

/** Where on a page image a machine read its text: the page of the PDF by index from zero, and the rectangle of the
 *  image read, in the space it is stated in (`user`, PDF default user space, where unstated; the frame's pixels where
 *  the reading was of a rendered frame), with the human form where the reader gave one. */
// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
export interface Anchor {
  readonly kind: "pdf-page";
  readonly page: number;
  readonly rect: Rect;
  readonly space: string;
  readonly ref?: string;
}

/** The anchor is absent, not a page of a PDF, or names no page, no rectangle of four finite numbers, or a space
 *  that is not non-blank text; `field` names which. */
// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
export interface AnchorMissing {
  readonly ok: false;
  readonly code: "anchor_missing";
  readonly field: "anchor" | "kind" | "page" | "rect" | "space" | "ref";
}

/** Takes a value from outside and returns it as an anchor, its corners as given and its space `user` where
 *  unstated; or refuses it. Never throws. */
// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
export const anchorOf: (value: unknown) => { readonly ok: true; readonly anchor: Anchor } | AnchorMissing =
  anchorOfImpl;
