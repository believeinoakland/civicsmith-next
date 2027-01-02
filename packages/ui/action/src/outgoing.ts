// A text as it leaves the team: what is printed with its words, before them, and the file that a member takes away to send
// by hand, with the stamp and the words it is of. What is printed is put together once, here, for the page that shows it
// and for the file, which holds plain text.

import { codeWord, say } from "@civicsmith/edge-words";
import type { FaceLine } from "@civicsmith/slice-filings";
import {
  type Ask,
  called,
  day,
  expunged,
  identifier,
  look,
  moment,
  type Phrase,
  type Reading,
  refreshed,
  said,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import type { DueTold } from "./due.ts";
import { type Answer, OPS } from "./ops.ts";
import { valueOf } from "./parts.ts";
import type { Approval, Exhibit } from "./text-seen.ts";

/** A piece of a printed line: words of Civicsmith's; words that people wrote, `null` once they were removed for good; a
 *  name or a code; a fingerprint, which a machine checks; a day; or an instant. */
export type Bit =
  | { readonly word: Phrase }
  | { readonly theirs: string | null }
  | { readonly name: string }
  | { readonly id: string }
  | { readonly day: string }
  | { readonly at: string };
export type Printed = readonly Bit[];

const word = (given: Phrase): Bit => ({ word: given });
const bitShown = (bit: Bit): View =>
  "word" in bit
    ? said(bit.word)
    : "theirs" in bit
      ? bit.theirs === null
        ? expunged
        : written(bit.theirs)
      : "name" in bit
        ? called(bit.name)
        : "id" in bit
          ? identifier(bit.id)
          : "day" in bit
            ? day(bit.day)
            : moment(bit.at);
/** A printed line on the page. */
export const lineShown = (bits: Printed): View =>
  together(...bits.flatMap((bit, nth) => (nth === 0 ? [bitShown(bit)] : [called(" "), bitShown(bit)])));
/** Words of Civicsmith's in a file. */
export const plain = (given: Phrase): string => say(typeof given === "string" ? { key: given } : given);
const bitTold = (bit: Bit): string =>
  "word" in bit
    ? plain(bit.word)
    : "theirs" in bit
      ? (bit.theirs ?? plain("screen.letter.words-gone"))
      : "name" in bit
        ? bit.name
        : "id" in bit
          ? bit.id
          : "day" in bit
            ? bit.day
            : bit.at.slice(0, 10);
/** The same in the file. */
export const lineTold = (bits: Printed): string => bits.map(bitTold).join(" ");

/** The day or days that a date falls on, or that it has none. */
export function dueBits(told: DueTold): Printed {
  if (!("due" in told)) return [word("screen.letter.no-day")];
  const { due } = told;
  const all = "candidates" in due ? due.candidates : [due];
  return all.flatMap((one, nth): Bit[] => [
    ...(nth === 0 ? [] : [word("screen.letter.or")]),
    { day: String((one as { readonly value: string }).value).slice(0, 10) },
  ]);
}

type CalledOutside = Answer<"calledOutside">;
/** What documents are called in words that leave the team, as it was read, so many at a time. */
export type Outside = { readonly [part: `outside:${number}`]: Reading<CalledOutside> | undefined };
/** The most that one asking takes (`FILINGS_PAGE_MAX` of `slice/filings`). */
const AT_ONCE = 200;
/** Asks it of each of these, once. */
export function askOutside(documents: readonly string[]): {
  readonly [part: `outside:${number}`]: Ask<CalledOutside>;
} {
  const all = [...new Set(documents)];
  return Object.fromEntries(
    Array.from({ length: Math.ceil(all.length / AT_ONCE) }, (_, nth) => [
      `outside:${nth}`,
      refreshed(look(OPS.calledOutside, { documents: all.slice(nth * AT_ONCE, (nth + 1) * AT_ONCE) })),
    ]),
  );
}
const partsOf = (read: object): readonly Reading<CalledOutside>[] =>
  Object.entries(read).flatMap(([key, part]) => (key.startsWith("outside:") && part !== undefined ? [part] : []));
const outsideOf = (read: Outside, id: string): CalledOutside[number] | undefined =>
  partsOf(read)
    .flatMap((part) => valueOf(part) ?? [])
    .find(({ document }) => document === id);
/** What of it is still to come, or can't be had; `undefined` once all was read, or what this one document is called. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function outsideToCome(read: Outside, id: string | null = null): Reading<unknown> | undefined {
  if (id !== null && outsideOf(read, id) !== undefined) return undefined;
  const parts = partsOf(read);
  return parts.length === 0 ? { is: "waiting" } : parts.find(({ is }) => is !== "read");
}
/** What the team itself calls a document of those that were asked for, for a page that names many: `undefined` where that
 *  wasn't read. */
export const namedHere = (read: Outside, id: string): string | null | undefined => outsideOf(read, id)?.here;
/** What a document is called there: its file's name, else its address; `null` where neither may be told, or isn't known. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export function outsideNamed(read: Outside, id: string): string | null {
  const one = outsideOf(read, id);
  if (one === undefined) return null;
  const { name, address, linkKept } = one;
  return (
    name ??
    (linkKept && address !== null ? plain({ key: "screen.letter.link-kept", values: { site: address } }) : address)
  );
}

/** That a finding was given at another edition of its case than the one it is cited at: a sentence of a letter, and a
 *  statement that a packet names as challenged, say it alike. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export const editionMoved = (was: number, now: number): Phrase => ({
  key: "screen.send.edition-moved",
  values: { was, now },
});

/** What a document is called. */
type Named = (document: string) => string;

type Disclosed = Extract<FaceLine, { readonly line: "discloses" }>["what"];
type Work = NonNullable<Extract<Disclosed, { readonly discloses: "another_team" }>["work"]>;
/** Whether the edition is shown to be that team's, which whatever rests on it says. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
const shownTheirs = (shown: Work["shown"]): Printed =>
  shown === "publisher_unread" || shown === "publisher_other_team"
    ? [word("screen.letter.not-shown-theirs"), word(codeWord("import-keeping", shown)), { name: "." }]
    : [word(codeWord("import-keeping", shown))];
/** What that team says it has at stake, of itself and in this matter: its words, that they were removed, that it says it
 *  has none, or that this was not found. */
function theirStake(says: Work["says"]): Printed {
  if (says === null) return [word("screen.letter.no-stake-read")];
  const { identity, matterStake } = says;
  const all = ["expungedBy" in identity ? identity : identity.stake, matterStake];
  const told = all.flatMap((one): Bit[] =>
    one === null || typeof one === "string" ? [] : [{ theirs: "expungedBy" in one ? null : one.says }],
  );
  return told.length > 0
    ? [word("screen.letter.their-stake"), ...told]
    : [word(matterStake === "stake_untold" ? "screen.letter.no-stake-read" : "screen.letter.their-no-stake")];
}
/** Another team's work: whose it is, which case and edition, when this team accepted it, whether it is shown to be
 *  theirs, and what they say they have at stake. The page of an action says it as a letter does. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export const theirWork = (
  work: Pick<Work, "team" | "shown" | "says"> & Record<"case" | "edition" | "acceptedAt", unknown>,
): Printed => [
  { name: `${work.team},` },
  word({ key: "screen.letter.edition", values: { case: String(work.case), edition: Number(work.edition) } }),
  word("screen.letter.accepted"),
  { at: String(work.acceptedAt) },
  { name: "·" },
  ...shownTheirs(work.shown),
  ...theirStake(work.says),
];
/** What a text says of what it rests on, in the words a reader outside the team meets. */
// canon:tytt9b — Everything prepared from an action resting on held findings says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
function disclosed(what: Disclosed): Printed {
  if (what.discloses === "checked_not_published")
    return [word("screen.letter.unpublished"), { at: String(what.checkedAt) }];
  const { work } = what;
  if (work === null) return [word("screen.letter.another-team-gone")];
  return [word("screen.letter.another-team"), ...theirWork(work)];
}

/** One line printed with a text, in its order. */
export function printed(line: FaceLine, named: Named): Printed {
  const head = word(codeWord("filings.face-line.line", line.line));
  switch (line.line) {
    case "stake":
      return [head, { name: ":" }, { theirs: line.says.words }];
    case "advice":
      return line.says === null ? [head] : [head, { name: line.says }];
    case "discloses":
      return disclosed(line.what);
    case "may_be_quoted":
      return [head];
    case "press_terms":
      return [
        head,
        ...(line.embargoUntil === null
          ? []
          : [word(codeWord("action", "embargo_until")), { day: line.embargoUntil.slice(0, 10) }]),
        ...(line.releaseAt === null
          ? []
          : [word(codeWord("action", "release_at")), { day: line.releaseAt.slice(0, 10) }]),
      ];
    case "answer_by":
      return [head, { name: ":" }, ...dueBits(line.due as DueTold)];
    case "contestable":
      return [
        head,
        ...line.exhibits.map(
          ({ document }, nth): Bit => ({
            name: `${nth === 0 ? "" : "· "}${named(String(document))}`,
          }),
        ),
      ];
  }
}

/** Who approved something, as they chose to be credited. */
export const creditSaid = (credit: Approval["stamp"]["author"]): Bit =>
  !("name" in credit)
    ? word(codeWord("basis", credit.level))
    : credit.name === null
      ? word("screen.letter.cover-not-shown")
      : { name: credit.name };

/** What the stamp says: the team and what it has at stake; who wrote it and when; the bar of its project; and the digest
 *  by which anybody can check the bytes. */
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export function stamped({ stamp }: Pick<Approval, "stamp">): readonly Printed[] {
  const { identity, matterStake, bar, author, date, sha256, bytes } = stamp;
  const { team, domain, stake } = identity;
  return [
    [
      word("screen.letter.from"),
      typeof team === "string" ? word("screen.letter.no-team") : { name: team.displayName ?? String(team.slug) },
      ...(domain === null ? [] : [{ name: `(${domain.host})` }]),
    ],
    stake === null ? [word("screen.letter.no-stake")] : [word("screen.letter.stake"), { theirs: stake.says }],
    ...(matterStake === null
      ? []
      : [
          [
            word("screen.letter.stake-here"),
            matterStake === "expunged" ? { theirs: null } : { theirs: matterStake.says },
          ] as Printed,
        ]),
    [word("screen.letter.written-by"), creditSaid(author), { name: "·" }, { at: String(date) }],
    bar === null
      ? [word("screen.letter.no-bar")]
      : [
          word("screen.letter.bar"),
          ...(["capture", "connection"] as const).flatMap((axis): Bit[] =>
            bar[axis] === null ? [] : [word(codeWord("basis", axis)), { name: String(bar[axis]) }],
          ),
        ],
    [
      word("screen.letter.digest"),
      ...(sha256 === null
        ? [word("screen.letter.digest-gone")]
        : [{ id: String(sha256) }, { name: `(${Number(bytes)})` }]),
    ],
  ];
}

/** An exhibit in a line, as the letter lists it: what it is, its grade, and how that stands where it goes. */
// canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
export const exhibitLine = ({ piece, grade, borneOut, atVenue }: Exhibit, named: Named): Printed => [
  { name: named(String(piece.document)) },
  ...(grade?.letter == null ? [word("screen.letter.no-grade")] : [word("screen.letter.grade"), { name: grade.letter }]),
  ...(borneOut === true ? [word("screen.send.borne-out")] : []),
  ...(atVenue === "undetermined" ? [] : [word(codeWord("filings", atVenue))]),
];

/** The line with which a records request begins, where one stands there by itself, as a heading does: a law may answer a
 *  request faster only where certain words stand across the top of its page, and whether these are they can't be told
 *  here. One that greets somebody, ends as a sentence does, or holds a day or a blank is none. */
export function topLine(words: string): string | null {
  const [first = "", next, ...rest] = words.trim().split("\n");
  const line = first.trim();
  const isHeading = next?.trim() === "" && rest.length > 0 && !/[.,:;!?]$|\d|\{\{/u.test(line);
  return isHeading && line !== "" && line.length <= 120 ? line : null;
}

/** Whether the file would print a cover that isn't told here, as to anybody but whoever approved it. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const isCoverUntold = ({ stamp: { author } }: Pick<Approval, "stamp">): boolean =>
  "name" in author && author.name === null;
/** What an approval's file calls a document: "a document" where its approver took out the name, or wasn't asked about it
 *  as it now is (`unnamed`), and else what it is called outside. Whatever prints such a file names by this alone. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const namedIn =
  ({ unnamed }: Pick<Approval, "unnamed">, named: Named): Named =>
  (document) =>
    unnamed.some((one) => String(one) === document) ? plain("screen.document.a-document") : named(document);
/** The file a member sends: whose it is, what is printed before the words, the words, the exhibits, and at the foot the
 *  exact text that the stamp is of, so that whoever gets it can check it. `null` where the approved file isn't there to
 *  be read, or would print a cover that isn't told here. Of a records request the line it begins with stands above
 *  everything else too. `outside` is what a document is called outside the team, whole. */
export function fileText(approval: Approval, outside: Named, isRequest = false): string | null {
  const { file, text } = approval;
  const named = namedIn(approval, outside);
  if (file === null || text === null || isCoverUntold(approval)) return null;
  const first = isRequest ? topLine(file.words) : null;
  const parts: readonly (readonly string[])[] = [
    first === null ? [] : [first],
    stamped(approval).slice(0, -1).map(lineTold),
    file.lines.map((line) => lineTold(printed(line, named))),
    ["—"],
    [file.words],
    ["—"],
    file.exhibits.length === 0
      ? []
      : [plain("screen.letter.exhibits"), ...file.exhibits.map((one) => `- ${lineTold(exhibitLine(one, named))}`)],
    [...stamped(approval).slice(-1).map(lineTold), plain("screen.letter.stamped-text"), text],
  ];
  return inParts(parts);
}
/** The documents that such a file names, or what is left of it. */
export function documentsNamed({ file, left }: Pick<Approval, "file" | "left">): readonly string[] {
  const of = file ?? left;
  return of === null
    ? []
    : [
        ...of.exhibits.map(({ piece }) => String(piece.document)),
        ...of.lines.flatMap((one) =>
          one.line === "contestable" ? one.exhibits.map(({ document }) => String(document)) : [],
        ),
      ];
}
/** The parts of a file, each with its lines, those with none left out. */
export const inParts = (parts: readonly (readonly string[])[]): string =>
  parts
    .filter((one) => one.length > 0)
    .map((one) => one.join("\n"))
    .join("\n\n");

/** The file of a hold's notice, in the same form: whose it is, its words, and the exact text that the stamp is of. */
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
export function noticeText(words: string, { text, stamp }: NonNullable<Answer<"holdNotice">["file"]>): string {
  const printed = stamped({ stamp }).map(lineTold);
  return inParts([
    printed.slice(0, -1),
    ["—"],
    [words],
    ["—"],
    [...printed.slice(-1), plain("screen.letter.stamped-text"), text],
  ]);
}
