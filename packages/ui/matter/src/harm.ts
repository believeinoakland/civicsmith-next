// What a breach did: each part as what it is, worked out from the record, assessed by a member or undetermined; whether it
// came of the act; whether it was put right, by whose word and on what; and the totals, only of what may be added up.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  changed,
  day,
  expunged,
  facts,
  gap,
  grade,
  layout,
  list,
  type Phrase,
  press,
  row,
  said,
  section,
  strong,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { harmForm } from "./harm-making.ts";
import { addressedForm } from "./harm-righting.ts";
import { figureText } from "./figures.ts";
import { behindIt, ruleOf, valueShown } from "./judged.ts";
import { brokenIn, type Harm, harmOn, type Known, type MatterView, showsOf } from "./matter-seen.ts";
import { asText, byWhom, joined, line, sentences, small, space, untold, valueIn, wordsOf } from "./parts.ts";
import { carrying } from "./success.ts";
import { beginning, ruleKey, type Telling } from "./telling-seen.ts";
import { entityNamed, factNamed, pieceShown, questionNamed, shownBy, type Things } from "./things.ts";

export type Part = Harm["parts"][number];
type Figure = Extract<Part["extent"], { readonly state: "computed" }>;

/** The rules broken whose harm and cures are kept under this determination, so that a member can still add to them here:
 *  those it finds broken while it stands; and of one that a later one replaced, those that the later one no longer finds
 *  broken. None is known of a later one that can't be read. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm is shown complied with again and the consequences read addressed, or there was no breach
export function breachesHere({ judged, things }: Known): Known["judged"]["norms"] {
  const { standing } = judged;
  if (standing.is === "live") return brokenIn(judged);
  if (standing.is !== "superseded") return [];
  const later = valueIn(things.read("determination", String(standing.by)))?.given.determination;
  if (later?.standing.is !== "live") return [];
  const still = brokenIn(later).map(ruleKey);
  return brokenIn(judged).filter((one) => !still.includes(ruleKey(one)));
}

// ---- how much ----

/** What an amount is counted in. */
const unitOf = (measure: Part["measure"]): View => {
  switch (measure.in) {
    case "money":
      return called(measure.currency);
    case "time":
      return said(codeWord("determinations", measure.unit));
    case "people":
      return said(codeWord("determinations", "people"));
    default:
      return wordsOf(measure.each);
  }
};
const between = (least: string, most: string, measure: Part["measure"]): View =>
  together(
    called(figureText(least === most ? { value: least } : { low: least, high: most })),
    space,
    unitOf(measure),
  );
/** How much, and where that is not known, why; never as nothing. */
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

/** Where a figure of the record comes from: the calculation or the fact, with its grade and how settled it is. */
export function figureShown(things: Things, { from, grade: earned }: Omit<Figure, "state">): View {
  if (from === null) return gap("withheld");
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
  return "calculation" in from
    ? layout(
        "stack",
        line(
          thing({
            kind: "calculation",
            id: String(from.calculation),
            name: said("screen.matter.a-calculation"),
            card: [said("screen.matter.a-calculation")],
          }),
          graded,
        ),
        behindIt(from),
      )
    : layout(
        "stack",
        line(factNamed(things, String(from.fact)), graded),
        small(
          from.why === null ? null : undetermined(said(codeWord("money", from.why))),
          said(codeWord("determinations.figure-read.other-states", from.otherStates)),
        ),
      );
}

// ---- whom, when, and whether by the act ----

