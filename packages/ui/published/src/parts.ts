// What several of these screens draw alike.

import { codeWord } from "@civicsmith/edge-words";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { CaseMoment, Credit } from "@civicsmith/slice-case-facts";
import type { EditionStanding, EntryRef, OrderRef } from "@civicsmith/slice-public-docket";
import type { CasePage, LaterMissing, MatterStake, TeamIdentity } from "@civicsmith/slice-public-read";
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
  written,
} from "@civicsmith/ui-shell";
import { editionAddress, entryAddress } from "./addresses.ts";
import { type Partly, seen, withheldBy } from "./facts.ts";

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
export const when = (at: Partly<CaseMoment>): ViewPart => seen(at, (value) => caseWhen(value as string));
/** A date of the world, as finely as it is held, with the zone it is read in where it gives a time. */
export const worldTime = (time: Partly<DateTime>): ViewPart =>
  seen(time, ({ value, precision, zone }) =>
    seen(value, (text) =>
      precision === "day"
        ? day(text as string)
        : precision === "edtf"
          ? called(text as string)
          : together(
              called(`${(text as string).replace("T", " ")} `),
              seen(zone, (name) => called(name as string)),
            ),
    ),
  );

/** Who did something, as they chose to be credited. */
// canon:zyv5at — Other members are named by their handle, as the record shows them
export const credited = (credit: Partly<Credit>): ViewPart =>
  seen(credit, (one) =>
    "name" in one
      ? seen(one.name, (name) => called(name as string))
      : said(one.level === "team" ? "screen.published.credit-team" : "screen.published.credit-project"),
  );

/** Words people wrote, or that they are withheld. */
export const quoted = (text: Partly<string>): ViewPart => seen(text, (value) => written(value as string));
export const plain = (text: Partly<string>): ViewPart => seen(text, (value) => called(value as string));
export const coded = (text: Partly<string>): ViewPart => seen(text, (value) => identifier(value as string));

/** A digest, short enough to stand in a line: its first and last letters. */
export const shortly = (digest: string): View => identifier(`${digest.slice(0, 4)}…${digest.slice(-4)}`);

/** That something was deleted for cause, and the entry that says why. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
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

/** That a case's docket has no entry, or, where something later may be missing here, that none is held. */
// canon:krb8v7 — A published case is revised only as a new edition
export const noEntry = (later: LaterMissing | null) =>
  later === null ? "screen.published.corrections-none" : "screen.published.corrections-none-here";

/** Whether a document was destroyed alone in an edition that stays. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const lacksDocument = ({ stamps }: EditionStanding): boolean =>
  stamps.some(({ is }) => is === "document_deleted");

/** What has become of an edition named elsewhere than on its own page, in a word for each, or nothing where it stands. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const stoodAs = (standing: EditionStanding): ViewPart => {
  const { deletedBy: gone, withdrawn, withheld } = standing;
  const marks = [
    gone === null ? null : changed(codeWord("public-docket", "deleted")),
    withdrawn ? changed(codeWord("public-docket", "withdrawn")) : null,
    withheld.length === 0 ? null : changed(codeWord("public-docket", "ordered")),
    lacksDocument(standing) ? changed(codeWord("public-docket", "document_deleted")) : null,
  ].filter((one) => one !== null);
  return marks.length === 0 ? null : line(...marks);
};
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

/** The order that withholds an edition's title, where a page gives none and the edition wasn't deleted. */
export const titleOrder = ({ withheld }: EditionStanding): OrderRef | null =>
  (withheld.find(({ at }) => at === "title") ?? withheld.find(({ at }) => at === null) ?? withheld[0])?.by ?? null;

/** Something a page gives, or that an order withholds it, or that its edition was deleted. */
export const given = <T>(
  value: T | { readonly withheld: OrderRef } | { readonly deleted: EntryRef },
  draw: (value: T) => ViewPart,
): ViewPart => {
  if (typeof value === "object" && value !== null) {
    if ("withheld" in value) return withheldBy(value.withheld as OrderRef);
    if ("deleted" in value) return deletedBy(value.deleted as EntryRef);
  }
  return draw(value as T);
};
/** Whether a page gives it. */
export const isGiven = <T>(value: T): value is Exclude<T, { withheld: OrderRef } | { deleted: EntryRef }> =>
  !(typeof value === "object" && value !== null && ("withheld" in value || "deleted" in value));

/** The team, by its name with its short name, and its website while it is verified, with the day it was. */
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
              day(domain.verifiedAt.slice(0, 10)),
            ),
      );

/** What the team has at stake: its own, and in this matter. */
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export const stakesOf = (identity: TeamIdentity, matter: MatterStake): View =>
  list([teamStake(identity), matterStake(matter)]);
const declared = ({ says, since }: { readonly says: string; readonly since: string }): View =>
  together(called(says), called(" "), said("screen.front.since"), called(" "), day(since.slice(0, 10)));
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
