// The spot-check: a random sample that anybody can draw again, what members saw at each thing drawn, and what that says
// of the whole, with how far it can be off.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  facts,
  field,
  fold,
  form,
  identifier,
  layout,
  link,
  type Missing,
  moment,
  paragraph,
  type Reading,
  type SendStep,
  said,
  section,
  sideBySide,
  state,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type DrawnRead, isDisputed, isOfRows, itemSaid, questionOf, thingsDrawn } from "./calculation-draw.ts";
import { sourceIn } from "./calculation-forms.ts";
import {
  BEGUN,
  type CalculationView,
  cleared,
  isRead,
  ofAddress,
  opens,
  percent,
  type SpotRead,
} from "./calculation-page.ts";
import { NOWHERE } from "./choosing.ts";
import { OPS } from "./ops.ts";
import {
  atTimes,
  dateShown,
  drawAt,
  gapless,
  gradeOf,
  inLine,
  menu,
  menuAtOnce,
  note,
  only,
  pager,
  type Turned,
  tableAt,
  zoneIn,
} from "./parts.ts";

/** Something a sample can be drawn from, in words, with its key among the others: a set that is frozen already or a
 *  table, or the ids of what is to be frozen first, with what they answered in words. */
export type Frame = { readonly key: string; readonly says: View } & (
  | { readonly set: string }
  | { readonly ids: readonly string[]; readonly query: string }
);
/** What there is to draw from, or why documents have to be looked for, or looked for again. */
export type Frames = readonly Frame[] | { readonly cannot: "cut" | "nothing" };

// canon:mhz15q — A spot-check: freeze a set, draw with a recorded seed, visit, and estimate over the visits
// canon:k3jpex — A draw ranks every key on the SHA-256 of the seed and the key, takes the first n, and reads no clock
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function drawing(view: CalculationView, frames: Frames): View {
  const { memory, remember, address, go } = view;
  const at = (name: string): string => `${name}-${memory.made}`;
  if ("cannot" in frames)
    return together(
      sourceIn(view, "sample", "screen.calculation.draw-documents"),
      note(frames.cannot === "cut" ? "screen.calculation.draw-cut" : "screen.calculation.draw-documents-help"),
    );
  const frame = frames.length === 1 ? frames[0] : frames.find(({ key }) => key === memory.from);
  return form(
    frames.length > 1
      ? field({
          name: at("from"),
          label: "screen.calculation.draw-which",
          takes: { one: frames.map(({ key, says }) => ({ value: key, words: says })) },
          choices: "plain",
          atOnce: { stands: memory.from, choose: (from) => remember({ from }) },
        })
      : frame === undefined
        ? null
        : together(said("screen.calculation.drawn-from"), gapless, frame.says),
    field({ name: at("n"), label: "screen.calculation.draw-count", takes: "number" }),
    field({ name: at("seed"), label: "screen.calculation.seed", help: "screen.calculation.seed-help", takes: "line" }),
    field({
      name: at("asked"),
      label: "screen.calculation.draw-question",
      help: "screen.calculation.draw-question-help",
      takes: "line",
      ownWords: true,
    }),
    layout(
      "acts",
      act(OPS.recordDraw, {
        label: "screen.calculation.draw",
        tone: "primary",
        args: ({ typed }) => {
          const [n, seed, asked] = [Number(typed(at("n"))), typed(at("seed")).trim(), typed(at("asked")).trim()];
          if (frame === undefined) return { missing: "screen.calculation.draw-which-needed" };
          if (!Number.isInteger(n) || n < 1) return { missing: "screen.calculation.draw-count-needed" };
          if (seed === "") return { missing: "screen.calculation.seed-needed" };
          if (asked === "") return { missing: "screen.calculation.draw-question-needed" };
          return { set: "set" in frame ? frame.set : "", n, seed, question: asked, focus: null };
        },
        // What isn't frozen yet is frozen by the same press, so that nobody can say it changed since. A table and a set
        // never change.
        first: async (args, _given, send: SendStep) =>
          frame === undefined || "set" in frame
            ? args
            : {
                ...args,
                set: (await send(OPS.freezeSet, { query: frame.query, ids: frame.ids, focus: null })).written.key,
              },
        then: ({ written: { key } }) => {
          // The page of one sample is never shown with another's: its address says which it is of. One of a set frozen
          // just now opens its own page too, since no list has it and that address alone leads back to it.
          const opensOwn = ofAddress(address.subject).of === "draw" || (frame !== undefined && "ids" in frame);
          remember({ ...cleared(memory), form: "", draw: opensOwn ? null : key, turnedThings: [] });
          if (opensOwn) go(drawAt(key));
        },
      }),
    ),
    // canon:maxqyy — A draw is a mechanical selection, not the machine choosing what to look into
    note("screen.calculation.draw-says"),
  );
}

