// The contract of `kernel/grammar`: the record's ids, canonical JSON, front matter, the one hash and the one order of
// grades.
// Every item is pure: it holds no state, reads no clock and reaches no storage.

import {
  CORE_FIELDS as CORE_FIELDSImpl,
  FIELD_ALIASES as FIELD_ALIASESImpl,
  frontMatterCarries as frontMatterCarriesImpl,
  readDocument as readDocumentImpl,
  writeDocument as writeDocumentImpl,
} from "./src/front-matter.ts";
import { gradeRank as gradeRankImpl, weakerGrade as weakerGradeImpl } from "./src/grades.ts";
import {
  headingsIn as headingsInImpl,
  parseHeading as parseHeadingImpl,
  sectionOf as sectionOfImpl,
} from "./src/headings.ts";
import {
  composeAnnotationId as composeAnnotationIdImpl,
  composeId as composeIdImpl,
  declareIdKind as declareIdKindImpl,
  parseAnnotationId as parseAnnotationIdImpl,
  parseId as parseIdImpl,
  parseReadSlug as parseReadSlugImpl,
  parseSlug as parseSlugImpl,
} from "./src/ids.ts";
import {
  compareInstants as compareInstantsImpl,
  instantAt as instantAtImpl,
  parseInstant as parseInstantImpl,
} from "./src/instants.ts";
import { canonicalJson as canonicalJsonImpl } from "./src/json.ts";
import {
  normalizeObjectType as normalizeObjectTypeImpl,
  parseObjectTypeName as parseObjectTypeNameImpl,
  parseSchemaStamp as parseSchemaStampImpl,
  parseTeamSlug as parseTeamSlugImpl,
  writeSchemaStamp as writeSchemaStampImpl,
} from "./src/names.ts";
import {
  parseSha256 as parseSha256Impl,
  parseSha256Snapshot as parseSha256SnapshotImpl,
  sha256 as sha256Impl,
  startSha256 as startSha256Impl,
} from "./src/sha256.ts";

declare const brand: unique symbol;

/** A type made distinct from its base type by a name, so that one kind of value cannot be passed for another. A value
 *  of a branded type is made only by the parser or allocator that owns the brand. */
export type Branded<T, B extends string> = T & { readonly [brand]: B };

/** An accepted result, carrying its value. */
export type Accepted<T> = { readonly ok: true; readonly value: T };

/** A refusal: one code from the refusing item's own list, and any detail that item's type adds. Nothing was done. */
export type Refused<C extends string, D extends object = Record<never, never>> = {
  readonly ok: false;
  readonly code: C;
} & Readonly<D>;

/** What an item that can refuse returns: its value, or one of its refusal codes. */
export type Outcome<T, C extends string, D extends object = Record<never, never>> = Accepted<T> | Refused<C, D>;

// ---- canonical JSON ----

/** A value JSON can hold. */
export type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };

/** Takes a JSON value and returns its canonical text: object keys sorted by code unit at every depth, no whitespace,
 *  strings and numbers as `JSON.stringify` writes them. Two values equal as JSON give the same text, so the text is
 *  what a digest is taken over. A number that is not finite is written `null`, as JSON has it. */
export const canonicalJson: (value: JsonValue) => string = canonicalJsonImpl;

// ---- the one hash ----

/** A SHA-256 digest: 64 lower-case hexadecimal characters. */
export type Sha256Hex = Branded<string, "Sha256Hex">;

/** A paused SHA-256 computation, as text that can be stored and taken up again elsewhere. */
export type Sha256Snapshot = Branded<string, "Sha256Snapshot">;

/** A value given as a digest is not 64 lower-case hexadecimal characters. */
export type DigestMalformed = "digest_malformed";

/** A value given as a snapshot is not one `Sha256Stream.snapshot` wrote. */
export type SnapshotMalformed = "snapshot_malformed";

/** Takes bytes, or a string hashed over its UTF-8 encoding, and returns their SHA-256 digest. This is the one hash
 *  every digest in the record is taken with. */
export const sha256: (input: Uint8Array | string) => Sha256Hex = sha256Impl;

