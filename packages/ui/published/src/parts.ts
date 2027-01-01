// What several of these screens draw alike.

import { codeWord } from "@civicsmith/edge-words";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { CaseMoment, Credit } from "@civicsmith/slice-case-facts";
import type { EditionStanding, EntryRef } from "@civicsmith/slice-public-docket";
import type { CasePage, EditionListed, LaterMissing, MatterStake, TeamIdentity } from "@civicsmith/slice-public-read";
import {
  called,
  changed,
  day,
  fold,
  identifier,
  layout,
  link,
  list,
  moment,
  type Phrase,
  paragraph,
  press,
  type Reading,
  said,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { editionAddress, entryAddress } from "./addresses.ts";

export const space = called(" ");
export const joined = (all: readonly (ViewPart | null)[], by: string): View =>
  together(...all.filter((one) => one !== null).flatMap((one, at) => (at === 0 ? [one] : [called(by), one])));
export const line = (...all: readonly ViewPart[]): View => joined(all, " · ");
export const sentences = (...all: readonly ViewPart[]): View => joined(all, " ");
/** A name and what it is, in one line. */
export const named = (name: Phrase, ...value: readonly ViewPart[]): View =>
  together(strong(said(name)), called(": "), ...value);

/** What folds on the screen and stands open in print, where nothing can be opened. */
export const layer = (printing: boolean, name: string, title: Phrase, ...body: readonly ViewPart[]): View =>
  printing ? subsection(title, ...body) : fold(name, title, together(...body));

/** When something was, as a case states it: its instant, or, by its day alone, some time on that day. */
export const caseWhen = (at: string): View =>
  at.length > 10 ? moment(at) : sentences(said("screen.published.some-time"), day(at));
export const when = (at: CaseMoment): View => caseWhen(at);
type Word = Exclude<Phrase, string>;
const MONTHS: readonly Word["key"][] = [
  ...(["screen.published.month-01", "screen.published.month-02", "screen.published.month-03"] as const),
  ...(["screen.published.month-04", "screen.published.month-05", "screen.published.month-06"] as const),
  ...(["screen.published.month-07", "screen.published.month-08", "screen.published.month-09"] as const),
  ...(["screen.published.month-10", "screen.published.month-11", "screen.published.month-12"] as const),
];
/** A day, or a month, written out within a sentence, which takes words and no view: as `day` shows one by itself. What is
 *  neither stands as it is. */
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
export function dayWithin(value: string): string | Word {
  const [, year, number, on] = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(value) ?? [];
  const named = MONTHS[Number(number) - 1];
  if (year === undefined || named === undefined) return value;
  const month = { key: named };
  return on === undefined
    ? { key: "screen.published.month-of", values: { month, year } }
    : { key: "screen.published.day-of", values: { month, day: String(Number(on)), year } };
}
/** A date of the world, as finely as it is held, with the zone it is read in where it gives a time. */
export const worldTime = (time: DateTime): View =>
  time.precision === "day"
    ? day(time.value)
    : time.precision === "edtf"
      ? called(time.value)
      : called(`${time.value.replace("T", " ")} ${time.zone}`);

/** Who did something, as they chose to be credited. */
// canon:zyv5at — Other members are named by their handle, as the record shows them
export const credited = (credit: Credit): View =>
  "name" in credit
    ? called(credit.name)
    : said(credit.level === "team" ? "screen.published.credit-team" : "screen.published.credit-project");

/** A digest, short enough to stand in a line: its first and last letters. */
export const shortly = (digest: string): View => identifier(`${digest.slice(0, 4)}…${digest.slice(-4)}`);

/** That something was deleted for cause, and the entry that says why. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const deletedBy = (entry: EntryRef): View =>
  sentences(said("screen.published.deleted"), link(entryAddress(entry), said("screen.published.deleted-why")));

/** That something later of a case may be missing here, in a line of a list, or nothing where none is. */
// canon:krb8v7 — A published case is revised only as a new edition
export const mayLack = (later: LaterMissing | null): ViewPart =>
  later === null ? null : changed(codeWord("public-docket", later.numbers));
/** The same at the head of a page about the case: what may be missing, and since when, or what was published last. */
// canon:krb8v7 — A published case is revised only as a new edition
export const laterNote = (later: LaterMissing | null): View | null =>
  later === null
    ? null
    : paragraph(
        changed(codeWord("public-docket", later.numbers)),
        called(" "),
        sentences(
          said("screen.published.later-means"),
          later.numbers === "to_compare"
            ? together(said("screen.published.put-back-on"), called(" "), moment(later.since), called("."))
            : said({ key: "screen.published.later-edition", values: { edition: later.edition } }),
          later.numbers === "later_lost" && later.entry > 0
            ? said({ key: "screen.published.later-entry", values: { entry: later.entry } })
            : null,
        ),
      );

/** That a case's docket has no entry, or none beside the newer editions told of there; or, where something later may be
 *  missing here, that none is held. */
// canon:krb8v7 — A published case is revised only as a new edition
export const noEntry = (later: LaterMissing | null, hasNewer: boolean) =>
  later !== null
    ? "screen.published.corrections-none-here"
    : hasNewer
      ? "screen.published.corrections-none-else"
      : "screen.published.corrections-none";

/** The newer editions that a docket doesn't tell of, each with its day and the way to it, or nothing where there is none:
 *  one stands in public from the day it was published, and its entry only once an owner has signed it. */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export const newerShown = (id: string, newer: readonly EditionListed[]): View | null =>
  newer.length === 0
    ? null
    : paragraph(
        changed(newer.length === 1 ? "screen.published.superseded" : "screen.published.superseded-several"),
        called(" "),
        joined(
          newer.map(({ edition, publishedAt, standing }) =>
            line(
              link(
                editionAddress({ case: id, edition }),
                said({ key: "screen.published.edition", values: { edition } }),
              ),
              moment(publishedAt),
              stoodAs(standing),
            ),
          ),
          "; ",
        ),
      );

/** Whether a document was destroyed alone in an edition that stays. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const lacksDocument = ({ stamps }: EditionStanding): boolean =>
  stamps.some(({ is }) => is === "document_deleted");

/** What has become of an edition named elsewhere than on its own page, in a word for each, or nothing where it stands:
 *  `stoodAs` marks each as a change, and `becameOf` says them in plain words, where a mark could be read of another. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
const became = (standing: EditionStanding, as: (word: Phrase) => View): ViewPart => {
  const all = [
    standing.withdrawn ? as(codeWord("public-docket", "withdrawn")) : null,
    lacksDocument(standing) ? as(codeWord("public-docket", "document_deleted")) : null,
  ].filter((one) => one !== null);
  return all.length === 0 ? null : line(...all);
};
const stoodAs = (standing: EditionStanding): ViewPart => became(standing, changed);
export const becameOf = (standing: EditionStanding): ViewPart => became(standing, said);
/** The same, and the newer edition where there is one. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export const standsAs = (
  at: { readonly case: string; readonly edition: number },
  standing: EditionStanding,
): ViewPart => {
  const { newest } = standing;
  const newer =
    newest === null || newest === at.edition
      ? null
      : sentences(
          changed("screen.published.superseded"),
          link(
            editionAddress({ case: at.case, edition: newest }),
            said({ key: "screen.published.edition", values: { edition: newest } }),
          ),
        );
  const stood = stoodAs(standing);
  return stood === null && newer === null ? null : line(stood, newer);
};

/** For whoever would cite an edition or build on it: that something was taken from it, that its conclusions weren't
 *  changed, and which later edition to rely on instead; nothing where nothing was taken. What was done and why stands
 *  in the edition's stamps. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
export const toBuildOn = (
  { case: id }: { readonly case: string },
  { removed, laterMissing }: Pick<CasePage, "removed" | "laterMissing">,
): View | null =>
  removed === null
    ? null
    : sentences(
        changed("screen.published.removed"),
        said(codeWord("publication", removed.conclusions)),
        removed.next === null
          ? said(laterMissing === null ? "screen.published.removed-none" : "screen.published.removed-none-here")
          : sentences(
              together(
                said("screen.published.removed-next"),
                called(" "),
                link(
                  editionAddress({ case: id, edition: removed.next }),
                  said({ key: "screen.published.edition", values: { edition: removed.next } }),
                ),
                called("."),
              ),
              said("screen.published.removed-next-differs"),
            ),
      );

/** The team, by its name with its short name, and its website while it is verified, with when it was. */
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
export const identityOf = ({ team, domain }: TeamIdentity): View =>
  typeof team === "string"
    ? undetermined(said("screen.front.name-untold"))
    : line(
        team.displayName === null ? null : called(team.displayName),
        identifier(team.slug),
        domain === null
          ? null
          : together(
              identifier(domain.host),
              called(" "),
              said("screen.published.domain-verified"),
              called(" "),
              moment(domain.verifiedAt),
            ),
      );

/** What the team has at stake: its own, and in this matter. */
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export const stakesOf = (identity: TeamIdentity, matter: MatterStake): View =>
  list([teamStake(identity), matterStake(matter)]);
const declared = ({ says, since }: { readonly says: string; readonly since: string }): View =>
  together(called(says), called(" "), said("screen.front.since"), called(" "), moment(since));
export const teamStake = ({ stake }: TeamIdentity): View =>
  named("screen.published.stake-team", stake === null ? said("screen.published.stake-none") : declared(stake));
export const matterStake = (matter: MatterStake): View =>
  named(
    "screen.published.stake-matter",
    typeof matter === "string" ? said(codeWord("public-read", matter)) : declared(matter),
  );

/** What a screen has of something it asks for some addresses or some of the time only. */
export const asked = <T>(reading: Reading<T | undefined> | undefined): Reading<T> =>
  (reading ?? { is: "waiting" }) as Reading<T>;

/** The ways through a list given page by page. */
export type Turned = readonly string[];
export const pageAt = (turned: Turned): string | null => turned.at(-1) ?? null;
export function turning(turned: Turned, next: string | null, turn: (to: Turned) => void): View | null {
  if (turned.length === 0 && next === null) return null;
  return layout(
    "acts",
    turned.length === 0
      ? null
      : press({
          label: "screen.published.page-before",
          means: "screen.published.page-before-means",
          does: () => turn(turned.slice(0, -1)),
        }),
    next === null
      ? null
      : press({
          label: "screen.published.page-after",
          means: "screen.published.page-after-means",
          does: () => turn([...turned, next]),
        }),
  );
}
/** The most of a list on one page. */
export const PAGE = 100;