/** Whom or what it reached: a person as the record holds them, with the document that names them. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
// canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
const affectedShown = (things: Things, affected: Part["affected"]): View =>
  affected.is === "person"
    ? affected.entity === null
      ? affected.gone === "expunged"
        ? expunged
        : gap("withheld")
      : entityNamed(things, String(affected.entity))
    : affected.is === "body"
      ? affected.entity === null
        ? gap("withheld")
        : entityNamed(things, String(affected.entity))
      : line(wordsOf(affected.says), affected.entity === null ? null : entityNamed(things, String(affected.entity)));
const periodOf = ({ from, to }: Part["period"]): View =>
  from === null && to === null
    ? undetermined(said("screen.matter.period-untold"))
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
    : together(
        said(codeWord("determinations", follows.is)),
        "question" in follows && follows.question !== null
          ? together(space, questionNamed(things, String(follows.question)))
          : null,
        "answered" in follows ? together(called(" · "), said(codeWord("determinations", follows.answered))) : null,
      );

/** What members said of whether it was put right, the latest first, each with what shows it. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
const addressedShown = (things: Things, { addressed, follows }: Part): View =>
  addressed.length === 0
    ? small(said(follows.is === "not_applicable" ? "screen.matter.nothing-to-right" : "screen.matter.right-untold"))
    : layout(
        "stack",
        ...addressed.map(({ addressed: is, how, why, by, at, shownBy: shows }) =>
          layout(
            "stack",
            line(
              strong(said(is ? "screen.matter.put-right" : "screen.matter.not-put-right")),
              how === null ? null : said(codeWord("determinations", how)),
              byWhom(String(by), at),
            ),
            wordsOf(why),
            ...shownBy(things, showsOf(shows)),
          ),
        ),
      );

const ICONS = { money: "money" } as const;
/** One part, whole. One that a later one took the place of says so, and is offered nothing. */
function partShown(view: MatterView, known: Known, things: Things, part: Part, given: Offers): View {
  const { extent, measure, affected, period, follows, norm, portion, stirred, withheld, by, at, replaces } = part;
  const id = String(part.consequence);
  return layout(
    "box",
    layout(
      "sheet",
      row({
        key: id,
        mark: withIcon(measure.in === "money" ? ICONS.money : "subject"),
        words: strong(amountOf(part)),
        end: said(codeWord("determinations", extent.state)),
        beneath: line(affectedShown(things, affected), periodOf(period)),
      }),
    ),
    facts([
      ["screen.matter.rule-broken", norm === null ? gap("withheld") : ruleOf(things, { norm, portion })],
      ["screen.matter.whom-it-reached", said(codeWord("determinations", affected.is))],
      ...(extent.state === "computed" ? [["screen.matter.worked-out-from", figureShown(things, extent)] as const] : []),
      ...(extent.state === "assessed" ? [["screen.matter.assessed-how", wordsOf(extent.how)] as const] : []),
      ["screen.matter.came-of-act", followsShown(things, follows)],
      ["screen.matter.righted", addressedShown(things, part)],
    ]),
    ...(extent.state === "assessed" ? shownBy(things, showsOf(extent.restsOn)) : []),
    affected.is === "person" && affected.namedIn !== null
      ? together(
          strong(said("screen.matter.named-in")),
          pieceShown(things, {
            document: String(affected.namedIn.document),
            address: String(affected.namedIn.address),
          }),
        )
      : null,
    stirred.length === 0 ? null : list(stirred.map((code) => changed(codeWord("determinations", code)))),
    small(
      together(said("screen.matter.recorded-by"), space, byWhom(String(by), at)),
      replaces === null ? null : together(said("screen.matter.revised-because"), space, wordsOf(replaces.why)),
      withheld ? said("screen.projects.some-withheld") : null,
    ),
    part.replacedBy !== null ? small(said("screen.matter.part-replaced")) : given(part),
    formOf(view, known, part),
  );
}
type Offers = (part: Part) => ViewPart;

/** The form that is open on this part, beneath it. */
function formOf(view: MatterView, known: Known, part: Part): View | null {
  const { telling } = view.memory;
  if (telling === null || telling.of !== String(part.consequence)) return null;
  return telling.form === "harm"
    ? harmForm(view, known, telling, breachesHere(known), part)
    : telling.form === "addressed"
      ? addressedForm(view, telling, part)
      : null;
}