/** A SHA-256 computation fed in chunks, giving the digest of everything fed as if fed at once. Feeding or snapshotting
 *  after `digest` is a defect and throws. */
export interface Sha256Stream {
  /** Feeds one chunk of bytes and returns the same stream. */
  update(chunk: Uint8Array): Sha256Stream;
  /** Ends the computation and returns the digest of every chunk fed. */
  digest(): Sha256Hex;
  /** Returns the state so far, which `startSha256` takes up again, so a whole is hashed in parts that leave memory
   *  between them. */
  snapshot(): Sha256Snapshot;
}

/** Returns a new stream, empty or taken up from a snapshot. */
export const startSha256: (from?: Sha256Snapshot) => Sha256Stream = startSha256Impl;

/** Takes a value from outside and returns it as a digest, or refuses it. */
export const parseSha256: (value: unknown) => Outcome<Sha256Hex, DigestMalformed> = parseSha256Impl;

/** Takes a value from outside, such as a stored snapshot, and returns it as a snapshot, or refuses it. */
export const parseSha256Snapshot: (value: unknown) => Outcome<Sha256Snapshot, SnapshotMalformed> =
  parseSha256SnapshotImpl;

// ---- instants ----

/** An instant in UTC, written `YYYY-MM-DDTHH:MM:SSZ` or with milliseconds, `YYYY-MM-DDTHH:MM:SS.sssZ`. */
export type Instant = Branded<string, "Instant">;

/** The two precisions an instant is written in: whole seconds, as a document's own bytes carry it, or milliseconds,
 *  as a row stamped for ordering carries it. */
export type InstantPrecision = "second" | "millisecond";

/** A value given as an instant is not one in either written form, or names no real moment. */
export type InstantMalformed = "instant_malformed";

/** Takes a value from outside and returns it as an instant, or refuses it. */
export const parseInstant: (value: unknown) => Outcome<Instant, InstantMalformed> = parseInstantImpl;

/** Takes milliseconds since the epoch, as a clock gives them, and a precision, and returns the instant written in it. */
export const instantAt: (epochMilliseconds: number, precision: InstantPrecision) => Instant = instantAtImpl;

/** Takes two instants, in either precision, and returns a negative number, zero or a positive number as the first is
 *  earlier than, the same moment as, or later than the second. Instants are compared as moments, never as text. */
export const compareInstants: (a: Instant, b: Instant) => number = compareInstantsImpl;

// ---- the one grade order ----

/** The letters of the record's evidence scales, from A down to D. Not every scale has every letter. */
// canon:tx0bf8 — No dimension invents or composes a scale of its own
export type GradeLetter = "A" | "B" | "C" | "D";

/** What the order reads of a grade: the name of its scale and its letter, or `null` for undetermined, which says the
 *  record cannot yet tell how the fact was established. The scales themselves, and what each letter means on one, are
 *  `kernel/dimension`'s. */
// canon:tx0bf8 — No dimension invents or composes a scale of its own
export type Graded = { readonly scale: string; readonly letter: GradeLetter | null };

/** A grade's place in the one order every reader of grades shares: 4 for A, 3 for B, 2 for C and 1 for D, whatever the
 *  scale; 0 for undetermined, below every letter, so that a derivation from what cannot be graded cannot be graded
 *  either, and an unknown never strengthens a chain. A higher rank is a stronger grade. */
// canon:nvqmnn — Each step of derivation can only weaken a grade
export type GradeRank = 0 | 1 | 2 | 3 | 4;

/** Takes a grade and returns its rank. A hunch has no grade and so no rank: a value that is not a grade is a defect
 *  and throws. */
// canon:nvqmnn — Each step of derivation can only weaken a grade
// canon:knbze0 — A hunch is never treated as an undetermined leg
export const gradeRank: (grade: Graded) => GradeRank = gradeRankImpl;

/** Takes two grades and returns the weaker, by rank, itself; on a tie, the first. What derives from both is no
 *  stronger. A value that is not a grade is a defect and throws. */
// canon:nvqmnn — Each step of derivation can only weaken a grade
export const weakerGrade: <G extends Graded>(first: G, second: G) => G = weakerGradeImpl;

