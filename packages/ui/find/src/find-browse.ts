// All that the record holds, with no words given: a list or one table, what a member watches and what somebody asked the
// team to look at again; or what was placed in a theme.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  explained,
  field,
  fold,
  layout,
  link,
  type Missing,
  moment,
  origin,
  type Phrase,
  paragraph,
  row,
  rows,
  said,
  screenAddress,
  state,
  strong,
  subsection,
  table,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { whereTold } from "./find-results.ts";
import { type Browsed, type FindView, listsQuestions, type Reads, setLookedIn, within } from "./find-seen.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  asked,
  asText,
  besideLater,
  documentAmong,
  inShort,
  joined,
  kindNamed,
  line,
  listedNamed,
  markedKind,
  placeOf,
  sentences,
  settledSo,
  space,
  stateOf,
  turning,
  wentFrom,
} from "./parts.ts";
import { alikeSaid, judgedNamed } from "./told-apart.ts";

type Listed = Browsed["items"][number];

/** How a member names something listed, to watch it or to have it looked at again; `null` for what can't be. */
const marked = ({ kind, id }: Listed): { readonly kind: string; readonly id: string } | null => {
  const named = markedKind(kind);
  return named === null ? null : { kind: named, id };
};

const watching = (item: { readonly kind: string; readonly id: string }, on: boolean): View =>
  act(OPS.markWatched, {
    key: item.id,
    label: on ? "screen.find.watch" : "screen.find.watch-off",
    ...(on ? {} : { tone: "quiet" as const }),
    args: () => ({ item, on }),
  });

type Flagged = NonNullable<NonNullable<Listed["marks"]>["flagged"]>;

/** Why somebody asked for a second look, in their words; or, of a note removed for good, by whom, when and on what
 *  ground. */
// canon:2fvj3r — Expunging
const noteOf = ({ note, expunged }: Flagged): View | null =>
  expunged === null
    ? note === null
      ? null
      : written(note)
    : together(
        said({ key: "screen.find.flag-note-removed", values: { member: asText(expunged.by) } }),
        called(", "),
        moment(asText(expunged.at)),
        called(". "),
        said(codeWord("store", expunged.ground)),
      );

/** What was marked on something: the member's own watch, told to nobody else, and that the team is asked to look at it
 *  again, by whom and why. */
// canon:25nyjs — A watch mark is read back only to the member who set it
const marksOf = ({ marks, awaitsReview }: Listed): readonly View[] => [
  ...(awaitsReview ? [strong(said("screen.find.awaits-review"))] : []),
  ...(marks === null ? [undetermined(said("screen.find.marks-unread"))] : []),
  ...(marks?.watched ? [strong(said("screen.find.watched"))] : []),
  ...(marks?.flagged
    ? [
        sentences(
          strong(said("screen.find.flagged")),
          said({ key: "screen.find.flagged-by", values: { member: asText(marks.flagged.by) } }),
          noteOf(marks.flagged),
        ),
      ]
    : []),
];
const endOf = (item: Listed): View | null => {
  const named = marked(item);
  if (named === null || item.marks === null) return null;
  const { watched, flagged } = item.marks;
  return !watched && flagged === null
    ? null
    : layout(
        "acts",
        watched ? watching(named, false) : null,
        flagged === null
          ? null
          : act(OPS.clearSecondLook, { key: named.id, tone: "quiet", args: () => ({ item: named }) }),
      );
};

/** What is done with those picked: held together, however many; watched or flagged one at a time, since each is an act on
 *  one thing. */
// canon:crnvxr — Find
export function onPicked(
  { remember }: Pick<FindView, "remember">,
  items: readonly Listed[],
  picked: readonly string[],
): View {
  const chosen = items.filter(({ id }) => picked.includes(id));
  const only = chosen.length === 1 ? chosen[0] : undefined;
  const named = only === undefined ? null : marked(only);
  return together(
    act(OPS.holdSelection, {
      key: "listed",
      label: "screen.find.hold",
      icon: "hold",
      args: () => ({ ask: { of: "things" as const, things: chosen.map(({ id }) => ({ id })) } }),
      then: ({ written: held }) => remember({ held, opened: null, let: null }),
    }),
    named === null || only?.marks?.watched ? null : watching(named, true),
    chosen.length < 2 || !chosen.some((one) => marked(one) !== null)
      ? null
      : layout("small", said("screen.find.mark-one")),
    named === null || only?.marks?.flagged
      ? null
      : fold(
          `flag-${named.id}`,
          "screen.find.flag",
          together(
            field({
              name: `flag-${named.id}`,
              label: "screen.find.flag-note",
              help: "screen.find.flag-note-help",
              takes: "line",
              ownWords: true,
            }),
            act(OPS.flagSecondLook, {
              key: named.id,
              args: ({ typed }) => {
                const note = typed(`flag-${named.id}`).trim();
                const missing: Missing = { missing: "screen.find.flag-note-needed" };
                return note === "" ? missing : { item: named, note };
              },
              then: ({ written: { stood } }) => remember({ flagStood: stood }),
            }),
          ),
        ),
  );
}

