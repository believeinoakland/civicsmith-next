// What the reading shown is worth: a grade for each axis side by side, one phrase against the project's bar, what holds
// each grade where it is and how it is raised, and what a member tries out.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  field,
  fold,
  gap,
  grade,
  layout,
  type Phrase,
  paragraph,
  press,
  quiet,
  said,
  state,
  strength,
  strong,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { regrouping } from "./grouping.ts";
import { asked, byWhom, joined, line, sentences, space, untold, valueIn, wentFrom } from "./parts.ts";
import { type Question, type QuestionView, type Shown, type Stance, type Strength, shownOf, stanceIn } from "./seen.ts";
import { type Leg, saidOf } from "./targets.ts";

export type Axis = keyof Strength["axes"];
export type LegReading = Strength["axes"][Axis]["legs"][number];
/** The axes, in the order they are always read. */
export const AXES: readonly Axis[] = ["capture", "connection", "testimony"];
/** How an axis reads: graded with its letter, or one of the two that have none. */
type AxisRead = Pick<Strength["axes"][Axis], "state" | "letter">;
type ProjectReading = Stance["reading"];

const legOf = ({ basis }: Pick<Shown, "basis">, key: string): Leg | null =>
  basis.legs.find(({ leg }) => leg === key) ?? null;
/** One thing cited, by its short name. */
export const legNamed = (shown: Pick<Shown, "basis" | "known">, key: string, question: string): View => {
  const leg = legOf(shown, key);
  return leg === null ? said("screen.question.something-withheld") : saidOf(leg, shown.known, question).name;
};
export const readingOn = (strength: Strength | null, axis: Axis, key: string): LegReading | null =>
  strength?.axes[axis].legs.find(({ leg }) => leg === key) ?? null;

/** Whether this reading's letters may be shown: not before a member has said how what supports it belongs together. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export const structureStated = (
  { structure }: Pick<Strength, "structure">,
  { legs }: { readonly legs: readonly Pick<Leg, "role">[] },
): boolean => structure === "stated" || !legs.some(({ role }) => role === "supports");

/** Why an axis can't be told, from the legs that leave it so. */
// canon:8ghvb1 — Undetermined is a first-class answer
function whyUndetermined(strength: Strength, axis: Axis): View {
  const whys = new Set(
    strength.axes[axis].legs.flatMap((one) =>
      one.state === "undetermined" ? [codeWord("basis", one.why) as Phrase] : [],
    ),
  );
  return whys.size > 0
    ? joined([...whys].map((why) => said(why)))
    : said(strength.withheld ? "screen.question.because-withheld" : "screen.question.because-beneath");
}

/** An axis as it stands in a strength: its badge, or that it has none and what that is. `strength` is what tells why it is
 *  undetermined, `null` where nothing does. */
// canon:fp5ec8 — Strength is one answer per axis, over two populations, reported side by side and never composed
// canon:w0jrwn — Strength is shown on three axes side by side, never merged into one score
// canon:j5qd9c — Each evidence scale has its own icon, and every grade badge has the same shape
function axisShown(axis: Axis, read: AxisRead, strength: Strength | null): View {
  const name = said(codeWord("basis", axis));
  if (read.state === "graded" && read.letter !== null) return grade({ scale: axis, letter: read.letter, short: true });
  return read.state === "unrated"
    ? together(name, space, gap("unrated"))
    : together(
        name,
        space,
        undetermined(strength === null ? said("screen.question.because-beneath") : whyUndetermined(strength, axis)),
      );
}
/** The axes that a strength shows: capture and connection always, testimony beside them where an account is part of it. */
const axesOf = (read: Readonly<Record<Axis, AxisRead>>): readonly Axis[] =>
  AXES.filter((axis) => axis !== "testimony" || read.testimony.state !== "unrated");
export const gradesOf = (read: Readonly<Record<Axis, AxisRead>>, strength: Strength | null): readonly View[] =>
  axesOf(read).map((axis) => axisShown(axis, read[axis], strength));

type Bound = Leg["capture"]["bounds"][number];
/** What would raise each kind of bound. */
const RAISES: Readonly<Record<Bound["kind"], Phrase>> = {
  document_capture: "screen.question.raise-capture",
  text_derivation: "screen.question.raise-text",
  attested_text: "screen.question.raise-attested",
  edge: "screen.question.raise-edge",
  stated: "screen.question.raise-stated",
  input: "screen.question.raise-input",
  held_text: "screen.question.raise-rule",
  trigger: "screen.question.raise-trigger",
  assertion: "screen.question.raise-assertion",
  weaker_end: "screen.question.raise-end",
};
/** Of a leg that the record gives no letter on an axis: that it gives none, and what would raise it, where that can be
 *  told; nothing of a leg that takes the strength of the finding it is on. */