// ---- ids ----

/** How the core of an id after its year is written: a sequence of four or more digits, or a tail of sixteen
 *  characters of `[a-z0-9]` that tells its reader nothing about how many were made before. */
export type IdForm = "sequential" | "opaque";

/** A kind of id, declared by the package whose object it names: its prefix, its form, an earlier form still read as
 *  valid and never written, whether the id ends in a slug, and whether one in the earlier form does (as `slugged` says,
 *  for a kind with no earlier form). `P` is the prefix, so ids of two kinds are distinct types. */
export type IdKind<P extends string> = Branded<
  {
    readonly prefix: P;
    readonly form: IdForm;
    readonly legacyForm: IdForm | null;
    readonly slugged: boolean;
    readonly legacySlugged: boolean;
  },
  "IdKind"
>;

/** A canonical id of kind `P`. The whole id is the identity: no part of it (year, sequence, slug) is offered as a
 *  fact about the object. */
// canon:fk120b — Canonical id
// canon:ytmtxf — The whole id is the identity; its legible parts are hints
export type Id<P extends string> = Branded<string, `Id:${P}`>;

/** A slug as a new one is written: two to six lower-case words of `[a-z0-9]`, joined by hyphens. Frozen once it is
 *  part of an id. */
// canon:mdr5yf — A slug is frozen at creation; titles may change
// canon:a7ncz0 — The id grammar
export type Slug = Branded<string, "Slug">;

/** A slug as one already written may carry it: one or more lower-case words of `[a-z0-9]`, joined by hyphens, as the
 *  earlier grammar allowed. It is read whatever its length and never refused or rewritten for it; no new slug is made
 *  in this form. */
// canon:a7ncz0 — The id grammar
export type ReadSlug = Branded<string, "ReadSlug">;

/** A prefix given for a kind is not two or more upper-case letters. */
export type PrefixMalformed = "prefix_malformed";

/** A value given as a new slug is not two to six lower-case words of `[a-z0-9]` joined by hyphens. */
export type SlugMalformed = "slug_malformed";

/** A value given as a slug already written is not one or more lower-case words of `[a-z0-9]` joined by hyphens. */
export type ReadSlugMalformed = "read_slug_malformed";

/** A value given as an id is not written in the id grammar for any form its kind reads. */
export type IdMalformed = "id_malformed";

/** A value given as an id is well formed but carries another kind's prefix. */
export type IdOtherKind = "id_other_kind";

/** A year given for an id is not a four-digit year. */
export type YearMalformed = "year_malformed";

/** A core given for an id is not written in its kind's form. */
export type CoreMalformed = "core_malformed";

/** A kind that ends in a slug was given none, or a kind with none was given one. */
export type SlugMismatch = "slug_mismatch";

/** Takes a prefix, a form, an earlier form still read (or `null`), whether the id ends in a slug and, where an id in
 *  the earlier form differs in that, whether it does; and returns the kind, or refuses a malformed prefix. So a kind
 *  once written with a sequence and a slug, and now opaque with neither, still reads every id it was given. A package
 *  declares each of its kinds once, in its contract; the store refuses a prefix two packages declare. */
// canon:a7ncz0 — The id grammar
export const declareIdKind: <P extends string>(
  prefix: P,
  form: IdForm,
  legacyForm: IdForm | null,
  slugged: boolean,
  legacySlugged?: boolean,
) => Outcome<IdKind<P>, PrefixMalformed> = declareIdKindImpl;

/** Takes a value from outside and returns it as a new slug, or refuses one that is not two to six words. Every new
 *  slug is made here, so `composeId` and the store's allocation hold to two to six words. */
// canon:a7ncz0 — The id grammar
export const parseSlug: (value: unknown) => Outcome<Slug, SlugMalformed> = parseSlugImpl;

/** Takes a value from outside, such as a slug read from an id or a name already written, and returns it in the wider
 *  earlier form, or refuses it. Never refuses a slug for its number of words. */
// canon:a7ncz0 — The id grammar
// canon:y3v11t — A canonical id is assigned at creation and never changes
export const parseReadSlug: (value: unknown) => Outcome<ReadSlug, ReadSlugMalformed> = parseReadSlugImpl;

