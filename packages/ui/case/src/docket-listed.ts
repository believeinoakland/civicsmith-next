// What is public of a case since it was published: its editions and the entries of its docket, each leading to its public
// page, with what an owner does about one; what was signed for it and by whom; the right to have responses listed; and
// withdrawing editions.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { EntryBody } from "@civicsmith/slice-public-docket";
import {
  act,
  called,
  changed,
  day,
  expunged,
  field,
  layout,
  link,
  moment,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  caseIdOf,
  type DocketView,
  editionSaid,
  editionsIn,
  entryAt,
  entrySaid,
  filingAt,
  newestIn,
  owns,
  publicDocketOf,
} from "./docket-seen.ts";
import { preparing, publicReason, reasonGiven } from "./docket-sign.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  byAndWhen,
  courtOver,
  line,
  member,
  missing,
  note,
  publicCase,
  sentences,
  small,
  space,
  told,
  turning,
  unreadSaid,
  valueIn,
  way,
} from "./parts.ts";
import { groundOf, removing } from "./removing.ts";

type Entry = Answer<"readDocket">["entries"][number];
type Later = NonNullable<Answer<"readDocket">["laterMissing"]>;

/** That something later than what is shown may have been published, in a team's Civicsmith put back from a copy. */
// canon:krb8v7 — A published case is revised only as a new edition
export const laterSaid = (later: Later | null): View | null =>
  later === null
    ? null
    : layout(
        "note",
        changed(codeWord("public-docket", later.numbers)),
        space,
        sentences(
          said("screen.published.later-means"),
          later.numbers === "to_compare"
            ? together(said("screen.published.put-back-on"), space, moment(later.since))
            : said({ key: "screen.published.later-edition", values: { edition: later.edition } }),
          later.numbers === "later_lost" && later.entry > 0
            ? said({ key: "screen.published.later-entry", values: { entry: later.entry } })
            : null,
        ),
      );

// ---- the entries ----

/** The kinds of entry that nothing takes back. */
const FINAL: readonly EntryBody["kind"][] = [
  ...(["withdrawal", "document_deletion", "copy_deletion"] as const),
  ...(["standing_granted", "standing_withdrawn", "take_back"] as const),
];
/** The one line by which an entry is known here; the whole of it stands on its public page. */
function inBrief({ says: { entry } }: Entry): View | null {
  const { body } = entry;
  if ("from" in body) return called(body.from.name);
  if (body.kind === "standing_granted") return called(body.holder);
  if (body.kind === "take_back" || body.kind === "copy_deletion") return entrySaid(body.entry);
  if (body.kind === "new_edition") return editionSaid(body.newer);
  if ("reason" in body) return written(body.reason);
  return "says" in body && body.kind !== "response_withdrawn" ? written(body.says) : null;
}
const carries = ({ says, copyDeleted }: Entry): boolean => {
  const { body } = says.entry;
  return copyDeleted === null && "captured" in body && body.captured?.carried === true;
};

function entryRow(view: DocketView, one: Entry): View {
  const of = caseIdOf(view);
  const { edition } = one.says.entry;
  const signed = valueIn(asked(view.readings.placed))?.items.find(
    ({ entry, stands }) => entry === one.entry && stands.is === "placed",
  );
  const [back, copy] = [`back-${one.entry}`, `copy-${one.entry}`];
  return row({
    key: `entry-${one.entry}`,
    mark: withIcon("signed"),
    words: line(
      strong(day(one.date)),
      link(entryAt(of, one.entry), entrySaid(one.entry)),
      strong(said(codeWord("public-docket.entry-body.kind", one.kind))),
      typeof edition === "number"
        ? editionSaid(edition)
        : said({ key: "screen.docket-public.every-edition", values: { edition: edition.through } }),
    ),
    beneath: line(
      inBrief(one),
      signed === undefined ? null : sentences(said("screen.published.signed-by"), member(signed.by)),
      signed?.filing == null ? null : way(filingAt(signed.filing), "screen.docket.its-filing"),
      one.takenBack === null
        ? null
        : together(
            changed("screen.docket-public.taken-back"),
            space,
            link(entryAt(of, one.takenBack.by), entrySaid(one.takenBack.by)),
          ),
      one.copyDeleted === null
        ? null
        : together(
            changed("screen.docket-public.copy-deleted"),
            space,
            link(entryAt(of, one.copyDeleted.by), entrySaid(one.copyDeleted.by)),
          ),
    ),
    says: together(
      // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
      one.takenBack !== null || FINAL.includes(one.kind)
        ? null
        : preparing(view, back, {
            label: "screen.docket.take-back",
            means: "screen.docket.take-back-means",
            fields: publicReason,
            asked: (given, at) => {
              const reason = reasonGiven(given, at);
              return typeof reason === "string" ? { place: "take_back", case: of, entry: one.entry, reason } : reason;
            },
          }),
      carries(one)
        ? preparing(view, copy, {
            label: "screen.docket.delete-copy",
            means: "screen.docket.delete-copy-means",
            fields: (at) =>
              together(note("screen.docket.delete-first"), publicReason(at, "screen.docket.delete-reason-help")),
            asked: (given, at) => {
              const reason = reasonGiven(given, at);
              return typeof reason === "string"
                ? {
                    ...{ place: "deletion", case: of, what: { copyOf: one.entry }, reason },
                    ground: { is: "unlawful_to_hold" },
                  }
                : reason;
            },
          })
        : null,
    ),
  });
}

