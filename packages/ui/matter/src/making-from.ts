// What an act may be set beside its rules from: the two sides of a contradiction, of which the member says which states
// the rule; and a comparison prepared already, by a machine or a member. Neither says an outcome, nor how two things sit.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  fold,
  form,
  layout,
  list,
  madeBy,
  origin,
  type Phrase,
  press,
  row,
  said,
  section,
  setAside,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { LISTED } from "./choosing-seen.ts";
import { dateShown } from "./dates.ts";
import { emptyRow, type Making, namedByComparisons, piecesLaid, WHOLE } from "./making-seen.ts";
import type { MatterView } from "./matter-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, asText, byWhom, choosingAtOnce, joined, line, small, space, valueIn, wentFrom } from "./parts.ts";
import { groundOf, grounds } from "./removing.ts";
import { entityNamed, eventNamed, normNamed, pieceShown, type Things, thingsOf, whenIt } from "./things.ts";

// ---- a contradiction ----

type Side = Answer<"comparisonFrom">["requires"];
/** One side in the record's own words, with its document, its date and how settled its source says it is. */
// canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
function sideShown(title: Phrase, { words, wordsAbsent, readInPart, document, date, standing }: Side): View {
  return layout(
    "box",
    strong(said(title)),
    words !== null
      ? layout("passage", written(words))
      : undetermined(said(wordsAbsent === null ? "screen.contradiction.no-words" : codeWord("content", wordsAbsent))),
    readInPart ? small(said("screen.document.more-stands-here")) : null,
    small(
      line(
        document === null
          ? null
          : thing({
              kind: "document",
              id: String(document.id),
              name: document.title === null ? said("screen.document.a-document") : called(document.title),
              card: [said("screen.intake.document-card")],
            }),
        together(
          said("screen.contradiction.dated"),
          space,
          date !== null && "value" in date
            ? dateShown(asText(date.value.value))
            : undetermined(said("screen.matter.side-undated")),
        ),
        standing === null || !("value" in standing) ? null : said(codeWord("calc.standing", standing.value)),
      ),
    ),
  );
}
/** The two sides, as the record has them, and the member's choice of which states the rule. A question that came of no
 *  contradiction has none, and nothing is said. */
// canon:537qee — Obligation against act is routed to the determination
export function fromSides(view: MatterView, making: Making): View | null {
  const reading = view.readings.sides;
  if (reading === undefined || (reading.is === "refused" && reading.refusal.code === "not_a_contradiction"))
    return null;
  const { side } = making;
  return section(
    "screen.matter.from-contradiction",
    layout(
      "stack",
      layout("note", said("screen.matter.from-contradiction-says")),
      state(asked(reading), ({ requires, did }) =>
        layout(
          "stack",
          sideShown(side === null ? "screen.contradiction.first" : "screen.matter.asks", requires),
          sideShown(side === null ? "screen.contradiction.second" : "screen.matter.did", did),
          choosingAtOnce({
            name: "side",
            label: "screen.matter.which-side",
            help: "screen.matter.which-side-help",
            all: (["a", "b"] as const).map((one) => ({
              value: one,
              words:
                side === null
                  ? said(one === "a" ? "screen.contradiction.first" : "screen.contradiction.second")
                  : said(one === side ? "screen.matter.side-asks" : "screen.matter.side-other"),
            })),
            stands: side,
            choose: (value) =>
              view.remember({ making: { ...making, side: value === "a" || value === "b" ? value : null } }),
          }),
        ),
      ),
    ),
  );
}

// ---- what was set side by side already ----

type Waiting = Answer<"openComparisons">[number];
/** Each rule's rows, as whoever prepared them has them: what is asked and what was done; and the passages found for its
 *  questions, which count for nothing until a member lays them. */