/** Takes a kind and a value from outside, and returns the value as an id of that kind, read in the kind's form or its
 *  earlier form, each with a slug or without as the kind says of that form, or refuses it. The slug of an id read is
 *  taken in the wider earlier form (`ReadSlug`): an id already written is never refused for its slug's length. */
// canon:a7ncz0 — The id grammar
// canon:y3v11t — A canonical id is assigned at creation and never changes
export const parseId: <P extends string>(kind: IdKind<P>, value: unknown) => Outcome<Id<P>, IdMalformed | IdOtherKind> =
  parseIdImpl;

/** Takes a kind, a year, a core and a new slug (or `null`), and returns the id they spell, always in the kind's current
 *  form and with a slug of two to six words. The store's allocation is what makes an id unique; this only writes it. */
// canon:a7ncz0 — The id grammar
export const composeId: <P extends string>(
  kind: IdKind<P>,
  year: number,
  core: string,
  slug: Slug | null,
) => Outcome<Id<P>, YearMalformed | CoreMalformed | SlugMismatch> = composeIdImpl;

/** The id of an annotation, made from the bundle it annotates, its creation instant and its author. */
// canon:04ms2j — An annotation is identified by its instant and its author
export type AnnotationId = Branded<string, "AnnotationId">;

/** The parts an annotation id is made of. The author's slug may be one already written in the earlier form, so it is
 *  taken and read as a `ReadSlug`, or given as a new `Slug`. */
// canon:a7ncz0 — The id grammar
export type AnnotationIdParts = {
  readonly target: Id<string>;
  readonly at: Instant;
  readonly author: Slug | ReadSlug;
};

/** A value given as an annotation id is not a bundle id, a creation instant and an author written in the grammar. */
export type AnnotationIdMalformed = "annotation_id_malformed";

/** Takes the annotated bundle's id, the creation instant (written to the second) and the author's slug, and returns the
 *  annotation's id. Two authors annotating at the same instant get two ids. */
// canon:04ms2j — An annotation is identified by its instant and its author
export const composeAnnotationId: (parts: AnnotationIdParts) => AnnotationId = composeAnnotationIdImpl;

/** Takes a value from outside and returns it as an annotation id with its parts, the author's slug read in the wider
 *  earlier form, or refuses it. */
// canon:04ms2j — An annotation is identified by its instant and its author
export const parseAnnotationId: (
  value: unknown,
) => Outcome<
  { readonly id: AnnotationId; readonly parts: AnnotationIdParts & { readonly author: ReadSlug } },
  AnnotationIdMalformed
> = parseAnnotationIdImpl;

// ---- object types and schema stamps ----

/** The name of a record type as front matter writes it, such as `inquiry`. Types are declared by the packages that
 *  own them; this package holds only how a name is read. */
export type ObjectTypeName = Branded<string, "ObjectTypeName">;

/** A value given as a type name is not lower-case words of `[a-z0-9]` joined by underscores. */
export type TypeNameMalformed = "type_name_malformed";

/** Takes a value from outside and returns it as a type name, or refuses it. */
export const parseObjectTypeName: (value: unknown) => Outcome<ObjectTypeName, TypeNameMalformed> =
  parseObjectTypeNameImpl;

/** Takes a type name and returns the type a document of that name is judged as: a legacy spelling (`focus`,
 *  `problem`) answers `inquiry`, and every other name answers itself. */
// canon:a7ncz0 — The id grammar
export const normalizeObjectType: (name: ObjectTypeName) => ObjectTypeName = normalizeObjectTypeImpl;

/** A schema stamp: the type and the version of that type's schema a bundle was written under, written
 *  `<type>@<version>`. */
// canon:8hnf6q — Schema stamp
export type SchemaStamp = { readonly type: ObjectTypeName; readonly version: number };

/** A value given as a schema stamp is not `<type>@<positive integer>`. */
export type StampMalformed = "stamp_malformed";