/** The editions, each with when it was published and how it stands, and then the entries. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:cn9keg — The docket has three shelves
export function listed(view: DocketView): View {
  const of = caseIdOf(view);
  const docket = asked(view.readings.docket);
  return section(
    "screen.docket.public",
    layout(
      "stack",
      layout(
        "sheet",
        ...editionsIn(view).map(({ edition, publishedAt, standing }) =>
          row({
            key: `edition-${edition}`,
            mark: withIcon("case"),
            words: line(
              strong(moment(publishedAt)),
              link(publicCase(of, edition), editionSaid(edition)),
              said("screen.published.published-on"),
            ),
            beneath: line(
              standing.withdrawn ? changed(codeWord("public-docket", "withdrawn")) : null,
              standing.stamps.some(({ is }) => is === "document_deleted")
                ? changed(codeWord("public-docket", "document_deleted"))
                : null,
              standing.newest === null || standing.newest === edition
                ? null
                : sentences(said("screen.docket.newer"), editionSaid(standing.newest)),
            ),
          }),
        ),
      ),
      state(docket, ({ given: { entries, next } }) => [
        entries.length === 0
          ? view.memory.docketOn.length === 0
            ? note("screen.docket.entries-none")
            : null
          : layout("sheet", ...entries.map((one) => entryRow(view, one))),
        turning("docket", view.memory.docketOn, next, (docketOn) => view.remember({ docketOn })),
      ]),
      layout("links", way(publicDocketOf(of), "screen.docket.open-public")),
    ),
    { means: "screen.docket.public-means" },
  );
}

// ---- what was signed ----

const SIGNING = "@civicsmith/slice-docket-signing" as never;
/** What was signed for this docket and isn't simply public: under way, stopped with why, or a deletion whose files go or
 *  went, which an owner may let be published again. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export function signedHere(view: DocketView): View | null {
  const read = asked(view.readings.placed);
  if (read.is !== "read") return section("screen.docket.placings", unreadSaid(read));
  const { items, next } = read.value;
  const shown = items.filter(({ stands, place }) => stands.is !== "placed" || place === "deletion");
  if (shown.length === 0 && next === null && view.memory.placedOn.length === 0) return null;
  return section(
    "screen.docket.placings",
    layout(
      "stack",
      shown.length === 0
        ? null
        : layout(
            "sheet",
            ...shown.map((one) => {
              const { stands, letIn } = one;
              const mayLetIn = one.place === "deletion" && stands.is === "placed" && letIn === null && owns(view);
              return row({
                key: one.placing,
                mark: withIcon(stands.is === "stopped" ? "sever" : stands.is === "placed" ? "signed" : "clock"),
                words: line(entrySaid(one.entry), strong(said(codeWord("docket-signing", one.place)))),
                beneath: line(said(codeWord("docket-signing", stands.is)), byAndWhen(one.by, one.signedAt)),
                says: together(
                  one.filing === null ? null : small(way(filingAt(one.filing), "screen.docket.its-filing")),
                  stands.is === "stopped" ? small(whyStopped(String(stands.why))) : null,
                  stands.is === "stopped" ? small(byAndWhen(null, stands.at)) : null,
                  stands.is === "placed"
                    ? small(
                        stands.destroyed === null
                          ? said("screen.docket.not-destroyed")
                          : sentences(said("screen.docket.destroyed"), moment(stands.destroyed)),
                      )
                    : null,
                  letIn === null
                    ? null
                    : layout(
                        "stack",
                        small(said("screen.docket.let-in"), space, byAndWhen(letIn.by, letIn.at)),
                        letIn.reason === null ? expunged : written(letIn.reason),
                        letIn.reason === null
                          ? null
                          : removingReason(view, { at: "let_in", case: caseIdOf(view), entry: one.entry }),
                      ),
                  mayLetIn ? courtOver(view, OPS.letMaterialIn) : null,
                  mayLetIn
                    ? layout(
                        "acts",
                        act(OPS.letMaterialIn, {
                          ...{ key: one.placing, tone: "quiet" },
                          args: ({ reason }) => ({ material: { case: caseIdOf(view), entry: one.entry }, reason }),
                          ...told(view, OPS.letMaterialIn),
                        }),
                      )
                    : null,
                ),
              });
            }),
          ),
      turning("placings", view.memory.placedOn, next, (placedOn) => view.remember({ placedOn })),
    ),
    { means: "screen.docket.placings-means" },
  );
}
/** Why an entry was not published, by the words its refusal has. */
const whyStopped = (code: string): View => {
  const words = foreignCodeWord(SIGNING, code);
  return words === null || words === undefined ? called(code) : said(words);
};