/** How settled a listed document's figures are, and a later state of them that the team holds. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
const settledIn = ({ data }: Listed): View | null => (data === null ? null : settledSo(data));
const laterThan = ({ data }: Listed, items: readonly Listed[]): View | null =>
  data === null
    ? null
    : besideLater(data, (id) => {
        const other = items.find((one) => one.id === id);
        return other === undefined ? null : listedNamed(other);
      });

const changedOn = ({ changed }: Listed): View =>
  changed === null ? undetermined(said("screen.find.changed-untold")) : moment(asText(changed));

const EMPTY: Phrase = "screen.find.nothing-listed";

/** What a list of what is held doesn't hold, said beside every list of all kinds, with the way to what stands apart. */
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
const notInIt = (): View =>
  together(
    layout("small", said("screen.find.browse-not-in")),
    layout("links", link("/app/watched", withIcon("clock", said("screen.find.browse-watched")))),
  );

/** The team's questions, which their keeper lists. They can be narrowed to a project that draws on them, and by nothing
 *  else here: narrowed otherwise, none is listed, and that is said in place of there being none. */
// canon:crnvxr — Find
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
function questionsListed(view: FindView): View {
  const { address, memory, readings, remember } = view;
  if (memory.only !== null || setLookedIn(memory) !== null) return cannotNarrow(["inquiry"]);
  return state(asked(readings.asked), ({ items, next }) => {
    const all = items.map(({ question, words, state: stands, at, askedBy, origin: from }) => ({
      ...{ kind: "inquiry" as Listed["kind"], id: question as unknown as Listed["id"], name: words },
      ...{ state: stands as unknown as Listed["state"], changed: at, awaitsReview: false, marks: null, data: null },
      // Until somebody takes one up that the machine raised, nobody has asked it.
      isAsked: from.from !== "machine" || askedBy !== null,
      isRaised: from.from === "machine" || (from.from === "package" && from.raised !== null),
    }));
    return together(
      layout(
        "small",
        said(
          within(address, memory).in === "focus"
            ? "screen.find.browse-questions-drawn"
            : "screen.find.browse-questions",
        ),
      ),
      rows({
        name: "all",
        rows: all.map((item) => ({
          key: item.id,
          pick: called(item.name ?? item.id),
          words: strong(listedNamed(item)),
          beneath: line(
            item.state === null ? null : stateOf(item.kind, item.state),
            together(
              said(item.isAsked ? "screen.find.asked" : "screen.question.surfaced"),
              space,
              moment(asText(item.changed)),
            ),
            item.isRaised ? origin({ by: "machine" }) : null,
          ),
        })),
        hold: { acts: (picked) => onPicked(view, all, picked) },
        empty: said(EMPTY),
      }),
      turning("listed", memory.turned, next, (turned) => remember({ turned })),
    );
  });
}
const cannotNarrow = (kinds: readonly string[]): View =>
  layout(
    "small",
    together(
      said("screen.find.left-out-kinds"),
      space,
      joined(kinds.map((kind) => said(kindNamed(kind)))),
      called("."),
    ),
  );

/** Where the list looked, and whether it is all of that: it says that it lists everything only where it does. */
// canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
function listedFrom({ memory }: FindView, within: Browsed["within"]): View {
  const narrowed = memory.kind !== null || memory.only !== null;
  return !narrowed && within.in === "whole" && within.widenedFrom === null
    ? said("screen.find.browse-says")
    : sentences(said(whereTold(within)), narrowed ? said("screen.find.browse-narrowed") : null);
}