// canon:vcecev — Question
export function ungraded(leg: Leg, axis: "capture" | "connection"): readonly Phrase[] {
  const { letter, bounds } = leg[axis];
  if (letter !== null || leg.inherits !== null) return [];
  const none = bounds.find((one) => one.letter === null);
  const raise =
    none !== undefined
      ? RAISES[none.kind]
      : leg.target.kind !== "content"
        ? null
        : axis === "connection"
          ? "screen.question.raise-edge"
          : "screen.question.raise-capture";
  return ["screen.question.no-grade-yet", ...(raise === null ? [] : [raise])];
}
/** What holds a leg at its letter on an axis, and how that is raised. */
function heldBy(
  leg: Leg,
  reading: LegReading | null,
  axis: Axis,
): { readonly by: View | null; readonly raise: Phrase } {
  if (reading?.state === "counted") {
    const [lowered] = reading.loweredBy;
    if (lowered !== undefined)
      return {
        by: said(codeWord("basis.lowered-by", lowered)),
        raise:
          lowered === "account"
            ? "screen.question.raise-account"
            : lowered === "source_withheld"
              ? "screen.question.raise-source"
              : "screen.question.raise-bias",
      };
    if (reading.beneath.length > 0)
      return { by: said("screen.question.held-beneath"), raise: "screen.question.raise-beneath" };
    const bounds = axis === "testimony" ? [] : leg[axis].bounds;
    const holds = bounds.find(({ letter }) => letter === reading.letter);
    if (holds !== undefined)
      return {
        by: together(said("screen.question.held-by"), space, said(codeWord("basis", holds.kind))),
        raise: RAISES[holds.kind],
      };
  }
  return { by: null, raise: axis === "testimony" ? "screen.question.raise-account" : "screen.question.raise-beneath" };
}

/** What a strength says of one axis, and the thing cited that sets it, where the member may see that. */
type Held = { readonly axis: Axis; readonly says: View; readonly leg: string | null };
/** What sets an axis: the weakest thing it depends on, what holds that where it is, and how it is raised. */
// canon:4kcqa8 — A mark's explanation opens beside it on hover, focus or tap, never over what it explains
function weakestOn(shown: Shown, strength: Strength, axis: Axis, question: string): Held | null {
  const { state: stands, letter, setBy } = strength.axes[axis];
  if (stands !== "graded" || letter === null) return null;
  const at = said({ key: `screen.question.held-${axis}`, values: { letter } });
  const leg = setBy === null ? null : legOf(shown, setBy);
  if (setBy === null || leg === null)
    return { axis, says: sentences(at, said("screen.question.held-withheld")), leg: null };
  const { by, raise } = heldBy(leg, readingOn(strength, axis, setBy), axis);
  return {
    axis,
    says: sentences(
      together(
        at,
        space,
        legNamed(shown, setBy, question),
        called(by === null ? "." : ", "),
        by,
        called(by ? "." : ""),
      ),
      said(raise),
    ),
    leg: setBy,
  };
}

/** The buttons that light up, among what is cited, the thing that sets each of these axes. */
// canon:vcecev — Question
function pointing(view: QuestionView, shown: Shown, all: readonly Held[]): View | null {
  const drawn = shownOf(shown.basis.legs, view.memory.every);
  const buttons = all.flatMap(({ axis, leg }) => {
    if (leg === null) return [];
    const isLit = view.memory.lit === leg;
    return [
      press({
        label: `screen.question.light-${axis}`,
        means: "screen.question.light-means",
        tone: "quiet",
        on: isLit,
        does: () =>
          view.remember({ lit: isLit ? null : leg, ...(!drawn.some((one) => one.leg === leg) && { every: true }) }),
      }),
    ];
  });
  return buttons.length === 0 ? null : layout("acts", ...buttons);
}