/** Writing down what the member saw: their own account, which the visit then rests on. */
// canon:ybe348 — A spot-check visit needs no photo
function whatISaw(view: CalculationView): View {
  const { memory, remember, readings } = view;
  const at = (name: string): string => `${name}-${memory.made}`;
  const zone = zoneIn(atTimes(readings.zone));
  return form(
    field({
      name: at("words"),
      label: "screen.calculation.saw",
      help: "screen.calculation.saw-help",
      takes: "lines",
      ownWords: true,
    }),
    field({ name: at("seen"), label: "screen.calculation.saw-day", takes: "day" }),
    field({ name: at("where"), label: "screen.calculation.saw-where", takes: "line", ownWords: true }),
    field({ name: at("basis"), label: "screen.calculation.saw-basis", takes: "line", ownWords: true }),
    layout(
      "acts",
      act(OPS.recordObservation, {
        label: "screen.calculation.record-saw",
        tone: "primary",
        args: ({ typed }) => {
          const [words, seen, where, basis] = ["words", "seen", "where", "basis"].map((name) => typed(at(name)).trim());
          if (!words) return { missing: "screen.calculation.saw-needed" };
          if (!seen) return { missing: "screen.calculation.saw-day-needed" };
          if (!basis) return { missing: "screen.calculation.saw-basis-needed" };
          if (!("zone" in zone)) return zone;
          return {
            words,
            observedAt: { value: seen, precision: "day", zone: zone.zone },
            where: where || null,
            basis,
            relays: null,
            project: null,
            draft: null,
          };
        },
        then: ({ written: { observation: id, observedAt } }) =>
          remember({ ...cleared(memory), form: "visit", testimony: { id, observedAt } }),
      }),
    ),
  );
}

/** Choosing the account that a visit rests on: one of the member's own observations, the last first, whenever it was
 *  recorded; or a document of their own that tells it. */
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
function accountIn(view: CalculationView): View {
  const { memory, remember, readings } = view;
  return together(
    state(
      atTimes(readings.accounts) ?? { is: "waiting" },
      ({ items, next }) => {
        const own = items.filter(({ withdrawn }) => withdrawn === null);
        return together(
          menuAtOnce(
            `account-${memory.made}`,
            "screen.calculation.account-which",
            own.map(({ observation, observedAt, where, words }) => ({
              value: observation,
              words: inLine(
                dateShown(observedAt.value),
                where === null ? null : written(where),
                written(words.length > SHOWN ? `${words.slice(0, SHOWN)}…` : words),
              ),
            })),
            memory.testimony?.id ?? "",
            (id) => {
              const one = own.find(({ observation }) => observation === id);
              remember({
                testimony: one === undefined ? null : { id, observedAt: one.observedAt },
                source: { ...memory.source, account: NOWHERE },
              });
            },
          ),
          // An account chosen on a page that is turned away from is no longer in the list, so it is no longer chosen.
          pager("accounts", memory.turnedAccounts, next, (turnedAccounts) =>
            remember({ turnedAccounts, testimony: null }),
          ),
        );
      },
      {
        none: ({ items, next }) =>
          next === null && memory.turnedAccounts.length === 0 && items.every(({ withdrawn }) => withdrawn !== null),
        empty: note("screen.calculation.saw-first"),
      },
    ),
    memory.testimony === null
      ? together(
          sourceIn(view, "account", "screen.calculation.account-document"),
          memory.source.account.chosen === null
            ? null
            : field({ name: `account-seen-${memory.made}`, label: "screen.calculation.saw-day", takes: "day" }),
        )
      : null,
  );
}
/** The most characters of an account that tell it from another in a list. */
const SHOWN = 80;

