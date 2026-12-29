// What an act may be set beside its rules from: the two sides of a contradiction, of which the member says which states
// the rule; and a comparison prepared already, by a machine or a member. Neither says an outcome, nor how two things sit.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  fold,
  layout,
  list,
  madeBy,
  type Phrase,
  press,
  row,
  said,
  section,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { dateShown } from "./dates.ts";
import { emptyRow, type Making, namedByComparisons, piecesLaid, WHOLE } from "./making-seen.ts";
import type { MatterView } from "./matter-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, asText, byWhom, choosingAtOnce, joined, line, small, space, wentFrom } from "./parts.ts";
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

/** Those that wait for this project, each to be begun from or set aside. Beginning from one takes over the act, the rules
 *  and the passages, and lays none of them. */
// canon:dwfzth — An AI's comparison of an act against a norm settles nothing: that the norm was broken or followed is only a proposal
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function waitingComparisons(view: MatterView, making: Making, project: string, takesPart: boolean): View | null {
  const reading = view.readings.comparisons;
  if (reading === undefined) return null;
  return state(asked(reading), (all) => {
    const things = thingsOf(all, namedByComparisons);
    const mine = all.given.filter(({ proposal }) => proposal.project === project);
    if (mine.length === 0) return null;
    return section(
      "screen.matter.compared-already",
      layout(
        "stack",
        layout("note", said("screen.matter.compared-already-says")),
        ...mine.map((one) => {
          const id = String(one.id);
          const { proposal } = one;
          const shown = layout(
            "stack",
            layout(
              "sheet",
              row({
                key: id,
                words: strong(
                  line(eventNamed(things, proposal.event, proposal.office), entityNamed(things, proposal.office)),
                ),
                beneath: one.machine ? null : byWhom(String(one.by), one.at),
              }),
            ),
            fold(`compared-${id}`, "screen.matter.see-compared", compared(view, things, one)),
            making.comparison === id ? small(said("screen.matter.begun-from-this")) : null,
            proposal.withheld ? small(said("screen.projects.some-withheld")) : null,
            !takesPart
              ? null
              : layout(
                  "acts",
                  press({
                    key: `from-${id}`,
                    label: "screen.matter.begin-from",
                    means: "screen.matter.begin-from-means",
                    does: () => view.remember({ making: begunFrom(making, one, things) }),
                  }),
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
      ),
    );
  });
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