const compared = (
  view: MatterView,
  things: Things,
  { proposal: { norms, unanswered, removed: went } }: Waiting,
): View =>
  layout(
    "stack",
    wentFrom(view, went),
    ...norms.flatMap(({ norm, portion, rows, found, removed }) => [
      strong(
        joined([
          normNamed(things, norm),
          portion === null ? null : said({ key: "screen.standard.provision", values: { path: portion } }),
        ]),
      ),
      wentFrom(view, removed),
      ...rows.map(({ requires, did }) =>
        layout(
          "box",
          strong(said("screen.matter.asks")),
          pieceShown(things, requires),
          strong(said("screen.matter.did")),
          did === null
            ? small(said("screen.matter.did-unshown"))
            : "piece" in did
              ? pieceShown(things, did.piece)
              : thing({
                  kind: "calculation",
                  id: did.calculation,
                  name: said("screen.matter.a-calculation"),
                  card: [said("screen.matter.a-calculation")],
                }),
        ),
      ),
      found.length === 0
        ? null
        : together(
            strong(said("screen.matter.found-passages")),
            layout("stack", ...found.flatMap(piecesLaid).map((piece) => pieceShown(things, piece))),
          ),
    ]),
    unanswered.length === 0
      ? null
      : together(strong(said("screen.matter.unanswered")), list(unanswered.map((one) => written(one)))),
  );

/** What one compares: the act and whose it was. */
const comparedAct = (things: Things, { proposal: { event, office } }: Waiting): View =>
  strong(line(eventNamed(things, event, office), entityNamed(things, office)));
/** What one says, folded, and whether the form below was begun from it. */
const comparedWhole = (view: MatterView, making: Making, things: Things, one: Waiting): View =>
  together(
    fold(`compared-${one.id}`, "screen.matter.see-compared", compared(view, things, one)),
    making.comparison === String(one.id) ? small(said("screen.matter.begun-from-this")) : null,
    one.proposal.withheld ? small(said("screen.projects.some-withheld")) : null,
  );
/** Beginning from one takes over the act, the rules and the passages, and lays none of them. */
const beginning = (view: MatterView, making: Making, things: Things, one: Waiting): View =>
  press({
    key: `from-${one.id}`,
    label: "screen.matter.begin-from",
    means: "screen.matter.begin-from-means",
    does: () => view.remember({ making: begunFrom(making, one, things) }),
  });

/** Those of this project that members set aside, apart, each still to be begun from. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function comparisonsAside(view: MatterView, making: Making, takesPart: boolean): View | null {
  const reading = view.readings.comparisonsAside;
  if (reading === undefined) return null;
  return state(asked(reading), (all) => {
    const things = thingsOf(all, namedByComparisons);
    return setAside(
      "comparisons",
      all.given.map((one) => {
        const { id, by, machine, at, aside, taken } = one;
        return {
          key: String(id),
          ...(machine && { mark: origin({ by: "machine" }) }),
          words: comparedAct(things, one),
          by: aside === undefined ? null : { who: called(String(aside.by)), at: aside.at },
          reason: aside?.reason ?? null,
          says: together(
            machine ? null : small(said("screen.question.suggested-by"), space, byWhom(String(by), at)),
            comparedWhole(view, making, things, one),
          ),
          ...(taken !== undefined && { taken: { by: called(String(taken.by)), at: taken.at } }),
          ...(takesPart && { act: layout("acts", beginning(view, making, things, one)) }),
        };
      }),
      { rest: all.given.length >= LISTED ? small(said("screen.shell.aside-more")) : null },
    );
  });
}

const GONE = "comparisons-gone";
/** Removing for good every comparison of the project that names something since gone. Nobody can be shown one, so that is
 *  said, and never whether there is any. */
// canon:2fvj3r — Expunging
function removingGone(view: MatterView, project: string): View | null {
  if (!view.offers(OPS.expungeFromDeterminations)) return null;
  const { ground } = view.memory;
  return fold(
    GONE,
    "screen.project.remove-gone",
    form(
      layout("note", said("screen.matter.remove-gone-says")),
      grounds(ground, GONE, (to) => view.remember({ ground: to })),
      small(said("screen.intake.reason-stays")),
      layout(
        "acts",
        act(OPS.expungeFromDeterminations, {
          key: GONE,
          reason: "asked",
          args: (given) => {
            const why = groundOf(ground, GONE, given);
            return "missing" in why ? why : { what: [{ comparisonsOfGone: project }], ...why, reason: given.reason };
          },
          then: () => view.remember({ ground: null }),
        }),
      ),
    ),
  );
}

