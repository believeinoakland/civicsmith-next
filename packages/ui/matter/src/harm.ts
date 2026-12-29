// What came of an act, rule by rule: each part of the harm as what it is, worked out from the record, assessed by a member
// or undetermined; whether it came of the act; whether it was put right, by whose word and on what; the totals, of what may
// be added up alone; and what cured it.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  changed,
  day,
  expunged,
  facts,
  fold,
  gap,
  grade,
  layout,
  list,
  press,
  type Reading,
  row,
  said,
  section,
  strong,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { cureForm, cureShown, curesOf, earlierRighted } from "./cures.ts";
import { figureText } from "./figures.ts";
import { harmForm } from "./harm-making.ts";
import { openForm } from "./laying-seen.ts";
import { type Harm, harmOn, isNamedLater, type Judged, type Known, type MatterView, showsOf } from "./matter-seen.ts";
import { byWhom, line, lineApart, small, space, untold, wentFrom, wordsOf } from "./parts.ts";
import { rightedForm } from "./righting.ts";
import { valueShown } from "./rule.ts";
import { isWithheld, partsNotFollowed, type Rule, ruleKey } from "./rule-seen.ts";
import { ruleOf, speaksOf } from "./standing.ts";
import { harmPlace, NOTHING_WAS, partPlace } from "./telling-seen.ts";
import { entityNamed, pieceShown, plain, questionNamed, shownBy, type Things } from "./things.ts";

export type Part = Harm["parts"][number];

// ---- one part ----

/** What an amount is counted in. */
const unitOf = (measure: Part["measure"]): View => {
  switch (measure.in) {
    case "money":
      return called(measure.currency);
    case "time":
      return said(codeWord("breach-effects", measure.unit));
    case "people":
      return said(codeWord("breach-effects", "people"));
    default:
      return wordsOf(measure.each);
  }
};
const between = (least: string, most: string, measure: Part["measure"]): View =>
  together(
    called(figureText(least === most ? { value: least } : { low: least, high: most })),
    called(" "),
    unitOf(measure),
  );
/** How much, and where that isn't known, why; never as nothing. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
const amountOf = ({ extent, measure }: Part): View =>
  extent.state === "assessed"
    ? between(extent.least, extent.most, measure)
    : extent.state === "undetermined"
      ? undetermined(wordsOf(extent.why))
      : extent.from === null
        ? gap("withheld")
        : extent.value === null
          ? undetermined(said("screen.money.unread"))
          : valueShown(extent.value);

type Computed = Extract<Part["extent"], { readonly state: "computed" }>;
/** Where a figure of the record comes from, with its grade and what is to be known of it. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
function figureShown(view: MatterView, { from, grade: earned, removed }: Computed): View {
  if (from === null) return gap("withheld");
  const isCalculation = "calculation" in from;
  const words = said(isCalculation ? "screen.matter.a-calculation" : "screen.matter.a-money-fact");
  const graded =
    earned === null
      ? null
      : earned.letter === null
        ? undetermined(said("screen.subject.grade-untold"))
        : grade({
            scale: earned.scale,
            letter: earned.letter,
            ...("author" in earned && { because: called(earned.author) }),
          });
  return layout(
    "stack",
    lineApart(
      thing({
        kind: isCalculation ? "calculation" : "money",
        id: String(isCalculation ? from.calculation : from.fact),
        name: words,
        card: [words],
      }),
      graded,
    ),
    isCalculation
      ? small(
          from.stale === true
            ? changed(codeWord("breach-effects", "stale"))
            : from.stale === null
              ? undetermined(said("screen.matter.stale-untold"))
              : null,
          from.chosen === null ? null : said("screen.matter.figures-chosen"),
        )
      : small(
          from.why === null ? null : undetermined(said(codeWord("money", from.why))),
          from.otherStates === "none_said" ? null : said(`screen.matter.other-states-${from.otherStates}`),
        ),
    wentFrom(view, removed),
  );
}

/** Whom or what it reached: a person as the record holds them. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
// canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
const affectedShown = (things: Things, affected: Part["affected"]): View => {
  if ("says" in affected)
    return line(wordsOf(affected.says), affected.entity === null ? null : entityNamed(things, String(affected.entity)));
  return affected.entity !== null
    ? entityNamed(things, String(affected.entity))
    : "gone" in affected && affected.gone === "expunged"
      ? expunged
      : gap("withheld");
};
const periodOf = ({ from, to }: Part["period"]): View =>
  from === null && to === null
    ? undetermined(said("screen.matter.period-untold"))
    : from !== null && from === to
      ? day(from)
      : together(
          from === null ? undetermined(said("screen.matter.period-start-untold")) : day(from),
          called(" – "),
          to === null ? undetermined(said("screen.matter.period-end-untold")) : day(to),
        );
/** Whether it came of the act, which is a finding of its own. */
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
// canon:28jaft — A consequence part that measures zero has no cause to establish: it reads not applicable, never unproven
const followsShown = (things: Things, follows: Part["follows"]): View =>
  follows.is === "withheld"
    ? gap("withheld")
    : layout(
        "stack",
        said(codeWord("breach-effects", follows.is)),
        "question" in follows && follows.question !== null
          ? small(
              line(
                questionNamed(things, String(follows.question)),
                "answered" in follows ? said(codeWord("breach-effects", follows.answered)) : null,
              ),
            )
          : null,
      );

