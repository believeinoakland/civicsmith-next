// The timeline of what the case's findings rest on. Its owners are shown too which events bear on a claim, choose which
// stay, and are told what the case says of each that they leave out.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import type { TimelineItem } from "@civicsmith/slice-case-facts";
import {
  gap,
  lanes,
  layout,
  list,
  type Phrase,
  row,
  said,
  section,
  strong,
  subsection,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { undrawn } from "./case-record.ts";
import { type CaseView, type Draft, draftOf, type Evidence, evidenceOf, isChecked, projectOf } from "./case-seen.ts";
import { saving, writtenBy } from "./case-writing.ts";
import { at as addressOf, isOwner, line, sentences, small, valueIn, way, worldTime } from "./parts.ts";
import { mayChoose } from "./rules-told.ts";

type Told = Extract<CaseNotice, { readonly notice: "timeline_events" }>["events"][number];

/** What an owner is told of each event of what they did, as the case is checked now; none for anybody else, and none
 *  while that isn't read. */
const toldOf = (view: CaseView, draft: Draft): readonly Told[] =>
  (isChecked(view, draft) ? (valueIn(view.readings.check)?.given.notices ?? []) : []).flatMap((one) =>
    one.notice === "timeline_events" ? one.events : [],
  );

const itemOf = ({ item }: Told): TimelineItem => item as unknown as TimelineItem;
const bearsSaid = ({ bears }: Told): View | null =>
  bears ? small(tag("screen.case.timeline-bears", { as: "strong", means: "screen.case.timeline-bears-means" })) : null;

/** The part as it is written with one event left out, or put back: each other goes back by its key, one out of the
 *  reader's sight too. */
// canon:343836 — A write over a stale base is never silently applied
export function eventsBack(
  words: Draft["parts"]["timeline_out"]["words"],
  { event, stands }: Pick<Told, "event" | "stands">,
) {
  const others = (words ?? []).filter((one) => one.event !== event).map(({ key }) => ({ key }));
  const all = stands === "in" ? [...others, { event }] : others;
  return all.length === 0 ? null : all;
}
/** Leaving an event out of the timeline, or putting it back. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
function choosing(view: CaseView, draft: Draft, one: Told): View {
  const { stamp, words } = draft.parts.timeline_out;
  const isIn = one.stands === "in";
  return layout(
    "acts",
    saving(view, {
      ...{ part: "timeline_out", over: stamp, tone: "quiet" },
      key: `event-${isIn ? "out" : "in"}-${one.event}`,
      label: isIn ? "screen.case.timeline-leave-out" : "screen.case.timeline-put-back",
      words: () => eventsBack(words, one),
    }),
  );
}

const STANDS: Readonly<Record<Exclude<Told["stands"], "in">, Phrase>> = {
  named: "screen.case.timeline-named",
  alike: "screen.case.timeline-alike",
  out: "screen.case.timeline-unmentioned",
};
/** What was left out: each event with what the case says of it. */
function leftOut(view: CaseView, draft: Draft, all: readonly Told[], offers: boolean): View | null {
  const out = all.flatMap((one) => (one.stands === "in" ? [] : [{ one, says: STANDS[one.stands] }]));
  const isUnseen =
    isOwner(view) && (draft.parts.timeline_out.words ?? []).some(({ event }) => typeof event !== "string");
  if (out.length === 0 && !isUnseen) return null;
  return subsection(
    "screen.case.timeline-out",
    layout(
      "stack",
      out.length === 0
        ? null
        : layout(
            "sheet",
            ...out.map(({ one, says }) => {
              const { when, what } = itemOf(one);
              return row({
                key: `event-${one.event}`,
                mark: withIcon("sever"),
                words: strong(written(what)),
                beneath: line(when === null ? said("screen.published.no-date") : worldTime(when), bearsSaid(one)),
                says: small(said(says)),
                end: offers ? choosing(view, draft, one) : null,
              });
            }),
          ),
      isUnseen ? small(sentences(gap("withheld"), said("screen.case.timeline-unseen"))) : null,
      writtenBy(draft.parts.timeline_out),
    ),
  );
}

type Event = { readonly key: string; readonly item: TimelineItem; readonly ours: boolean; readonly says: View | null };
/** Both lanes in one order, and beneath them what has no date. */
function drawn(all: readonly Event[]): View {
  const dated = all.flatMap(({ item, ...one }) => (item.when === null ? [] : [{ ...one, item, when: item.when }]));
  const undated = all.filter(({ item }) => item.when === null);
  // Each lane comes in its own order; one with another they stand by their dates as those are written.
  const inOrder = dated.toSorted((a, b) => (a.when.value < b.when.value ? -1 : a.when.value > b.when.value ? 1 : 0));
  return layout(
    "stack",
    inOrder.length === 0
      ? null
      : lanes({
          theirs: codeWord("case-document", "they_did"),
          ours: codeWord("case-document", "we_did"),
          events: inOrder.map(({ key, when, item, ours, says }) => ({
            ...{ key, when: worldTime(when), what: written(item.what), ours },
            ...(says !== null && { says }),
          })),
        }),
    undated.length === 0
      ? null
      : layout(
          "stack",
          small(said("screen.published.timeline-undated")),
          list(
            undated.map(({ item, ours, says }) =>
              together(line(said(codeWord("case-document", ours ? "we_did" : "they_did")), written(item.what)), says),
            ),
          ),
        ),
  );
}

/** The timeline: for an owner by what the check tells of each event, else as the draft's copy has it. `offers` is whether
 *  its owners choose here, and `held` the timeline of a prepared text, where that is shown. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
// canon:1xppq4 — Case
export function timeline(
  view: CaseView,
  draft: Draft,
  offers: boolean,
  held: Evidence["timeline"] = evidenceOf(view)?.timeline ?? null,
): View {
  const told = toldOf(view, draft);
  const may = offers && mayChoose(view, draft);
  const theirs: readonly Event[] =
    told.length === 0
      ? (held?.theyDid ?? []).map((item, at) => ({ key: `theirs-${at}`, item, ours: false, says: null }))
      : told
          .filter(({ stands }) => stands === "in")
          .map((one) => ({
            ...{ key: `theirs-${one.event}`, item: itemOf(one), ours: false },
            says: !one.bears && !may ? null : layout("stack", bearsSaid(one), may ? choosing(view, draft, one) : null),
          }));
  const ours = (held?.weDid ?? []).map((item, at): Event => ({ key: `ours-${at}`, item, ours: true, says: null }));
  const all = [...theirs, ...ours];
  return section(
    codeWord("case-drafts", "timeline"),
    layout(
      "stack",
      ...(told.length === 0 || !may
        ? []
        : [small(said("screen.case.timeline-owners")), small(said("screen.case.timeline-cited"))]),
      held === null && told.length === 0
        ? undrawn(view)
        : all.length > 0
          ? drawn(all)
          : held === null
            ? null
            : layout("note", said("screen.case.timeline-none")),
      held !== null || told.length === 0
        ? null
        : layout("stack", small(strong(said(codeWord("case-document", "we_did")))), undrawn(view)),
      leftOut(view, draft, told, may),
      told.length === 0 || offers
        ? null
        : layout(
            "links",
            way(
              addressOf("case", projectOf(view.address), draftOf(view.address) ?? ""),
              "screen.publish.change-on-case",
            ),
          ),
    ),
    { means: "screen.case.timeline-means" },
  );
}