/** All that is held, as the member narrowed it. */
export function browsing(view: FindView): View {
  const { memory, readings, remember } = view;
  if (memory.theme !== null) return state(asked(readings.theme), (placed) => inTheme(view, placed));
  if (listsQuestions(memory)) return questionsListed(view);
  return state(asked(readings.listed), (listed) => {
    const { items, next, total, awaitingReview, leftOut, within, unread, beside } = listed;
    const named = (item: Listed): View => judgedNamed(beside, item.kind, item.id) ?? listedNamed(item);
    const hold = { acts: (picked: readonly string[]) => onPicked(view, items, picked) };
    return together(
      memory.flagStood ? layout("note", said("screen.find.flag-stood")) : null,
      layout("small", listedFrom(view, within)),
      memory.kind === null ? notInIt() : null,
      layout(
        "small",
        line(
          strong(said({ key: "screen.find.total", values: { count: total } })),
          strong(said({ key: "screen.find.total-awaiting", values: { count: awaitingReview } })),
        ),
      ),
      leftOut.length === 0 ? null : cannotNarrow(leftOut),
      unread ? layout("small", said("screen.find.unread")) : null,
      memory.as === "table"
        ? table({
            name: "all",
            rows: items,
            key: ({ id }) => id,
            columns: [
              {
                heading: "screen.find.column-item",
                means: "screen.find.column-item-means",
                cell: (item) => together(named(item), apartBeneath(beside, item), laterThan(item, items)),
                sortedBy: ({ name }) => name ?? "",
              },
              {
                heading: "screen.find.column-kind",
                means: "screen.find.column-kind-means",
                cell: ({ kind }) => said(kindNamed(kind)),
                sortedBy: ({ kind }) => kind,
              },
              {
                heading: "screen.find.column-state",
                means: "screen.find.column-state-means",
                cell: ({ kind, state: stands }) => (stands === null ? null : stateOf(kind, stands)),
                sortedBy: ({ state: stands }) => stands ?? "",
              },
              {
                heading: "screen.find.column-changed",
                means: "screen.find.column-changed-means",
                cell: changedOn,
                sortedBy: ({ changed }) => changed ?? "",
              },
            ],
            panel: (item) => {
              const marks = marksOf(item);
              return layout(
                "stack",
                settledIn(item),
                marks.length === 0 ? null : paragraph(line(...marks)),
                endOf(item),
              );
            },
            hold,
            empty: said(EMPTY),
          })
        : rows({
            name: "all",
            rows: items.map((item) => ({
              key: item.id,
              pick:
                judgedNamed(beside, item.kind, item.id) ??
                called(item.name ?? item.address ?? inShort(item.begins?.text ?? item.id)),
              words: strong(named(item)),
              beneath: line(
                said(kindNamed(item.kind)),
                item.state === null ? null : stateOf(item.kind, item.state),
                item.changed === null ? null : together(said("screen.find.changed"), space, changedOn(item)),
                alikeSaid(beside, item.id),
                settledIn(item),
                ...marksOf(item),
              ),
              says: laterThan(item, items),
              end: endOf(item),
            })),
            hold,
            empty: said(EMPTY),
          }),
      turning("listed", memory.turned, next, (turned) => remember({ turned })),
    );
  });
}
/** The same of a cell, under the name in it. */
const apartBeneath = (beside: Browsed["beside"], { id }: Listed): View | null => {
  const apart = alikeSaid(beside, id);
  return apart === null ? null : layout("small", apart);
};

/** What a member placed in a theme, and apart from it what was only proposed for it. */
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
function inTheme(
  view: FindView,
  { given: { theme, members, hunches, truncated, removed }, each }: Reads["theme"],
): View {
  const placed = (all: typeof members): View =>
    layout(
      "sheet",
      ...all.map(({ target, standing, byHandle, note }) =>
        row({
          key: `${target.document}-${target.extent.ref}`,
          words: documentAmong(each, target.document),
          beneath: line(placeOf(target.extent), said({ key: "screen.find.placed-by", values: { member: byHandle } })),
          says: standing === "hunch" || note !== null ? explained(note) : null,
          end: link(
            screenAddress(AT.findIn, { subject: target.document }),
            withIcon("search", said("screen.find.find-in-it")),
          ),
        }),
      ),
    );
  return together(
    paragraph(strong(called(theme.name)), called(": "), written(theme.test)),
    wentFrom(view, removed),
    members.length === 0 ? layout("note", said("screen.find.theme-empty")) : placed(members),
    hunches.length === 0
      ? null
      : subsection(
          "screen.find.theme-hunches",
          layout("small", said("screen.find.theme-hunches-says")),
          placed(hunches),
        ),
    truncated ? layout("small", said("screen.find.theme-cut")) : null,
  );
}