/** What members said of whether it was put right, the latest first, each with what shows it. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
const rightedShown = (things: Things, { addressed, follows }: Part): View =>
  addressed.length === 0
    ? said(follows.is === "not_applicable" ? "screen.matter.nothing-to-right" : "screen.matter.right-untold")
    : layout(
        "stack",
        ...addressed.map(({ addressed: is, how, why, by, at, shownBy: shows }) =>
          layout(
            "stack",
            lineApart(
              strong(said(is ? "screen.matter.put-right" : "screen.matter.not-put-right")),
              how === null ? null : said(codeWord("breach-effects", how)),
              byWhom(String(by), at),
            ),
            wordsOf(why),
            ...shownBy(things, showsOf(shows)),
          ),
        ),
      );

/** One part, whole, with what may be done about it (`beside`). */
function partShown(view: MatterView, things: Things, part: Part, beside: View | null): View {
  const { extent, measure, affected, period, follows, stirred, withheld, by, at, replaces } = part;
  const id = String(part.consequence);
  return layout(
    "box",
    layout(
      "sheet",
      row({
        key: id,
        mark: measure.in === "money" ? withIcon("money") : null,
        words: strong(amountOf(part)),
        end: extent.state === "undetermined" ? null : said(codeWord("breach-effects", extent.state)),
        beneath: line(affectedShown(things, affected), periodOf(period)),
      }),
    ),
    facts([
      ["screen.matter.whom-it-reached", said(codeWord("breach-effects", affected.is))],
      ...(extent.state === "computed" ? [["screen.matter.worked-out-from", figureShown(view, extent)] as const] : []),
      ...(extent.state === "assessed" ? [["screen.matter.assessed-how", wordsOf(extent.how)] as const] : []),
      ["screen.matter.came-of-act", followsShown(things, follows)],
      ["screen.matter.righted", rightedShown(things, part)],
    ]),
    ...(extent.state !== "assessed"
      ? []
      : extent.restsOn.length === 0
        ? [small(said("screen.matter.assessed-on-nothing"))]
        : [strong(said("screen.matter.assessed-on")), ...shownBy(things, showsOf(extent.restsOn))]),
    affected.is === "person" && affected.namedIn !== null
      ? together(strong(said("screen.matter.named-in")), pieceShown(things, plain(affected.namedIn)))
      : null,
    stirred.length === 0 ? null : list(stirred.map((code) => changed(codeWord("breach-effects", code)))),
    small(
      together(said("screen.matter.recorded-by"), space, byWhom(String(by), at)),
      replaces === null ? null : together(said("screen.matter.revised-because"), space, wordsOf(replaces.why)),
      withheld ? said("screen.projects.some-withheld") : null,
    ),
    beside,
  );
}

// ---- what may be done ----

/** Whether what came of a rule is kept under this determination: always, but for a rule that a later one in its place
 *  names, where it is kept there. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
const keptHere = (view: MatterView, { standing }: Judged, one: Rule, isRead: boolean): Reading<boolean> =>
  standing.is !== "superseded" || isRead
    ? { is: "read", value: true }
    : ((named) => (named.is === "read" ? { is: "read", value: !named.value } : named))(isNamedLater(view, one));
/** Whether more may be recorded of what came of it: only while the rule reads that it wasn't followed. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
export const mayAdd = ({ standing }: Pick<Judged, "standing">, one: Rule): boolean =>
  standing.is !== "undetermined" && one.reads === "not_followed" && !isWithheld(one);
/** Whether a part may be said to have come to nothing: where the rule is shown to have been followed, or to have asked
 *  nothing, on every part on which it had read that it wasn't. */