/** Counting an account for one of the things drawn, with what it found. */
// canon:ybe348 — A spot-check visit needs no photo
function counting(view: CalculationView, read: DrawnRead): View {
  const { memory, remember, readings } = view;
  const at = (name: string): string => `${name}-${memory.made}`;
  const { draw, things } = read.given;
  // The things offered turn on the page now shown, and so does the field's name, so that none chosen before is sent.
  const itemField = at(`item-${memory.turnedThings.length}`);
  /** The account chosen, with the day it was seen, or what is missing of it. */
  const account = (
    typed: (name: string) => string,
  ): { readonly id: string; readonly observedAt: unknown } | Missing => {
    if (memory.testimony !== null) return memory.testimony;
    const document = memory.source.account.chosen?.passage.document;
    if (document === undefined) return { missing: "screen.calculation.account-needed" };
    const [seen, zone] = [typed(`account-seen-${memory.made}`).trim(), zoneIn(atTimes(readings.zone))];
    if (seen === "") return { missing: "screen.calculation.saw-day-needed" };
    return "zone" in zone ? { id: document, observedAt: { value: seen, precision: "day", zone: zone.zone } } : zone;
  };
  return form(
    accountIn(view),
    menu(
      itemField,
      "screen.calculation.item",
      things.items.map((one) => ({ value: one.item, words: itemSaid(read, one) })),
    ),
    things.next === null && memory.turnedThings.length === 0 ? null : note("screen.calculation.item-paged"),
    // What each is judged by stands over the yes or no.
    // canon:rg0c19 — A draw may carry the question each drawn item is judged by
    facts([["screen.calculation.draw-question", questionOf(draw)]]),
    field({
      name: at("finding"),
      label: "screen.calculation.finding",
      takes: {
        one: (["yes", "no", "could_not_tell"] as const).map((value) => ({
          value,
          words: said(codeWord("analysis", value)),
        })),
      },
      choices: "plain",
    }),
    sourceIn(view, "photo", "screen.calculation.photo"),
    note("screen.calculation.photo-says"),
    layout(
      "acts",
      act(OPS.recordVisit, {
        label: "screen.calculation.count-visit",
        tone: "primary",
        reason: "none",
        args: ({ typed, chosen }) => {
          const item = chosen(itemField);
          const finding = chosen(at("finding"));
          if (!item) return { missing: "screen.calculation.item-needed" };
          if (!finding) return { missing: "screen.calculation.finding-needed" };
          const seen = account(typed);
          if ("missing" in seen) return seen;
          const photo = memory.source.photo.chosen;
          return {
            draw: draw.key,
            item,
            testimony: seen.id,
            finding,
            exhibits: photo === null ? [] : [photo.passage.document],
            observedAt: seen.observedAt,
          };
        },
        then: () => remember({ ...cleared(memory), form: "", testimony: null }),
      }),
    ),
  );
}

/** What was found while nothing is judged, told apart by reason: of the things on the page now shown, since no estimate
 *  counts them all. */
// canon:5wzt0c — Items that could not be judged are counted apart by reason, never as no and never as zero
function unjudged({ given: { things } }: DrawnRead, turned: Turned): { readonly value: View; readonly says: View } {
  const { items, next } = things;
  const visited = items.filter(({ visits }) => visits.length > 0);
  const disagree = visited.filter(isDisputed).length;
  const unsure = visited.filter(({ visits }) => visits.every(({ finding }) => finding === "could_not_tell")).length;
  return {
    value: inLine(
      said("screen.calculation.none-judged"),
      said({ key: "screen.calculation.visited", values: { count: visited.length, drawn: items.length } }),
      unsure === 0 ? null : said({ key: "screen.calculation.found-unsure", values: { count: unsure } }),
      disagree === 0 ? null : said({ key: "screen.calculation.found-disagree", values: { count: disagree } }),
    ),
    says: together(
      said("screen.calculation.none-judged-says"),
      ...(next === null && turned.length === 0 ? [] : [gapless, said("screen.calculation.found-on-page")]),
    ),
  };
}

