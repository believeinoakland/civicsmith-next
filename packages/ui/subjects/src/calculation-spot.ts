// The spot-check: a random sample that anybody can draw again, what members saw at each thing drawn, and what that says
// of the whole, with how far it can be off.

import { codeWord } from "@civicsmith/edge-words";
import type { RecordedDraw } from "@civicsmith/substrate-datasets";
import {
  act,
  called,
  day,
  facts,
  field,
  fold,
  form,
  grade,
  identifier,
  layout,
  link,
  type Missing,
  paragraph,
  type Reading,
  row,
  type SendStep,
  said,
  section,
  sideBySide,
  state,
  thing,
  together,
  toKeep,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { sourceIn } from "./calculation-forms.ts";
import { BEGUN, type CalculationView, cleared, isRead, opens, percent, type SpotRead } from "./calculation-page.ts";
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
  moneyAt,
  note,
  pager,
  zoneIn,
} from "./parts.ts";

/** What a sample can be drawn from: a set that is frozen already, or the ids of what is to be frozen first, with what
 *  they answered in words. */
export type Frame =
  | { readonly set: string }
  | { readonly ids: readonly string[]; readonly query: string }
  | { readonly cannot: "table" | "cut" | "nothing" };

/** A thing drawn, leading to where it can be seen. */
const itemSaid = (id: string): View =>
  id.startsWith("INFO-")
    ? thing({ kind: "document", id, name: called(id), card: [said("screen.subject.document-card")] })
    : id.startsWith("MNY-")
      ? link(moneyAt(id), called(id))
      : identifier(id);

// canon:mhz15q — A spot-check: freeze a set, draw with a recorded seed, visit, and estimate over the visits
// canon:k3jpex — A draw ranks every key on the SHA-256 of the seed and the key, takes the first n, and reads no clock
function drawing(view: CalculationView, frame: Frame): View {
  const { memory, remember } = view;
  const at = (name: string): string => `${name}-${memory.made}`;
  if ("cannot" in frame)
    return together(
      frame.cannot === "table" ? note("screen.calculation.draw-table") : null,
      sourceIn(view, "sample", "screen.calculation.draw-documents"),
      note(frame.cannot === "cut" ? "screen.calculation.draw-cut" : "screen.calculation.draw-documents-help"),
    );
  return form(
    "ids" in frame ? said({ key: "screen.calculation.draw-from", values: { count: frame.ids.length } }) : null,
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
          if (!Number.isInteger(n) || n < 1) return { missing: "screen.calculation.draw-count-needed" };
          if (seed === "") return { missing: "screen.calculation.seed-needed" };
          if (asked === "") return { missing: "screen.calculation.draw-question-needed" };
          return { set: "set" in frame ? frame.set : "", n, seed, question: asked, focus: null };
        },
        // What is drawn from is frozen by the same press, so that nobody can say it changed since.
        first: async (args, _given, send: SendStep) =>
          "set" in frame
            ? args
            : {
                ...args,
                set: (await send(OPS.freezeSet, { query: frame.query, ids: frame.ids, focus: null })).written.key,
              },
        then: ({ written: draw }) => remember({ ...cleared(memory), form: "", draw }),
      }),
    ),
    // canon:maxqyy — A draw is a mechanical selection, not the machine choosing what to look into
    note("screen.calculation.draw-says"),
  );
}

/** What was drawn just now, which no op reads again: the member keeps the list, with all that drawing it again takes. */
// canon:k3jpex — A draw ranks every key on the SHA-256 of the seed and the key, takes the first n, and reads no clock
const drawn = ({ memory: { draw } }: CalculationView): ViewPart =>
  draw === null
    ? null
    : together(
        facts([
          ...(draw.question === null ? [] : [["screen.calculation.draw-question", written(draw.question)] as const]),
          ["screen.calculation.seed", identifier(draw.seed)],
        ]),
        note("screen.calculation.drawn-keep"),
        layout("sheet", ...draw.sample.map((id) => row({ key: id, mark: withIcon("todo"), words: itemSaid(id) }))),
        toKeep({ text: listOf(draw), shown: false, file: "sample.json" }),
      );