/** Removing for good a reason held here: why something was let in again, or how somebody knew what was published. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function removingReason(view: DocketView, place: Taken<"expungeReasons">["places"][number]): View | null {
  if (view.me?.capabilities.includes("contribute") !== true) return null;
  const key = JSON.stringify(place);
  return removing(view, key, {
    act: act(OPS.expungeReasons, {
      key,
      reason: "asked",
      args: (given) => {
        const why = groundOf(view, given);
        return "missing" in why ? why : { places: [place], ...why, reason: given.reason };
      },
      then: () => view.remember({ removing: null, ground: null }),
    }),
  });
}

// ---- who may have their responses listed ----

/** The right to have one's responses listed, given to somebody by a signed entry, and its end. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export const standing = (view: DocketView): View =>
  section(
    "screen.docket.standing",
    layout(
      "stack",
      state(asked(view.readings.granted), ({ items, next }) => [
        items.length === 0
          ? note("screen.docket.standing-none")
          : layout(
              "sheet",
              ...items.map((one) =>
                row({
                  key: `grant-${one.grant}`,
                  mark: withIcon("subject"),
                  words: line(strong(called(one.holder)), day(one.from)),
                  beneath: line(
                    link(entryAt(caseIdOf(view), one.grant), entrySaid(one.grant)),
                    one.ended === null
                      ? null
                      : together(
                          changed("screen.docket.standing-ended"),
                          space,
                          day(one.ended.day),
                          called(" · "),
                          link(entryAt(caseIdOf(view), one.ended.by), entrySaid(one.ended.by)),
                        ),
                  ),
                  says: together(
                    written(one.reason),
                    one.ended !== null
                      ? null
                      : preparing(view, `end-${one.grant}`, {
                          label: "screen.docket.standing-end",
                          means: "screen.docket.standing-end-means",
                          fields: publicReason,
                          asked: (given, at) => {
                            const reason = reasonGiven(given, at);
                            return typeof reason === "string"
                              ? { place: "standing_withdrawn", case: caseIdOf(view), grant: one.grant, reason }
                              : reason;
                          },
                        }),
                  ),
                }),
              ),
            ),
        next === null ? null : small(said("screen.docket.more")),
      ]),
      preparing(view, "grant", {
        label: "screen.docket.standing-give",
        means: "screen.docket.standing-give-means",
        fields: (at) =>
          together(
            note("screen.docket.standing-give-say"),
            field({
              name: `${at}-holder`,
              label: "screen.docket.standing-holder",
              help: "screen.docket.from-help",
              takes: "line",
              most: 200,
            }),
            publicReason(at),
          ),
        asked: (given, at) => {
          const holder = given.typed(`${at}-holder`).trim();
          if (holder === "") return missing("screen.docket.standing-holder-needed");
          const reason = reasonGiven(given, at);
          return typeof reason === "string"
            ? { place: "standing_granted", case: caseIdOf(view), edition: newestIn(view), holder, reason }
            : reason;
        },
      }),
    ),
    { means: "screen.docket.standing-means" },
  );

// ---- withdrawing ----

/** Withdrawing one edition or all of them, with a reason that is published. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:krb8v7 — A published case is revised only as a new edition
export function withdrawing(view: DocketView): View | null {
  if (owns(view) !== true) return null;
  const all = editionsIn(view);
  const left = all.filter(({ standing: { withdrawn } }) => !withdrawn);
  const newest = newestIn(view);
  return section(
    "screen.docket.withdraw",
    layout(
      "stack",
      note("screen.docket.withdraw-say"),
      left.length === 0
        ? note("screen.docket.withdraw-all-done")
        : preparing(view, "withdraw", {
            label: "screen.docket.withdraw-begin",
            means: "screen.docket.withdraw-begin-means",
            fields: (at) =>
              together(
                field({
                  name: `${at}-which`,
                  label: "screen.docket.withdraw-which",
                  takes: {
                    one: [
                      ...left.map(({ edition, publishedAt }) => ({
                        value: String(edition),
                        words: line(editionSaid(edition), moment(publishedAt)),
                      })),
                      ...(all.length > 1
                        ? [
                            {
                              value: "all",
                              words: said({ key: "screen.docket-public.every-edition", values: { edition: newest } }),
                            },
                          ]
                        : []),
                    ],
                  },
                  choices: "plain",
                }),
                publicReason(at),
              ),
            asked: (given, at) => {
              const which = given.chosen(`${at}-which`);
              if (which === null) return missing("screen.docket.withdraw-which-needed");
              const reason = reasonGiven(given, at);
              const editions = which === "all" ? { through: newest } : Number(which);
              return typeof reason === "string"
                ? { place: "withdrawal", case: caseIdOf(view), editions, reason }
                : reason;
            },
          }),
    ),
    { means: "screen.docket.withdraw-means" },
  );
}