/** Takes a value from outside and returns it as a schema stamp, or refuses it. */
// canon:8hnf6q — Schema stamp
export const parseSchemaStamp: (value: unknown) => Outcome<SchemaStamp, StampMalformed> = parseSchemaStampImpl;

/** Takes a schema stamp and returns it written `<type>@<version>`. */
// canon:8hnf6q — Schema stamp
export const writeSchemaStamp: (stamp: SchemaStamp) => string = writeSchemaStampImpl;

// ---- the producing team ----

/** A team's slug as the front matter's `group` field carries it: lower-case words of `[a-z0-9]` joined by hyphens. */
export type TeamSlug = Branded<string, "TeamSlug">;

/** A value given as a team slug is not lower-case words of `[a-z0-9]` joined by hyphens. */
export type TeamSlugMalformed = "team_slug_malformed";

/** Takes a value from outside and returns it as a team slug, or refuses it. There is no default team: where a value is
 *  absent, the caller has none. */
export const parseTeamSlug: (value: unknown) => Outcome<TeamSlug, TeamSlugMalformed> = parseTeamSlugImpl;

// ---- front matter ----

/** The canonical names of the core fields, in the order they are written. */
// canon:bvdff6 — Every bundle carries exactly the core fields
export type CoreFieldName =
  | "id"
  | "object_type"
  | "schema"
  | "title"
  | "current_state"
  | "prior_state"
  | "created"
  | "last_updated"
  | "produced_by"
  | "group"
  | "references"
  | "state_history"
  | "annotations_open"
  | "reeval_pending"
  | "visuals";

/** Every core field name, in the order they are written. */
// canon:bvdff6 — Every bundle carries exactly the core fields
export const CORE_FIELDS: readonly CoreFieldName[] = CORE_FIELDSImpl;

/** Each known alias of a core field, and the canonical name the gate repairs it to. */
// canon:067m39 — Field names are canonical and exclusive
export const FIELD_ALIASES: Readonly<Record<string, CoreFieldName>> = FIELD_ALIASESImpl;

/** A value front matter holds: a scalar, a list of scalars or of one-level maps, or a one-level map. */
export type FrontMatterScalar = null | boolean | number | string;
/** A one-level map, as an element of a list or a field's value: each member a scalar or an inline list of scalars. */
export type FrontMatterMap = { readonly [key: string]: FrontMatterScalar | readonly FrontMatterScalar[] };
/** A front-matter field's value. */
export type FrontMatterValue = FrontMatterScalar | FrontMatterMap | readonly (FrontMatterScalar | FrontMatterMap)[];

/** The fields of a document's front matter by name, each an own property, in the order written. */
export type FrontMatterFields = { readonly [key: string]: FrontMatterValue };

/** The document does not begin with a `---` fence. */
export type FenceMissing = "fence_missing";
/** The opening fence is never closed. */
export type FenceUnclosed = "fence_unclosed";
/** A top-level key appears twice. */
export type KeyDuplicated = "key_duplicated";
/** A list item stands outside any field. */
export type ItemOutsideField = "item_outside_field";
/** A list item is not indented two spaces. */
export type ItemMisindented = "item_misindented";
/** A list item appears inside a field already read as a map. */
export type ItemInMap = "item_in_map";
/** A core field's key, or a known alias's, is indented where the grammar has no place for it; it is read as top-level
 *  and repairable by moving it to the first column. A key indented where a map's or a list element's member stands is
 *  that member, whatever its name. */
// canon:nhj8th — Every top-level key starts at the first column
export type KeyBuried = "key_buried";
/** A key that is neither core nor an alias is indented where the grammar has no place for it. */
export type KeyMisindented = "key_misindented";
/** A line fits no form the grammar allows. */
export type LineUnreadable = "line_unreadable";
/** A known alias of a core field is used; it is read under the canonical name and repairable by renaming it. */
// canon:067m39 — Field names are canonical and exclusive
export type AliasUsed = "alias_used";
/** A core field is absent. */
// canon:bvdff6 — Every bundle carries exactly the core fields
export type CoreFieldMissing = "core_field_missing";

