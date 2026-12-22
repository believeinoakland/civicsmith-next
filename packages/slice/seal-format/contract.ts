// The contract of `slice/seal-format`: the form of a weekly seal. It says what a week is, what a line of a seal says,
// how every digest is made, what text a timestamp is over, and what an opening holds; and it reads an opening and checks
// it. `slice/network` seals and opens by it, `slice/public-read` serves what was opened, and the open checker checks an
// opening beside a case, so all of them make each digest alike.
// It is pure: no storage, no clock, no network and no randomness, so that a stranger's program can carry it. An opening
// comes from anyone, and nothing here trusts one.

import type { Branded, Id, Instant, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { checkOpening as checkOpeningImpl } from "./src/check.ts";
import {
  pairDigest as pairDigestImpl,
  projectDigest as projectDigestImpl,
  rootAt as rootAtImpl,
  weekStatement as weekStatementImpl,
  workDigest as workDigestImpl,
} from "./src/digests.ts";
import {
  OPENING_BYTES as OPENING_BYTESImpl,
  OPENING_LINES as OPENING_LINESImpl,
  SEAL_DEPTH as SEAL_DEPTHImpl,
  SEAL_FORMAT as SEAL_FORMATImpl,
  SEAL_TOKEN_BYTES as SEAL_TOKEN_BYTESImpl,
} from "./src/format.ts";
import { readOpening as readOpeningImpl, writeOpening as writeOpeningImpl } from "./src/opening.ts";
import { openingSpecification as openingSpecificationImpl } from "./src/specification.ts";
import { readWeek as readWeekImpl, weekOf as weekOfImpl, weekSpan as weekSpanImpl } from "./src/week.ts";

// ---- a week ----

/** A week, from Monday 00:00 to the next in UTC, by its ISO 8601 name, such as `2026-W52`. It is kept in UTC, not the
 *  team's zone, so that anyone can place it and a change of zone never makes two weeks overlap. Made only by
 *  `weekOf`, `readWeek` and `readOpening`. */
export type SealWeek = Branded<string, "SealWeek">;

/** Takes an instant and returns the week it falls in. An instant in a week that is not wholly within the years an
 *  instant is written in, 0000 to 9999, is a defect and throws. Pure. */
export const weekOf: (at: Instant) => SealWeek = weekOfImpl;

/** Takes a week and returns the instant it begins and the instant the next one does. Pure. */
export const weekSpan: (week: SealWeek) => { readonly from: Instant; readonly until: Instant } = weekSpanImpl;

/** The text is not the ISO 8601 name of a week that exists and is wholly within the years an instant is written in. */
export type WeekMalformed = "week_malformed";

/** Takes a text and returns the week it names, or refuses it. Pure, and never throws. */
export const readWeek: (text: string) => Outcome<SealWeek, WeekMalformed> = readWeekImpl;

// ---- what is sealed ----

/** The one format of a seal and of its opening, which names how every digest below is made and never changes for a
 *  week sealed under it. */
export type SealFormat = "civicsmith-weekly-seal/1";
/** The format a week is sealed in now. */
export const SEAL_FORMAT: SealFormat = SEAL_FORMATImpl;

/** The levels of every tree of digests, a project's and a week's alike, so each has 16,777,216 places. It is the same
 *  however much is sealed, so that no opening tells how much there is. */
// canon:m3nb22 — A count is a disclosure
export const SEAL_DEPTH: 24 = SEAL_DEPTHImpl;

/** One line of a project's sealed week: a record that a member worked on (`itself`), or one that such a record cited
 *  (`cited`). `cited` says that something the project worked on in that week cites the record, whoever first made the
 *  citation and however long ago, and never that a member worked on it. A record has one line of each kind at most,
 *  whatever was done to it. No line says who worked, how often or on which day, nor anything of what a record holds.
 *  Which work counts is `slice/network`'s. Its salt is 32 random bytes, drawn afresh for each line, in lower-case
 *  hexadecimal as every digest is, so that no digest can be tested against a guessed record. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:md8pv8 — Nothing crosses to the public outside a signed case
export type SealedWork = { readonly record: Id<string>; readonly as: "itself" | "cited"; readonly salt: string };

/** A project's week as it stands in the team's: the project's opaque id, `PROJ-`, a year and sixteen characters with no
 *  slug, so that it names the project and says nothing of it; the root of its tree of lines; and a salt of 32 random
 *  bytes drawn afresh for each project and week, in lower-case hexadecimal. */
// canon:a7ncz0 — The id grammar
export type SealedProject = { readonly project: Id<string>; readonly root: Sha256Hex; readonly salt: string };

/** Where a line stands in a tree of digests: its place, from 0 and below two to the power `SEAL_DEPTH`, and the
 *  digest beside it at each level, from the line's own upward, always `SEAL_DEPTH` of them. A place's bits, from the
 *  lowest, say at each level whether its digest is the left (0) or the right (1).
 *
 *  Whoever seals draws every place at random, and puts 32 random bytes where a branch has no line under it, which
 *  cannot be told from a digest. A project's lines make its tree, and the projects with work make the week's, in the
 *  same way. So a root, a place and the digests beside one tell nothing of what else is sealed, how much, or whether
 *  another project has anything there. */
// canon:m3nb22 — A count is a disclosure
export type SealPlace = { readonly at: number; readonly beside: readonly Sha256Hex[] };

/** Takes a line and returns its digest: the SHA-256 of the UTF-8 of `civicsmith-seal-work/1`, a newline and the
 *  line's canonical JSON. The first words of each digest keep one kind from being taken for another. Pure. */
export const workDigest: (work: SealedWork) => Sha256Hex = workDigestImpl;

/** Takes a project's week and returns its digest, made as a line's is, under `civicsmith-seal-project/1`. Pure. */
export const projectDigest: (project: SealedProject) => Sha256Hex = projectDigestImpl;

/** Takes two digests that stand side by side and returns the one above them: the SHA-256 of the UTF-8 of
 *  `civicsmith-seal-pair/1`, a newline, the left digest and the right. Pure. */
export const pairDigest: (left: Sha256Hex, right: Sha256Hex) => Sha256Hex = pairDigestImpl;

/** Takes a line's or a project's digest and its place, and returns the root of the tree it would stand in there. The
 *  place is one the tree has, with `SEAL_DEPTH` digests beside it, as `readOpening` judges. Pure. */
export const rootAt: (digest: Sha256Hex, place: SealPlace) => Sha256Hex = rootAtImpl;

/** Takes a team's slug, a week and the root of its tree of projects, and returns the text its timestamp is over, as
 *  UTF-8: the format, the slug, the week and the root, each followed by a newline. With it and the token anyone can
 *  verify the timestamp by ordinary tools. Pure. */
// canon:wznj1g — Every number recomputes without Civicsmith
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export const weekStatement: (team: TeamSlug, week: SealWeek, root: Sha256Hex) => string = weekStatementImpl;

// ---- what is opened ----

/** The most lines one opening holds. A week with more to open for an edition has several openings. */
export const OPENING_LINES: 100 = OPENING_LINESImpl;

/** The most bytes of UTF-8 an opening's text holds, 512 KiB. `OPENING_LINES` and the longest token stay within it where
 *  no id, nor the team's slug or the authority's name, takes more than 2,000 bytes. The grammar bounds none of them, so
 *  whoever opens a week with longer ones puts fewer lines in each opening. */
export const OPENING_BYTES: 524288 = OPENING_BYTESImpl;

/** The most bytes a timestamp's token holds, 64 KiB. */
export const SEAL_TOKEN_BYTES: 65536 = SEAL_TOKEN_BYTESImpl;

/** A week opened for a published edition: the case and the edition; the team's slug; those lines of the project's
 *  sealed week whose record the edition's signed text names, in a field that gives an id and not in anyone's words,
 *  each with its place in the project's tree; the project's week, with its place in the team's; the week's root; and
 *  the timestamp: the authority asked, the instant the token states and the token, alone and not the authority's whole
 *  response, in base64. `part` numbers the openings of one edition and week from 1, of `parts`. It never says how many
 *  lines stay closed, nor that any does.
 *
 *  **What it proves.** That a list naming this team, this week and these lines was made by the instant the timestamp
 *  states. That the work was done, and in that week, is the team's word. So is that the list is the only one: a team
 *  that altered its copy, or ran several, could have had several lists timestamped for one week and open the one that
 *  suits, and nothing public would show it. Nobody signs a seal, so it names a team and does not prove who made it.
 *  The case and the edition are in no digest: they are true only as the team's own published record gives them, and
 *  an opening copied beside another case proves nothing of that case. Whoever shows an opening to a reader says so. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:m3dhgw — A notice states its honest limit: a signature proves who said it, not that it is true
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
export type Opening = {
  readonly format: SealFormat;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly team: TeamSlug;
  readonly week: SealWeek;
  readonly part: number;
  readonly parts: number;
  readonly work: readonly [
    SealedWork & { readonly place: SealPlace },
    ...(SealedWork & { readonly place: SealPlace })[],
  ];
  readonly project: SealedProject & { readonly place: SealPlace };
  readonly root: Sha256Hex;
  readonly timestamp: { readonly service: string; readonly states: Instant; readonly token: string };
};

/** Takes an opening and returns its text, its canonical JSON. The same opening always gives the same bytes. It writes
 *  the fields of `Opening` alone: whatever else the value carries, such as a salt that stays closed, is left out. It
 *  does not judge the opening, so a text over `OPENING_BYTES` is written too, and `readOpening` refuses it. Pure. */
// canon:md8pv8 — Nothing crosses to the public outside a signed case
export const writeOpening: (opening: Opening) => string = writeOpeningImpl;

// ---- checking an opening ----

/** Takes a format and returns its open specification: a document in plain English and Markdown that states every
 *  field, every digest and the timestamped text, and each step by which anyone checks an opening with ordinary tools
 *  or a program of their own, and what an opening does not prove. It is published wherever openings are. Pure. */
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
// canon:wznj1g — Every number recomputes without Civicsmith
export const openingSpecification: (format: SealFormat) => string = openingSpecificationImpl;

/** The text names no format this package reads. */
export type OpeningFormatUnknown = "opening_format_unknown";
/** The text is not an opening; the detail is the path of the first field that is not as `Opening` has it, or absent
 *  where the text as a whole is not: longer than `OPENING_BYTES`, or not canonical JSON. A field is not as `Opening`
 *  has it also where `work` holds more than `OPENING_LINES`, two lines name one record in the same way or stand at
 *  one place, a place is not one the tree has, `beside` does not hold `SEAL_DEPTH` digests, `part` is not from 1 to
 *  `parts`, or the token is over `SEAL_TOKEN_BYTES`. The first is by the order `Opening` declares its fields in, each
 *  with all it holds before the next; a field an object should not have comes after those it should. Of two lines at
 *  odds, the later is at fault, and of `part` and `parts`, `part`. */
export type OpeningMalformed = "opening_malformed";

/** Takes a text from outside, another team's included, and returns the opening it is, or refuses it. What it reads is
 *  byte for byte what `writeOpening` writes. It judges the form alone. Pure, and never throws. */
export const readOpening: (
  text: string,
) => Outcome<Opening, OpeningFormatUnknown | OpeningMalformed, { readonly at?: string }> = readOpeningImpl;

/** A line is not in the project's tree at its place; the detail numbers it from 0. */
export type WorkNotInSeal = "work_not_in_seal";
/** The project's week is not in the team's tree at its place. */
export type ProjectNotInWeek = "project_not_in_week";
/** The token is not over the week's statement, or states another instant than the opening gives. */
export type TimestampDiffers = "timestamp_differs";
/** The token cannot be read, so nothing is said of when the week was sealed. */
export type TimestampUnreadable = "timestamp_unreadable";
/** The instant the opening gives is before the week had ended, when no list of that week's work could be whole. It is
 *  judged by the opening's own `week` and `states`, whatever the token is. */
export type TimestampBeforeWeekEnded = "timestamp_before_week_ended";

/** One thing that does not agree in an opening. */
export type OpeningFault =
  | { readonly fault: WorkNotInSeal; readonly line: number }
  | { readonly fault: ProjectNotInWeek | TimestampDiffers | TimestampUnreadable | TimestampBeforeWeekEnded };

/** Takes an opening `readOpening` returned and returns everything in it that does not agree; none says that every
 *  line was in the week's seal, that the token is over it and that the week had ended by then. It does not judge the
 *  authority's own signature on the token, which ordinary tools do over `weekStatement`; nor how long after the week it
 *  was sealed; nor the case and the edition, which no digest binds, so an
 *  opening with others put in their place has no fault; nor whether that edition was published, is of that project or
 *  names the records, which whoever holds the case compares; nor one part of a week against another. Pure, and never
 *  throws. */
// canon:wznj1g — Every number recomputes without Civicsmith
export const checkOpening: (opening: Opening) => readonly OpeningFault[] = checkOpeningImpl;