/** That an axis has no grade, and which of the things cited are why. */
// canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
function unratedOn(shown: Shown, strength: Strength, axis: Axis, question: string): View | null {
  if (axis === "testimony" || strength.axes[axis].state !== "unrated") return null;
  const inert = strength.axes[axis].legs.flatMap((one) =>
    one.state === "inert" && one.role === "supports" ? [one] : [],
  );
  return layout(
    "small",
    sentences(
      said(`screen.question.unrated-${axis}`),
      inert.length === 0
        ? null
        : joined(
            inert.map(({ leg, why }) =>
              together(legNamed(shown, leg, question), called(": "), said(codeWord("basis", why))),
            ),
            " ",
          ),
    ),
  );
}

/** That nothing which supports a claim has an earned grade, so that it can't be a finding of a case as it is, or that this
 *  can't be told; and, where `each` is given, the things cited that are why, by their names, `null` for one it can't
 *  name. `null` where something counts, however little. */
// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
export function supportShown(
  { support, axes, withheld }: Pick<Strength, "support" | "withheld"> & { readonly axes: Strength["axes"] | null },
  each: ((leg: string) => View | null) | null,
): View | null {
  const { state: stands, legs } = support;
  if (stands === "counts") return null;
  const why = (key: string): readonly View[] =>
    (["capture", "connection"] as const).flatMap((axis) => {
      const one = axes?.[axis].legs.find(({ leg }) => leg === key);
      return one === undefined || one.state === "counted" || (stands === "undetermined" && one.state === "inert")
        ? []
        : [together(said(codeWord("basis", axis)), called(": "), said(codeWord("basis", one.why)))];
    });
  const rows = each === null ? [] : legs.map((leg) => ({ leg, name: each(leg) }));
  return layout(
    "note",
    said(stands === "none_counts" ? "screen.question.nothing-for-it" : "screen.question.for-it-untold"),
    legs.length === 0 && stands === "none_counts" && !withheld
      ? together(space, said("screen.question.nothing-supports"))
      : null,
    ...rows.map(({ leg, name }) =>
      name === null ? null : layout("small", called("· "), joined([name, ...why(leg)], ". ")),
    ),
    rows.some(({ name }) => name === null) ? layout("small", said("screen.question.for-it-where")) : null,
  );
}

/** The one phrase against the project's bar; that a bar is a project's own, where the question wasn't opened from one,
 *  or the project stands on another reading. */
// canon:yw3pf5 — A question's strength reads as its two grades side by side and one plain phrase against the project's bar
function againstBar(view: QuestionView, shown: Shown): View {
  if (view.address.within === null) return said("screen.question.bar-of-project");
  const stance = stanceIn(view);
  if (stance === null)
    return together(said("screen.question.bar-unread"), space, untold(asked<unknown>(view.readings.stance)));
  if (stance.reading.version !== shown.version) return said("screen.question.bar-other-reading");
  const { against, strength: read } = stance.reading;
  if (against.stands === "no_bar") return said(codeWord("basis", "no_bar"));
  const bar = valueIn(view.readings.bar)?.bar?.bar ?? null;
  const unset = "–";
  return line(
    strong(
      said(
        against.stands === "meets"
          ? "screen.question.meets-bar"
          : against.on.length > 1
            ? "screen.question.short-on-both"
            : against.on[0] === "connection"
              ? "screen.question.short-on-connection"
              : "screen.question.short-on-capture",
      ),
    ),
    bar === null
      ? null
      : said({
          key: "screen.question.bar-is",
          values: { capture: bar.capture ?? unset, connection: bar.connection ?? unset },
        }),
    read.testimony.state === "unrated" ? null : said("screen.question.testimony-beside"),
  );
}

/** The reading shown as the project the question was opened from reads it, which takes its own stance on what lies beneath
 *  and applies its own lens; `null` where it reads another version, or there is none. */
const ownIn = (view: QuestionView, shown: Pick<Shown, "version">): ProjectReading | null => {
  const own = stanceIn(view)?.reading ?? null;
  return own?.version === shown.version ? own : null;
};
/** The strength of the reading shown as the page gives it: the project's own where the question was opened from one that
 *  reads it, with what sets each grade and what each thing cited carries there; else the whole team's. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
export const strengthHere = (view: QuestionView, shown: Pick<Shown, "version" | "basis">, read: Strength): Strength => {
  const own = ownIn(view, shown);
  const axes = stanceIn(view)?.axes ?? null;
  if (own === null || axes === null) return read;
  const counts = (key: string): boolean =>
    AXES.some((axis) => axes[axis].legs.some(({ leg, state: stands }) => leg === key && stands === "counted"));
  return {
    ...read,
    axes,
    support: own.support,
    ungraded: shown.basis.legs.flatMap(({ leg }) => (counts(leg) ? [] : [leg])),
    withheld: own.withheld,
  };
};
/** The axes on which one strength has another grade than another. */
const otherwiseOn = ({ axes: one }: Strength, { axes: other }: Strength): readonly Axis[] =>
  AXES.filter((axis) => one[axis].state !== other[axis].state || one[axis].letter !== other[axis].letter);