/** What reading front matter can find wrong. */
export type FrontMatterFindingCode =
  | FenceMissing
  | FenceUnclosed
  | KeyDuplicated
  | ItemOutsideField
  | ItemMisindented
  | ItemInMap
  | KeyBuried
  | KeyMisindented
  | LineUnreadable
  | AliasUsed
  | CoreFieldMissing;

/** One thing found wrong: its code, the one-based line it was found on (or `null` for the document as a whole), the
 *  key it concerns (or `null`), and whether the gate can repair it. */
export type FrontMatterFinding = {
  readonly code: FrontMatterFindingCode;
  readonly line: number | null;
  readonly key: string | null;
  readonly repairable: boolean;
};

/** What reading a document gives: its fields (or `null` when no fenced front matter could be found), what was found
 *  wrong, and the body after the closing fence. */
export type ReadDocument = {
  readonly fields: FrontMatterFields | null;
  readonly findings: readonly FrontMatterFinding[];
  readonly body: string;
};

/** Takes a document's whole text and reads its front matter under the restricted grammar: `---` fences, top-level
 *  keys at the first column, one-level maps and lists indented two spaces, list elements' keys four, inline `[a, b]`
 *  lists after a key. A buried core field is recovered for the checks that follow and reported; a known alias is read
 *  under its canonical name unless that name is written too, which then keeps its own value; a key is always an own
 *  property, never reaching a prototype. The body is the text after the closing fence's line, byte for byte. Never
 *  refuses: what is wrong is reported in the findings. */
// canon:0c3kz4 — Front matter
// canon:nhj8th — Every top-level key starts at the first column
export const readDocument: (text: string) => ReadDocument = readDocumentImpl;

/** Takes fields, which must hold every core field under its canonical name, and a body, and returns the document's
 *  text in the canonical layout: core fields first in their order, then the rest in the order given, every top-level
 *  key at the first column. `readDocument` reads the text back to the same fields and body. A value the layout cannot
 *  carry (a string with a line break, U+2028 and U+2029 among them, an empty map, a key outside the grammar, a number
 *  not written in digits) or a field under a known alias is a defect and throws. */
// canon:bvdff6 — Every bundle carries exactly the core fields
// canon:067m39 — Field names are canonical and exclusive
// canon:nhj8th — Every top-level key starts at the first column
export const writeDocument: (
  fields: { readonly [K in CoreFieldName]: FrontMatterValue } & FrontMatterFields,
  body: string,
) => string = writeDocumentImpl;

/** Takes a text, and answers whether front matter can carry it exactly as it is, as a field's value, a map's member or
 *  an item of a list, whichever it is written as: so that whoever takes a text from a member refuses one it cannot
 *  before anything is written, where `writeDocument` would throw. It cannot carry one that breaks its line, one that
 *  holds half of a surrogate pair, which no stored text keeps, and a rare mix of both quotation marks with several
 *  ` #`, which no spelling reads back. An inline list carries fewer, as none that holds a comma. */
// canon:0c3kz4 — Front matter
export const frontMatterCarries: (text: string) => boolean = frontMatterCarriesImpl;

// ---- prose headings ----

/** A prose section heading, written literally as `## <words>`. Each type's owner declares its headings; a paraphrase
 *  is a different heading. */
// canon:mcxve1 — Prose section headings are literal constants per type
export type Heading = Branded<string, "Heading">;

/** A value given as a heading is not `## ` followed by text on one line. */
export type HeadingMalformed = "heading_malformed";

/** Takes a value and returns it as a heading, or refuses it. */
export const parseHeading: (value: unknown) => Outcome<Heading, HeadingMalformed> = parseHeadingImpl;

/** Takes a document's body and returns every level-two heading in it, in order, exactly as written. */
// canon:mcxve1 — Prose section headings are literal constants per type
export const headingsIn: (body: string) => readonly string[] = headingsInImpl;

/** Takes a body and a heading, and returns that section's text, from the heading to the next level-two heading or the
 *  end, or `null` when the body has no such heading. The one way a section is sliced, so a reader and a check agree on
 *  where it ends. */
// canon:mcxve1 — Prose section headings are literal constants per type
export const sectionOf: (body: string, heading: Heading) => string | null = sectionOfImpl;
