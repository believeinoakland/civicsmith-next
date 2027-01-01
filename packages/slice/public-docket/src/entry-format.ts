// The docket entry's text: canonical JSON of the entry, written and read back by its form alone.
import {
  canonicalJson,
  type GradeLetter,
  type JsonValue,
  type Outcome,
  parseId,
  parseSha256,
  parseTeamSlug,
  type Sha256Hex,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import type {
  CapturedAsSent,
  DeletionGround,
  DocketEntry,
  DocketFormat,
  EntryBody,
  EntryCapture,
  EntryCopy,
  EntryFrom,
  EntryMalformed,
  FileKind,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import {
  day,
  type Fields,
  flag,
  isRow,
  leftOut,
  none,
  object,
  ordinal,
  orNull,
  type Shape,
  some,
  tagged,
  text,
  when,
  word,
} from "./shape.ts";
import { CASE_KIND } from "./tables.ts";
import { utf8 } from "./utf8.ts";

export const DOCKET_FORMAT: DocketFormat = "civicsmith-docket/1";

export const DOCKET_ENTRY_MAX = 64 * 1024;

// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export const WITHDRAWN_RESPONSE =
  "A response to this case was sent to its docket and was withdrawn before it was listed.";

// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
export const FILED_AS_CONTESTING = "The team filed this as contesting this edition.";

export const writeDocketEntry = (entry: DocketEntry): string => canonicalJson(entry as unknown as JsonValue);

const digest: Shape<Sha256Hex> = when((value) => parseSha256(value).ok);

const named = { name: text };
const fromSubject = object<Extract<EntryFrom, { who: "subject" }>>({ who: word("subject"), ...named });
const fromHolder = object<Extract<EntryFrom, { who: "holder" }>>({ who: word("holder"), ...named, grant: ordinal });
const from: Shape<EntryFrom> = tagged<EntryFrom, "who">("who", {
  subject: fromSubject,
  holder: fromHolder,
  other: object({ who: word("other"), ...named }),
});
const fromStanding = tagged<Extract<EntryFrom, { who: "subject" | "holder" }>, "who">("who", {
  subject: fromSubject,
  holder: fromHolder,
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
const copy: Shape<EntryCopy> = tagged<EntryCopy, "as">("as", {
  photo_copy: object({ as: word("photo_copy"), copy: digest, pixels: orNull(digest), covered: flag }),
  cleaned_copy: object({ as: word("cleaned_copy"), copy: digest, nothingToClean: flag }),
});
/** Where anybody can get an original: a page of the web, which a reader's page may link to, or an office. */
const original = (value: unknown, at: string): string | null =>
  isRow(value) && Object.hasOwn(value, "office") ? atOffice(value, at) : atAddress(value, at);
const atOffice = object({ office: text });
const atAddress = object({
  address: when<string>((value) => typeof value === "string" && /^https?:\/\/[^\s/?#@]+([/?#]\S*)?$/iu.test(value)),
});
const KINDS: Readonly<Record<FileKind, true>> = {
  ...{ pdf: true, docx: true, docm: true, dotx: true, dotm: true, doc: true, odt: true, rtf: true, txt: true },
  ...{ html: true, xml: true, eml: true, xlsx: true, xlsm: true, xltx: true, xltm: true, xlam: true, xlsb: true },
  ...{ xls: true, ods: true, pptx: true, pptm: true, potx: true, potm: true, ppsx: true, ppsm: true, ppam: true },
  ...{ ppt: true, odp: true, jpg: true, png: true, gif: true, tif: true, webp: true, heic: true, avif: true },
  ...{ bmp: true, jp2: true, ico: true, zip: true, gz: true, rar: true, "7z": true, tar: true, bz2: true },
  ...{ xz: true, zst: true, sqlite: true },
};
const kind = when<FileKind>((value) => typeof value === "string" && Object.hasOwn(KINDS, value));
const captureFields: Fields<Omit<EntryCapture, "original" | "kind" | "bytes">> = {
  sha256: digest,
  sealed: flag,
  copy: orNull(copy),
  origin: text,
  grade: orNull(when<GradeLetter>((value) => value === "A" || value === "B" || value === "C" || value === "D")),
  archived: orNull(text),
  carried: flag,
};
const size = when<number>((value) => Number.isSafeInteger(value) && (value as number) >= 0);
const ofFile = { ...captureFields, kind: leftOut<FileKind>(kind), bytes: leftOut<number>(size) };
const mayPoint = { ...ofFile, original: leftOut<NonNullable<EntryCapture["original"]>>(original) };
const capture = object<EntryCapture>(mayPoint);
const captureSent = object<CapturedAsSent>({ ...ofFile, sealed: word(false), copy: none, carried: word(true) });
/** That the team filed what came as contesting the edition, in the format's own words. */
const filedAs = leftOut<typeof FILED_AS_CONTESTING>(word(FILED_AS_CONTESTING));

const caseId: Shape<DocketEntry["case"]> = when((value) => parseId(CASE_KIND, value).ok);
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
const ground: Shape<DeletionGround> = object({ is: word("unlawful_to_hold") });

const listed = { shelf: word("listed") } as const;
const outcomes: Readonly<Record<string, true>> = { success: true, harm_addressed: true, cure: true };
const body: Shape<EntryBody> = tagged<EntryBody, "kind">("kind", {
  response: object({ kind: word("response"), ...listed, from, received: day, captured: captureSent, filedAs }),
  statement: object({
    kind: word("statement"),
    ...listed,
    from: fromStanding,
    received: day,
    captured: object({ ...mayPoint, carried: word(true) }),
    filedAs,
  }),
  reaction: object({
    kind: word("reaction"),
    shelf: word("reactions"),
    from,
    received: day,
    captured: object({ ...captureFields, copy: none, archived: text, carried: word(false) }),
    summary: text,
  }),
  receipt: object({ kind: word("receipt"), ...listed, from, received: day, reason: text }),
  response_withdrawn: object({
    kind: word("response_withdrawn"),
    ...listed,
    withdrawn: day,
    says: word(WITHDRAWN_RESPONSE),
  }),
  new_edition: object({ kind: word("new_edition"), ...listed, newer: ordinal, whatChanged: some(text) }),
  disclosure: object({ kind: word("disclosure"), ...listed, says: text, captured: orNull(capture) }),
  outcome: object({
    kind: word("outcome"),
    ...listed,
    outcome: when<"success" | "harm_addressed" | "cure">(
      (value) => typeof value === "string" && Object.hasOwn(outcomes, value),
    ),
    on: day,
    says: text,
    captured: orNull(capture),
  }),
  withdrawal: object({ kind: word("withdrawal"), ...listed, reason: text }),
  document_deletion: object({ kind: word("document_deletion"), ...listed, material: digest, ground, reason: text }),
  copy_deletion: object({ kind: word("copy_deletion"), ...listed, entry: ordinal, ground, reason: text }),
  standing_granted: object({ kind: word("standing_granted"), ...listed, holder: text, reason: text }),
  standing_withdrawn: object({ kind: word("standing_withdrawn"), ...listed, grant: ordinal, reason: text }),
  take_back: object({ kind: word("take_back"), ...listed, entry: ordinal, reason: text }),
});

const throughEdition = object<{ readonly through: number }>({ through: ordinal });
const editions: Shape<DocketEntry["edition"]> = (value, at) => (isRow(value) ? throughEdition : ordinal)(value, at);

const fields: Shape<Omit<DocketEntry, never>> = object<{ readonly [K in keyof DocketEntry]: DocketEntry[K] }>({
  format: word(DOCKET_FORMAT),
  team: when<TeamSlug>((value) => parseTeamSlug(value).ok),
  case: caseId,
  entry: ordinal,
  previous: (value, at) => orNull(digest)(value, at),
  date: day,
  edition: editions,
  body,
});

/** A copy that is not the captured file has its original's fingerprint sealed; one that is, or no copy, has it plain. And
 *  where the original can be got, and the kind and the size of the file, are said only beside a file that is carried. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function capturedMisjoined({
  sha256,
  sealed,
  copy,
  carried,
  original: its,
  kind: of,
  bytes,
}: EntryCapture): string | null {
  if (its !== undefined && !carried) return "body.captured.original";
  if (of !== undefined && !carried) return "body.captured.kind";
  if (bytes !== undefined && !carried) return "body.captured.bytes";
  if (copy === null) return sealed && carried ? "body.captured.sealed" : null;
  if (!carried) return "body.captured.carried";
  const isItself = copy.as === "cleaned_copy" && copy.nothingToClean;
  if ((copy.copy === sha256) !== isItself) return "body.captured.copy.copy";
  return sealed === isItself ? "body.captured.sealed" : null;
}

/** The file an entry carries of what it brings, or, where it carries none, the fingerprint it states. */
export const fileOf = ({ sha256, copy }: EntryCapture): Sha256Hex => copy?.copy ?? sha256;

/** The kinds of entry that may concern every edition through one. */
const THROUGH: ReadonlySet<EntryBody["kind"]> = new Set(["withdrawal", "document_deletion"]);

/** What one field must be because of another, or the path of the one that is not. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
function misjoined({ entry, previous, edition, body }: DocketEntry): string | null {
  if ((entry === 1) !== (previous === null)) return "previous";
  if (typeof edition !== "number" && !THROUGH.has(body.kind)) return "edition";
  if (body.kind === "copy_deletion" && body.entry >= entry) return "body.entry";
  const captured = "captured" in body && body.captured !== null ? capturedMisjoined(body.captured) : null;
  if (captured !== null) return captured;
  // A newer edition is newer than the one its entry is about.
  return body.kind === "new_edition" && typeof edition === "number" && body.newer <= edition ? "body.newer" : null;
}

export function readDocketEntry(written: string): Outcome<DocketEntry, EntryMalformed, { readonly at: string | null }> {
  const whole = refuse("entry_malformed" as const, { at: null });
  if (typeof written !== "string" || utf8(written).length > DOCKET_ENTRY_MAX) return whole;
  let parsed: unknown;
  try {
    parsed = JSON.parse(written);
  } catch {
    return whole;
  }
  if (!isRow(parsed)) return whole;
  const at = fields(parsed, "") ?? misjoined(parsed as DocketEntry);
  if (at !== null) return refuse("entry_malformed", { at });
  // The same entry in another spelling would have another digest.
  return writeDocketEntry(parsed as DocketEntry) === written ? accept(parsed as DocketEntry) : whole;
}