/** The three readings of a spot-check: the draw, what members found, and what it estimates. `spot` is `null` while
 *  nothing of the sample is judged. */
// canon:5wzt0c — Items that could not be judged are counted apart by reason, never as no and never as zero
// canon:tzemsc — An estimate over visits states its assumption in words, takes testimony's grade, and is refused with no item judged
function foundBy(read: DrawnRead, spot: SpotRead | null, turned: Turned): View {
  const { draw } = read.given;
  const theDraw = {
    name: "screen.calculation.the-draw",
    value: inLine(
      said({ key: "screen.calculation.drawn", values: { count: draw.n, size: draw.frameSize } }),
      identifier(draw.seed),
    ),
    says: said("screen.calculation.draw-again"),
  } as const;
  if (spot === null)
    return sideBySide([
      theDraw,
      {
        name: "screen.calculation.found",
        ...unjudged(read, turned),
      },
    ]);
  const { estimate } = spot;
  const { drawn: n, setSize, judged, yes, share, interval, apart } = estimate;
  return sideBySide([
    theDraw,
    {
      name: "screen.calculation.found",
      value: inLine(
        said({ key: "screen.calculation.visited", values: { count: n - apart.notVisited, drawn: n } }),
        said({ key: "screen.calculation.found-yes", values: { count: yes } }),
        said({ key: "screen.calculation.found-no", values: { count: judged - yes } }),
        apart.couldNotTell === 0
          ? null
          : said({ key: "screen.calculation.found-unsure", values: { count: apart.couldNotTell } }),
        apart.disagree === 0
          ? null
          : said({ key: "screen.calculation.found-disagree", values: { count: apart.disagree } }),
      ),
      says: said("screen.calculation.found-says"),
    },
    {
      name: "screen.calculation.estimate",
      value: inLine(
        said({ key: "screen.calculation.estimate-share", values: { share: percent(share), count: judged } }),
        said({
          key: "screen.calculation.estimate-range",
          values: {
            confidence: percent(interval.confidence),
            low: percent(interval.lowShare),
            high: percent(interval.highShare),
          },
        }),
      ),
      says: together(
        said({
          key: "screen.calculation.estimate-count",
          values: { size: setSize, low: interval.low, high: interval.high },
        }),
        gapless,
        said(codeWord("analysis", estimate.assumption)),
        gapless,
        gradeOf(estimate.grade),
      ),
    },
  ]);
}

/** The sample a page shows, as the record holds it, and what members found of it. */
function theSample(view: CalculationView, read: DrawnRead, spot: Reading<SpotRead>): View {
  const { memory, remember, address } = view;
  const { draw, things } = read.given;
  const isOwnPage = ofAddress(address.subject).of === "draw";
  const none = spot.is === "refused" && spot.refusal.code === "none_judged";
  const found = spot.is === "read" ? spot.value : null;
  return together(
    facts([
      ["screen.calculation.draw-question", questionOf(draw)],
      ...(isOfRows(things.items)
        ? [["screen.calculation.drawn-from", link(tableAt(draw.set), said("screen.calculation.a-table"))] as const]
        : []),
      ["screen.calculation.who-drew", inLine(called(draw.by), moment(draw.at))],
    ]),
    found !== null || none
      ? foundBy(read, found, memory.turnedThings)
      : together(
          facts([
            [
              "screen.calculation.the-draw",
              said({ key: "screen.calculation.drawn", values: { count: draw.n, size: draw.frameSize } }),
            ],
            ["screen.calculation.seed", identifier(draw.seed)],
          ]),
          state(spot, () => null),
        ),
    isOwnPage
      ? things.items.some(({ item }) => /^(INFO|MNY)-/.test(item))
        ? note("screen.calculation.draw-keep")
        : null
      : layout("links", link(drawAt(draw.key), withIcon("finding", said("screen.calculation.a-draw")))),
    note("screen.calculation.spot-limits"),
    thingsDrawn(read, memory.turnedThings, (turnedThings) => remember({ turnedThings })),
  );
}