const mayBeNothing = ({ standing }: Pick<Judged, "standing">, one: Rule, { breachReads }: Part): boolean =>
  standing.is !== "undetermined" &&
  (breachReads === "followed" || breachReads === "asked_nothing") &&
  partsNotFollowed(one).length === 0;
const isNothing = ({ extent }: Part): boolean => extent.state === "assessed" && Number(extent.most) === 0;

/** What a member may do about one part, and the form for it where that is open. */
function besidePart(view: MatterView, known: Known, things: Things, one: Rule, part: Part): View {
  const { judged } = known;
  const { open } = view.memory;
  const place = partPlace(part);
  if (open?.place === place && open.does === "harm") return harmForm(view, open);
  if (open?.place === place && open.does === "righted") return rightedForm(view, open);
  const id = String(part.consequence);
  const at = {
    place,
    determination: String(part.determination),
    project: String(judged.project),
    rule: { norm: String(one.norm), portion: one.portion === null ? null : String(one.portion) },
  };
  const revise = (toNothing: boolean) => () => openForm(view, { ...at, ...asItWas(things, part, toNothing) });
  return layout(
    "acts",
    mayAdd(judged, one)
      ? press({
          key: `revise ${id}`,
          label: "screen.matter.revise-part",
          means: "screen.matter.opens-form-means",
          does: revise(false),
        })
      : mayBeNothing(judged, one, part) && !isNothing(part)
        ? press({
            key: `nothing ${id}`,
            label: "screen.matter.came-to-nothing",
            means: "screen.matter.opens-form-means",
            does: revise(true),
          })
        : null,
    press({
      key: `righted ${id}`,
      label: "screen.matter.say-righted",
      means: "screen.matter.opens-form-means",
      does: () =>
        openForm(view, {
          ...at,
          does: "righted",
          of: { consequence: id },
          isPutRight: null,
          how: null,
          shownBy: [],
        }),
    }),
  );
}
/** The facts of a part that the form for one in its place begins with; none of its reasons, nor how anybody came to an
 *  amount. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function asItWas(things: Things, part: Part, toNothing: boolean) {
  const { affected, measure, extent, follows, period } = part;
  const isAssessed = extent.state === "assessed" && !toNothing;
  return {
    does: "harm" as const,
    revises: String(part.consequence),
    isNothing: toNothing,
    affected: affected.is,
    entity:
      affected.entity === null
        ? null
        : { id: String(affected.entity), shown: entityNamed(things, String(affected.entity)) },
    namedIn:
      affected.is === "person" && affected.namedIn !== null
        ? { ...plain(affected.namedIn), shown: pieceShown(things, plain(affected.namedIn)) }
        : null,
    measure: measure.in,
    unit: measure.in === "time" ? measure.unit : null,
    how: toNothing ? ("assessed" as const) : extent.state,
    figure:
      extent.state !== "computed" || extent.from === null || toNothing
        ? null
        : {
            state: "computed" as const,
            from:
              "fact" in extent.from
                ? { fact: String(extent.from.fact) }
                : { calculation: String(extent.from.calculation) },
          },
    shownBy: !isAssessed
      ? []
      : extent.restsOn.flatMap((one) =>
          "piece" in one ? [{ ...plain(one.piece), shown: pieceShown(things, plain(one.piece)) }] : [],
        ),
    shownByQuestions: !isAssessed
      ? []
      : extent.restsOn.flatMap((one) => ("question" in one ? [String(one.question)] : [])),
    cameBy: !toNothing && "question" in follows && follows.question !== null ? String(follows.question) : null,
    was: {
      says: "says" in affected ? (affected.says.words ?? "") : "",
      currency: measure.in === "money" ? measure.currency : NOTHING_WAS.currency,
      each: "each" in measure ? (measure.each.words ?? "") : "",
      least: isAssessed ? extent.least : "",
      most: isAssessed ? extent.most : "",
      from: period.from ?? "",
      to: period.to ?? "",
    },
  };
}
const recording = (view: MatterView, { judged }: Known, one: Rule): View =>
  press({
    key: harmPlace(one),
    label: "screen.matter.tell-harm",
    means: "screen.matter.opens-form-means",
    does: () =>
      openForm(view, {
        does: "harm",
        place: harmPlace(one),
        determination: String(judged.determination),
        project: String(judged.project),
        rule: { norm: String(one.norm), portion: one.portion === null ? null : String(one.portion) },
        revises: null,
        isNothing: false,
        affected: null,
        entity: null,
        namedIn: null,
        measure: null,
        unit: null,
        how: null,
        figure: null,
        shownBy: [],
        shownByQuestions: [],
        cameBy: null,
        was: NOTHING_WAS,
      }),
  });

// ---- all of it ----

const nowOf = (parts: readonly Part[]): readonly Part[] => parts.filter(({ replacedBy }) => replacedBy === null);
const isOf = (part: Part, one: Rule): boolean =>
  part.norm !== null && ruleKey({ norm: part.norm, portion: part.portion }) === ruleKey(one);

/** What came of one rule: how it reads now, where that is no longer that it wasn't followed; the harm; and what cured it. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
function cameOf(
  view: MatterView,
  known: Known,
  one: Rule,
  harm: Harm,
  things: Things,
  takesPart: boolean,
): View | null {
  const { judged } = known;
  if (isWithheld(one)) return null;
  const all = harm.parts.filter((part) => isOf(part, one));
  const cures = curesOf(judged, one);
  const may = mayAdd(judged, one);
  if (all.length + cures.length === 0 && !may) return null;
  const kept = keptHere(view, judged, one, all.length + cures.length > 0);
  const isHere = kept.is === "read" && kept.value;
  const [now, earlier] = [nowOf(all), all.filter(({ replacedBy }) => replacedBy !== null)];
  const { open } = view.memory;
  const isRecording = open?.does === "harm" && open.place === harmPlace(one);
  return layout(
    "stack",
    strong(ruleOf(known.things, one)),
    may
      ? null
      : layout(
          "note",
          said(judged.standing.is === "undetermined" ? "screen.matter.harm-unsettled" : "screen.matter.harm-no-more"),
        ),
    now[0]?.part == null ? null : small(speaksOf(now[0].part)),
    may && isHere && now.length === 0 ? small(said(codeWord("breach-effects", "none_recorded"))) : null,
    ...now.map((part) => partShown(view, things, part, takesPart ? besidePart(view, known, things, one, part) : null)),
    earlier.length === 0
      ? null
      : fold(
          `earlier ${ruleKey(one)}`,
          "screen.matter.earlier-parts",
          layout("stack", ...earlier.map((part) => partShown(view, things, part, null))),
        ),
    !may || !takesPart
      ? null
      : !isHere
        ? small(kept.is === "read" ? said("screen.matter.harm-elsewhere") : untold(kept))
        : isRecording
          ? harmForm(view, open)
          : layout("acts", recording(view, known, one)),
    ...cures.map((cure) => cureShown(known, cure, takesPart)),
    takesPart && isHere ? cureForm(view, known, one, may) : null,
  );
}

/** The totals: of what members assessed alone, of one measure and one period, and only as they are given; and how many
 *  parts no total counts. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
const totalsShown = ({ totals, undetermined: open, unproven }: Harm): View | null =>
  totals.length + open + unproven === 0
    ? null
    : layout(
        "stack",
        ...(totals.length === 0
          ? []
          : [
              strong(said("screen.matter.totals")),
              list(
                totals.map(({ measure, period, least, most, parts }) =>
                  line(
                    between(least, most, measure),
                    periodOf(period),
                    said({ key: "screen.matter.total-of", values: { count: parts.length } }),
                  ),
                ),
              ),
              small(said("screen.matter.totals-say")),
            ]),
        small(
          open === 0 ? null : said({ key: "screen.matter.parts-undetermined", values: { count: open } }),
          unproven === 0 ? null : said({ key: "screen.matter.parts-unproven", values: { count: unproven } }),
        ),
      );

/** What came of the act. That a part or a cure is there tells how its rule read, so of one whose answers are withheld
 *  nothing stands here, nor that anything does: the page has said that something is withheld. */
// canon:cyhzyr — Matter
// canon:m3nb22 — A count is a disclosure
export function whatCameOfIt(view: MatterView, known: Known, takesPart: boolean): View | null {
  const { judged } = known;
  const reading = harmOn(view);
  const mayBe = judged.norms.some((one) => !isWithheld(one) && one.reads === "not_followed");
  if (reading.is !== "read") return mayBe ? section("screen.matter.effect", small(untold(reading))) : null;
  const { harm, things } = reading.value;
  const all = judged.norms
    .map((one) => cameOf(view, known, one, harm, things, takesPart))
    .filter((one) => one !== null);
  const earlier = earlierRighted(judged);
  return all.length === 0 && earlier === null
    ? null
    : section("screen.matter.effect", layout("stack", ...all, totalsShown(harm), earlier));
}