/** What declared bias the project applied to its own reading, and what of that counts for nothing here. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
function appliedByProject({ applied, idle }: ProjectReading, shown: Shown, question: string): View | null {
  if (applied.length + idle.length === 0) return null;
  const one = ({ effect, leg, by, at }: ProjectReading["applied"][number]): View =>
    layout(
      "small",
      called("· "),
      line(
        effectShown(effect),
        leg === null ? said("screen.question.on-the-claim") : legNamed(shown, leg, question),
        byWhom(by, at),
      ),
    );
  return layout(
    "stack",
    applied.length === 0 ? null : layout("small", said("screen.question.project-applied")),
    ...applied.map(one),
    idle.length === 0 ? null : layout("small", said("screen.question.project-idle")),
    ...idle.map(one),
  );
}
/** What a statement of bias did, with the grade it was lowered to. */
export const effectShown = (effect: Leg["applied"][number]["effect"]): View =>
  together(
    said(codeWord("basis", effect.did)),
    effect.did === "lowered"
      ? together(called(": "), grade({ scale: effect.axis, letter: effect.to, short: true }))
      : null,
  );

/** The strength of the reading shown. */
// canon:xndp3h — Strength is derived, never stated
// canon:4kcqa8 — A mark's explanation opens beside it on hover, focus or tap, never over what it explains
// canon:v4jmhb — No single confidence score, no ranking by density of connections, and a proposed connection is never presented as a connection
export function strengthShown(view: QuestionView, question: Question, shown: Shown): View {
  const id = question.question;
  return layout(
    "box",
    state(shown.strength, (read) => {
      if (shown.basis.legs.length === 0 && !shown.basis.withheld) return said("screen.question.nothing-cited");
      if (!structureStated(read, shown.basis))
        return [
          paragraph(said("screen.question.structure-first")),
          layout("small", said("screen.question.structure-first-why")),
        ];
      const own = ownIn(view, shown);
      const here = strengthHere(view, shown, read);
      const otherwise = otherwiseOn(here, read);
      const held = AXES.flatMap((axis) => weakestOn(shown, here, axis, id) ?? []);
      return [
        strength({
          grades: gradesOf(here.axes, here),
          phrase: againstBar(view, shown),
          weakest: held.length === 0 ? said("screen.question.no-weakest") : held.map(({ says }) => paragraph(says)),
        }),
        // Of everything either strength was read through, beneath what is cited too; each thing cited says its own.
        wentFrom(view, id, [...read.removed, ...(own === null ? [] : own.removed)]),
        layout("small", said("screen.question.two-grades")),
        // What is why stands beneath it, on each axis.
        supportShown(here, null),
        ...held.map(({ says }) => layout("small", says)),
        ...AXES.map((axis) => unratedOn(shown, here, axis, id)),
        otherwise.length === 0
          ? null
          : layout(
              "stack",
              layout("small", said("screen.question.project-reads-otherwise")),
              ...otherwise.map((axis) => {
                const by = weakestOn(shown, read, axis, id);
                return by === null
                  ? (unratedOn(shown, read, axis, id) ?? layout("small", axisShown(axis, read.axes[axis], read)))
                  : layout("small", by.says);
              }),
            ),
        pointing(view, shown, held),
        own === null ? null : appliedByProject(own, shown, id),
        read.hunches === 0
          ? null
          : layout("small", said({ key: "screen.question.hunches-left-out", values: { count: read.hunches } })),
        AXES.some((axis) => read.axes[axis].sourceWithheld || here.axes[axis].sourceWithheld)
          ? layout("small", said("screen.question.source-unnamed"))
          : null,
        read.withheld || here.withheld || shown.basis.withheld
          ? layout("small", said("screen.question.rests-on-withheld"))
          : null,
      ];
    }),
  );
}