/** The totals: of what members assessed alone, of one measure and one period, and only as they are given. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
const totalsShown = ({ totals, undetermined: open, unproven }: Harm): View =>
  together(
    totals.length === 0
      ? null
      : together(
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
        ),
    small(
      open === 0 ? null : said({ key: "screen.matter.parts-undetermined", values: { count: open } }),
      unproven === 0 ? null : said({ key: "screen.matter.parts-unproven", values: { count: unproven } }),
    ),
  );

/** Everything a breach did. That nothing is recorded doesn't say that there was no harm. */
// canon:cyhzyr — Matter
export function harmShown(view: MatterView, known: Known, takesPart: boolean): View | null {
  const reading = harmOn(view);
  const { judged } = known;
  const breaches = breachesHere(known);
  const isBroken = judged.norms.some(({ determined }) => determined === "noncompliant");
  if (reading.is !== "read") return isBroken ? section("screen.matter.harm", small(untold(reading))) : null;
  const { harm, things } = reading.value;
  if (harm.parts.length === 0 && !isBroken) return null;
  const { telling } = view.memory;
  const start = (form: Telling["form"], more: Partial<Telling> = {}): void =>
    view.remember({
      naming: null,
      telling: beginning(form, { project: String(judged.project), office: String(judged.act.office) }, more),
    });
  const way = (key: string, label: Phrase, means: Phrase, does: () => void): View => press({ key, label, means, does });
  const now = harm.parts.filter(({ replacedBy }) => replacedBy === null);
  const earlier = harm.parts.filter(({ replacedBy }) => replacedBy !== null);
  const offers: Offers = (part) => {
    const id = String(part.consequence);
    if (!takesPart || telling?.of === id) return null;
    return together(
      layout(
        "acts",
        part.norm === null || !breaches.some((one) => ruleKey(one) === ruleKey(part))
          ? null
          : way(`revise-${id}`, "screen.matter.revise-part", "screen.matter.revise-part-means", () =>
              start("harm", { of: id, ...asItWas(things, part) }),
            ),
        way(`right-${id}`, "screen.matter.say-righted", "screen.matter.say-righted-means", () =>
          start("addressed", { of: id }),
        ),
      ),
      part.addressed[0]?.addressed === true ? carrying(view, known, { addressed: id }) : null,
    );
  };
  return section(
    "screen.matter.harm",
    layout(
      "stack",
      small(strong(said(codeWord("determinations", harm.addressed)))),
      ...now.map((part) => partShown(view, known, things, part, offers)),
      totalsShown(harm),
      earlier.length === 0
        ? null
        : together(
            strong(said("screen.matter.earlier-parts")),
            ...earlier.map((part) => partShown(view, known, things, part, offers)),
          ),
      !takesPart
        ? null
        : breaches.length === 0
          ? isBroken
            ? small(
                said(
                  judged.standing.is === "undetermined"
                    ? "screen.matter.harm-unsettled"
                    : "screen.matter.harm-elsewhere",
                ),
              )
            : null
          : telling?.form === "harm" && telling.of === null
            ? harmForm(view, known, telling, breaches, null)
            : layout(
                "acts",
                way("harm", "screen.matter.tell-harm", "screen.matter.tell-harm-means", () => start("harm")),
              ),
    ),
  );
}
/** The facts of a part that the form for one in its place begins with; none of its reasons. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
const asItWas = (things: Things, part: Part): Partial<Telling> => {
  const { affected, measure, extent, follows } = part;
  return {
    breach: ruleKey(part),
    affected: affected.is,
    entity:
      affected.entity === null
        ? null
        : { id: String(affected.entity), shown: entityNamed(things, String(affected.entity)) },
    namedIn:
      affected.is === "person" && affected.namedIn !== null
        ? [pickedOf(things, { document: asText(affected.namedIn.document), address: asText(affected.namedIn.address) })]
        : [],
    measure: measure.in,
    how: extent.state,
    figures:
      extent.state === "computed" && extent.from !== null
        ? [
            {
              key: "was",
              from:
                "fact" in extent.from
                  ? { fact: String(extent.from.fact) }
                  : { calculation: String(extent.from.calculation) },
              shown:
                "fact" in extent.from
                  ? factNamed(things, String(extent.from.fact))
                  : joined([said("screen.matter.a-calculation"), extent.value === null ? null : valueShown(extent.value)]),
            },
          ]
        : [],
    shownBy:
      extent.state !== "assessed"
        ? []
        : extent.restsOn.flatMap((one) =>
            "piece" in one
              ? [pickedOf(things, { document: String(one.piece.document), address: String(one.piece.address) })]
              : [],
          ),
    question: "question" in follows && follows.question !== null ? String(follows.question) : null,
  };
};
const pickedOf = (things: Things, piece: { readonly document: string; readonly address: string }) => ({
  ...piece,
  shown: sentences(pieceShown(things, piece)),
});