/** Those that wait for this project, each to be begun from or set aside; those set aside; and removing what nobody can be
 *  shown any more. */
// canon:dwfzth — An AI's comparison of an act against a norm settles nothing: that the norm was broken or followed is only a proposal
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function waitingComparisons(view: MatterView, making: Making, project: string, takesPart: boolean): View | null {
  const reading = view.readings.comparisons;
  if (reading === undefined) return null;
  const foot = together(comparisonsAside(view, making, takesPart), takesPart ? removingGone(view, project) : null);
  const open = asked(reading);
  const apart = asked(view.readings.comparisonsAside);
  const isUnread = [open, apart].some(({ is }) => is === "refused" || is === "unreached");
  // What stands apart, and what couldn't be read, is told under the heading too, or nothing says what it is of.
  const isHeaded = isUnread || (valueIn(apart)?.given.length ?? 0) > 0;
  // Those set aside aren't lost with the open ones where those can't be read.
  if (open.is !== "read") {
    const rest = layout(
      "stack",
      state(open, () => null),
      foot,
    );
    return isHeaded ? section("screen.matter.compared-already", rest) : rest;
  }
  const things = thingsOf(open.value, namedByComparisons);
  const { given } = open.value;
  if (given.length === 0 && !isHeaded) return layout("stack", foot);
  return section(
    "screen.matter.compared-already",
    layout(
      "stack",
      layout("note", said("screen.matter.compared-already-says")),
      ...given.map((one) => {
        const id = String(one.id);
        const shown = layout(
          "stack",
          layout(
            "sheet",
            row({
              key: id,
              words: comparedAct(things, one),
              beneath: one.machine ? null : byWhom(String(one.by), one.at),
            }),
          ),
          comparedWhole(view, making, things, one),
          !takesPart
            ? null
            : layout(
                "acts",
                beginning(view, making, things, one),
                act(OPS.setComparisonAside, {
                  key: id,
                  reason: "asked",
                  args: ({ reason }) => ({ proposal: id, reason: reason.trim() || null }),
                  then: () => {
                    if (making.comparison === id) view.remember({ making: { ...making, comparison: null } });
                  },
                }),
              ),
        );
        return one.machine ? madeBy({ by: "machine" }, shown) : shown;
      }),
      given.length >= LISTED ? small(said("screen.shell.aside-more")) : null,
      foot,
    ),
  );
}
function begunFrom(making: Making, { id, proposal }: Waiting, things: Things): Making {
  const event = things.read("event", proposal.event);
  const picked = (piece: { readonly document: string; readonly address: string }) => ({
    ...piece,
    shown: pieceShown(things, piece),
  });
  return {
    ...making,
    comparison: String(id),
    looking: null,
    office: { id: proposal.office, shown: entityNamed(things, proposal.office) },
    event: {
      id: proposal.event,
      shown: line(
        eventNamed(things, proposal.event, proposal.office),
        event.is === "read" ? whenIt(event.value) : null,
      ),
    },
    next: making.next + 1,
    rules: proposal.norms.map(({ norm, portion, rows, found }, at) => {
      const key = `c${making.next}-${at}`;
      const read = things.read("norm", norm);
      const held = read.is === "read" ? read.value.norm.held : null;
      return {
        key,
        norm,
        shown: normNamed(things, norm),
        texts: held?.state === "text" ? [...new Set(held.text.map(({ document }) => String(document)))] : [],
        portion: portion ?? WHOLE,
        found: found.map((one) => ({
          question: one.question,
          shown: layout("stack", ...piecesLaid(one).map((piece) => pieceShown(things, piece))),
        })),
        rows: rows.map(({ requires, did }, nth) => ({
          ...emptyRow(`${key}-${nth}`),
          requires: picked(requires),
          how: did === null ? ("none" as const) : "piece" in did ? ("piece" as const) : ("calculation" as const),
          did: did !== null && "piece" in did ? picked(did.piece) : null,
          calculation: did !== null && "calculation" in did ? did.calculation : null,
        })),
      };
    }),
  };
}