/** What the answer rests on: what it falls without, what is enough by itself, who said so, and whether any of that comes
 *  from one place. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
export function restsOn(view: QuestionView, question: Question, shown: Shown): View | null {
  const strength = valueIn(shown.strength);
  const supports = shown.basis.legs.filter(({ role }) => role === "supports");
  if (strength === null || supports.length === 0 || !structureStated(strength, shown.basis)) return null;
  const id = question.question;
  const bullet = (...words: readonly (View | null)[]): View => layout("small", together(called("· "), ...words));
  const needed = supports.filter(({ ground }) => ground === null);
  const { grounds } = shown.basis;
  const structured = shown.account === null ? question.structure : null;
  const { origins } = strength;
  return layout(
    "box",
    paragraph(strong(said("screen.question.rests-on"))),
    needed.length === 0 ? null : layout("small", said("screen.question.fails-if-any")),
    needed.map(({ leg }) => bullet(legNamed(shown, leg, id))),
    grounds.length === 0
      ? null
      : layout("small", said(grounds.length === 1 ? "screen.question.one-set" : "screen.question.fails-if-all")),
    grounds.map(({ label, statement, assertedBy, at, drafted }) =>
      bullet(
        strong(called(label)),
        space,
        joined(supports.filter(({ ground }) => ground === label).map(({ leg }) => legNamed(shown, leg, id))),
        called(". "),
        together(said("screen.question.enough-by"), space, byWhom(assertedBy, at)),
        statement === null ? null : together(called(": "), written(`“${statement}”`)),
        drafted === null ? null : together(space, said("screen.question.drafted")),
      ),
    ),
    origins.state === "undetermined"
      ? layout("small", undetermined(said("screen.question.origins-untold")))
      : origins.shared.map(({ first, second, through }) =>
          layout(
            "small",
            sentences(
              strong(said("screen.question.shared")),
              said({ key: "screen.question.shared-origin", values: { first, second } }),
              together(
                joined(
                  through.map((what) =>
                    said(
                      what === "not_told" ? codeWord("question-reading", what) : codeWord("basis.origin-kind", what),
                    ),
                  ),
                ),
                called("."),
              ),
              said("screen.question.shared-origin-means"),
            ),
          ),
        ),
    structured === null
      ? null
      : layout(
          "small",
          quiet(together(said("screen.question.structure-by"), space, byWhom(structured.by, structured.at))),
        ),
    regrouping(view, question, shown),
  );
}

/** Taking some of what supports the answer as wrong, to see what would be left. It is exploration, says so, and is kept
 *  nowhere. */
// canon:nkb9cw — A "what if" over a basis is exploration, never a record value
export function whatIf(view: QuestionView, question: Question, shown: Shown): View | null {
  const { memory, readings, remember } = view;
  const strength = valueIn(shown.strength);
  const supports = shown.basis.legs.filter(({ role }) => role === "supports");
  if (strength === null || supports.length === 0 || !structureStated(strength, shown.basis)) return null;
  const id = question.question;
  const tried = memory.without?.version === shown.version ? memory.without : null;
  const name = `without-${shown.version ?? ""}`;
  return fold(
    "what-if",
    "screen.question.what-if",
    layout(
      "stack",
      layout("note", said("screen.question.what-if-says")),
      field({
        name,
        label: "screen.question.what-if-which",
        takes: { any: supports.map(({ leg }) => ({ value: leg, words: legNamed(shown, leg, id) })) },
      }),
      layout(
        "acts",
        press({
          label: "screen.question.what-if-see",
          means: "screen.question.what-if-means",
          does: ({ ticked }) => {
            const legs = ticked(name);
            remember({ without: legs.length === 0 ? null : { version: shown.version, legs } });
          },
        }),
      ),
      tried === null
        ? null
        : layout(
            "box",
            paragraph(strong(said("screen.question.exploration"))),
            layout(
              "small",
              together(
                said("screen.question.taken-as-wrong"),
                space,
                joined(tried.legs.map((leg) => legNamed(shown, leg, id))),
              ),
            ),
            // What went of it is told with the strength above, which was read through all that this is.
            state(asked(readings.whatIf), (left) => strengthPlain(left, said("screen.question.would-be-left"))),
            view.address.within === null ? null : layout("small", said("screen.question.what-if-as-team")),
          ),
    ),
  );
}
/** A strength in one line: its grades, and what they are of. */
export const strengthPlain = (read: Strength, of: View): View =>
  strength({ grades: gradesOf(read.axes, read), phrase: of, weakest: said("screen.question.two-grades") });