/** A draw as it is kept outside the record: its page, and what whoever draws it again needs, by the names of its own. */
const listOf = ({ key, set, frameHash, frameSize, seed, n, method, question, by, at, sample }: RecordedDraw): string =>
  JSON.stringify({ page: drawAt(key), question, seed, n, method, set, frameSize, frameHash, by, at, sample }, null, 2);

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
function counting(view: CalculationView, draw: string): View {
  const { memory, remember, readings } = view;
  const at = (name: string): string => `${name}-${memory.made}`;
  const own = memory.draw?.key === draw ? memory.draw : null;
  const sample = own?.sample ?? [];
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
    sample.length === 0
      ? field({
          name: at("item"),
          label: "screen.calculation.item",
          help: "screen.calculation.item-help",
          takes: "line",
        })
      : menu(
          at("item"),
          "screen.calculation.item",
          sample.map((id) => ({ value: id, words: called(id) })),
        ),
    // What each is judged by stands over the yes or no.
    // canon:mhz15q — A spot-check: freeze a set, draw with a recorded seed, visit, and estimate over the visits
    own === null || own.question === null
      ? note("screen.calculation.question-kept")
      : facts([["screen.calculation.draw-question", written(own.question)]]),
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
          const item = sample.length === 0 ? typed(at("item")).trim() : chosen(at("item"));
          const finding = chosen(at("finding"));
          if (!item) return { missing: "screen.calculation.item-needed" };
          if (!finding) return { missing: "screen.calculation.finding-needed" };
          const seen = account(typed);
          if ("missing" in seen) return seen;
          const photo = memory.source.photo.chosen;
          return {
            draw,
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

/** The three readings of a spot-check: the draw, what members found, and what it estimates. */
// canon:5wzt0c — Items that could not be judged are counted apart by reason, never as no and never as zero
// canon:tzemsc — An estimate over visits states its assumption in words, takes testimony's grade, and is refused with no item judged
function foundBy(view: CalculationView, { estimate, visits }: SpotRead): View {
  const { memory } = view;
  const { drawn: n, setSize, judged, yes, share, interval, apart } = estimate;
  const visited = n - apart.notVisited;
  const seed = memory.draw?.key === estimate.draw ? memory.draw.seed : null;
  return together(
    sideBySide([
      {
        name: "screen.calculation.the-draw",
        value: inLine(
          said({ key: "screen.calculation.drawn", values: { count: n, size: setSize } }),
          seed === null ? null : identifier(seed),
        ),
        says: said(seed === null ? "screen.calculation.draw-again-kept" : "screen.calculation.draw-again"),
      },
      {
        name: "screen.calculation.found",
        value: inLine(
          said({ key: "screen.calculation.visited", values: { count: visited, drawn: n } }),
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
    ]),
    layout(
      "sheet",
      ...visits.map(({ item, finding, by, observedAt, testimony, exhibits }, nth) =>
        row({
          key: `${item} ${nth}`,
          mark: withIcon("subject"),
          words: inLine(itemSaid(item), said(codeWord("analysis", finding))),
          end: grade({ scale: "testimony", letter: "D", because: called(by) }),
          beneath: [
            called(by),
            observedAt === null ? null : day(observedAt.value.slice(0, 10)),
            thing({
              kind: testimony.startsWith("INFO-") ? "document" : "observation",
              id: testimony,
              name: said("screen.calculation.account"),
              card: [said("screen.calculation.account")],
            }),
            said(exhibits.length === 0 ? "screen.calculation.no-photo" : "screen.calculation.with-photo"),
          ],
          says: estimate.inTension.includes(item) ? said("screen.calculation.visits-disagree") : null,
        }),
      ),
    ),
    note("screen.calculation.spot-limits"),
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

/** The spot-check of what a page is of: the sample that stands, and the three things done with one. */
// canon:h1g4tx — Members spot-check a sample picked by a recorded random draw
export function spotCheckOn(view: CalculationView, draw: string | null, frame: Frame): View {
  const { memory, readings } = view;
  const spots = atTimes(readings.spots);
  const spot: Reading<SpotRead> | undefined =
    atTimes(readings.spot) ??
    (spots?.is === "read" && draw !== null ? spots.value.more[draw] : spots?.is === "read" ? undefined : spots);
  const none = spot?.is === "refused" && spot.refusal.code === "none_judged";
  return section(
    "screen.calculation.spot",
    together(
      note("screen.calculation.spot-says"),
      draw === null
        ? null
        : none
          ? note("screen.calculation.none-judged")
          : state(spot ?? { is: "waiting" }, (read) => foundBy(view, read)),
      drawn(view),
      howItWorks(),
      layout(
        "acts",
        opens(view, "draw", "screen.calculation.draw"),
        opens(view, "saw", "screen.calculation.record-saw"),
        draw === null ? null : opens(view, "visit", "screen.calculation.count-visit"),
      ),
      memory.form === "draw" ? section("screen.calculation.draw", drawing(view, frame)) : null,
      memory.form === "saw" ? section("screen.calculation.record-saw", whatISaw(view)) : null,
      memory.form === "visit" && draw !== null ? section("screen.calculation.count-visit", counting(view, draw)) : null,
    ),
    { means: "screen.calculation.spot-means" },
  );
}
/** What was found by the words looked for, as something a sample can be drawn from: whole, or not at all. */
export function frameFound(view: CalculationView): Frame {
  const { words } = view.memory.source.sample;
  const found = isRead(atTimes(view.readings["source-sample"]));
  if (words === BEGUN.source.sample.words || found === null) return { cannot: "nothing" };
  const searched = found.lanes.flatMap((one) => (one.searched && one.of === "documents" ? [one] : []));
  const [lane] = searched;
  if (lane === undefined) return { cannot: "nothing" };
  // A sample of the first page of what was found would say something of that page alone.
  if (found.unread || lane.next !== null || lane.looked !== "whole") return { cannot: "cut" };
  const ids = [...new Set(lane.hits.map(({ document }) => document as string))];
  return ids.length === 0 ? { cannot: "nothing" } : { ids, query: words };
}
