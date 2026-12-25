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
  CourtOrder,
  DeletionGround,
  DocketEntry,
  DocketFormat,
  EntryBody,
  EntryCapture,
  EntryCopy,
  EntryFrom,
  EntryMalformed,
  OrderEffect,
  OrderedPart,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import {
  day,
  type Fields,
  flag,
  isRow,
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
  photo_copy: object({ as: word("photo_copy"), copy: digest, pixels: digest, covered: flag }),
  cleaned_copy: object({ as: word("cleaned_copy"), copy: digest, nothingToClean: flag }),
});
const captureFields: Fields<EntryCapture> = {
  sha256: digest,
  sealed: flag,
  copy: orNull(copy),
  origin: text,
  grade: orNull(when<GradeLetter>((value) => value === "A" || value === "B" || value === "C" || value === "D")),
  archived: orNull(text),
  carried: flag,
};
const capture = object<EntryCapture>(captureFields);
const captureSent = object<CapturedAsSent>({ ...captureFields, sealed: word(false), copy: none, carried: word(true) });

const part: Shape<OrderedPart> = tagged<OrderedPart, "part">("part", {
  edition: object({ part: word("edition") }),
  material: object({ part: word("material"), material: digest }),
  file: object({ part: word("file"), edition: ordinal, path: text }),
  field: object({ part: word("field"), edition: ordinal, at: text }),
  entry: object({ part: word("entry"), entry: ordinal }),
});
const hold = <E extends OrderEffect>(effect: E) => object({ effect: word(effect), parts: some(part) });
const order: Shape<CourtOrder> = tagged<CourtOrder, "effect">("effect", {
  remove: hold("remove"),
  redact: hold("redact"),
  seal: hold("seal"),
  delete: hold("delete"),
  unseal: object({ effect: word("unseal"), order: ordinal, parts: orNull(some(part)) }),
});

const caseId: Shape<DocketEntry["case"]> = when((value) => parseId(CASE_KIND, value).ok);
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
const byOrder = object<Extract<DeletionGround, { is: "court_order" }>>({
  is: word("court_order"),
  order: object({ case: caseId, entry: ordinal }),
});
const ground: Shape<DeletionGround> = tagged<DeletionGround, "is">("is", {
  court_order: byOrder,
  unlawful_to_hold: object({ is: word("unlawful_to_hold") }),
});

const listed = { shelf: word("listed") } as const;
const outcomes: Readonly<Record<string, true>> = { success: true, harm_addressed: true, cure: true };
const body: Shape<EntryBody> = tagged<EntryBody, "kind">("kind", {
  response: object({ kind: word("response"), ...listed, from, received: day, captured: captureSent }),
  statement: object({
    kind: word("statement"),
    ...listed,
    from: fromStanding,
    received: day,
    captured: object({ ...captureFields, carried: word(true) }),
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
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  deletion: object({ kind: word("deletion"), ...listed, ground: byOrder, reason: text }),
  document_deletion: object({ kind: word("document_deletion"), ...listed, material: digest, ground, reason: text }),
  copy_deletion: object({ kind: word("copy_deletion"), ...listed, entry: ordinal, ground, reason: text }),
  standing_granted: object({ kind: word("standing_granted"), ...listed, holder: text, reason: text }),
  standing_withdrawn: object({ kind: word("standing_withdrawn"), ...listed, grant: ordinal, reason: text }),
  take_back: object({ kind: word("take_back"), ...listed, entry: ordinal, reason: text }),
  court_order: object({ kind: word("court_order"), ...listed, captured: capture, order, says: text }),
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

/** A copy that is not the captured file has its original's fingerprint sealed; one that is, or no copy, has it plain. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function capturedMisjoined({ sha256, sealed, copy, carried }: EntryCapture): string | null {
  if (copy === null) return sealed && carried ? "body.captured.sealed" : null;
  if (!carried) return "body.captured.carried";
  const isItself = copy.as === "cleaned_copy" && copy.nothingToClean;
  if ((copy.copy === sha256) !== isItself) return "body.captured.copy.copy";
  return sealed === isItself ? "body.captured.sealed" : null;
}

/** The file an entry carries of what it brings, or, where it carries none, the fingerprint it states. */
export const fileOf = ({ sha256, copy }: EntryCapture): Sha256Hex => copy?.copy ?? sha256;

/** The kinds of entry that may concern every edition through one. */
const THROUGH: ReadonlySet<EntryBody["kind"]> = new Set(["withdrawal", "court_order", "document_deletion"]);

/** What one field must be because of another, or the path of the one that is not. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
function misjoined({ entry, previous, edition, body }: DocketEntry): string | null {
  if ((entry === 1) !== (previous === null)) return "previous";
  if (typeof edition !== "number" && !THROUGH.has(body.kind)) return "edition";
  if (body.kind === "copy_deletion" && body.entry >= entry) return "body.entry";
  const captured = "captured" in body && body.captured !== null ? capturedMisjoined(body.captured) : null;
  if (captured !== null) return captured;
  // Its archived copy would show what goes without one.
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  if (body.kind === "court_order" && !body.captured.carried && body.captured.archived !== null)
    return "body.captured.archived";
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