/** How a spot-check works, in words that hold for every one. */
// canon:qpzh0r — Help: How spot-checks work
const howItWorks = (): View =>
  fold(
    "how",
    "screen.calculation.how",
    together(
      ...(
        [
          "screen.calculation.how-does",
          "screen.calculation.how-random",
          "screen.calculation.how-result",
          "screen.calculation.how-not",
          "screen.calculation.how-visit",
        ] as const
      ).map((words) => paragraph(said(words))),
    ),
  );

/** The sample that a page shows: the one drawn here, the one that its address names, or the one that the calculation
 *  rests on. */
export function sampleOn(
  { readings }: CalculationView,
  draw: string,
): {
  readonly drawn: Reading<DrawnRead>;
  readonly spot: Reading<SpotRead>;
} {
  const rests = atTimes(readings.rests);
  const [drawn, spot] = [atTimes(readings.drawn), atTimes(readings.spot)];
  return {
    drawn:
      drawn ??
      (rests?.is === "read"
        ? only(rests.value.more[`drawn ${draw}`], (one) => ("drawn" in one ? one.drawn : null))
        : (rests ?? { is: "waiting" })),
    spot:
      spot ??
      (rests?.is === "read"
        ? only(rests.value.more[`spot ${draw}`], (one) => ("spot" in one ? one.spot : null))
        : (rests ?? { is: "waiting" })),
  };
}

/** The spot-check of what a page is of: the sample that stands, those drawn from the same thing before, and the three
 *  things done with one. */
// canon:h1g4tx — Members spot-check a sample picked by a recorded random draw
export function spotCheckOn(view: CalculationView, draw: string | null, frames: Frames, before: ViewPart = null): View {
  const { memory } = view;
  const sample = draw === null ? null : sampleOn(view, draw);
  return section(
    "screen.calculation.spot",
    together(
      note("screen.calculation.spot-says"),
      sample === null ? null : state(sample.drawn, (read) => theSample(view, read, sample.spot)),
      before,
      howItWorks(),
      layout(
        "acts",
        opens(view, "draw", "screen.calculation.draw"),
        opens(view, "saw", "screen.calculation.record-saw"),
        sample?.drawn.is === "read" ? opens(view, "visit", "screen.calculation.count-visit") : null,
      ),
      memory.form === "draw" ? section("screen.calculation.draw", drawing(view, frames)) : null,
      memory.form === "saw" ? section("screen.calculation.record-saw", whatISaw(view)) : null,
      memory.form === "visit" && sample !== null
        ? section(
            "screen.calculation.count-visit",
            state(sample.drawn, (read) => counting(view, read)),
          )
        : null,
    ),
    { means: "screen.calculation.spot-means" },
  );
}
/** What was found by the words looked for, as something a sample can be drawn from: whole, or not at all. */
export function framesFound(view: CalculationView): Frames {
  const { words } = view.memory.source.sample;
  const found = isRead(atTimes(view.readings["source-sample"]));
  if (words === BEGUN.source.sample.words || found === null) return { cannot: "nothing" };
  const searched = found.lanes.flatMap((one) => (one.searched && one.of === "documents" ? [one] : []));
  const [lane] = searched;
  if (lane === undefined) return { cannot: "nothing" };
  // A sample of the first page of what was found would say something of that page alone.
  if (found.unread || lane.next !== null || lane.looked !== "whole") return { cannot: "cut" };
  const ids = [...new Set(lane.hits.map(({ document }) => document as string))];
  return ids.length === 0
    ? { cannot: "nothing" }
    : [
        {
          key: "found",
          says: said({ key: "screen.calculation.documents-found", values: { count: ids.length } }),
          ids,
          query: words,
        },
      ];
}
