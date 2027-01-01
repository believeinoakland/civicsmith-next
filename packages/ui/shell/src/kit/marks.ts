// The marks: each drawn one way wherever it stands, with its word beside its icon and its meaning one hover away.

import type { MarkKey } from "@civicsmith/edge-words";
import type { ItemClass } from "@civicsmith/kernel-notice";
import type { IconName } from "@civicsmith/ui-assets";
import type {
  GapName,
  GradeShown,
  LadderName,
  LadderStep,
  Origin,
  PublicationStep,
  Recreation,
  RemovedFrom,
  StrengthShown,
  TagShown,
  View,
  ViewPart,
} from "../../contract.ts";
import { term } from "../term.ts";
import {
  type Content,
  contentOf,
  element,
  icon,
  made,
  mark,
  nothing,
  type Phrase,
  parts,
  sayIt,
  saysNothing,
  several,
} from "../view.ts";
import { layout, link } from "./layout.ts";
import { said } from "./words.ts";

const text = (value: string): Content => ({ is: "text", text: value });
const says = (key: Phrase): Content => sayIt(key);
const plain = (key: Phrase): Content => element("b", {}, [sayIt(key)]);

type Scale = GradeShown["scale"];
const SCALES: Readonly<Record<Scale, readonly [name: Phrase, means: Phrase]>> = {
  capture: [term("mark.scale.capture.name"), term("mark.scale.capture.means")],
  connection: [term("mark.scale.connection.name"), term("mark.scale.connection.means")],
  testimony: [term("mark.scale.testimony.name"), term("mark.scale.testimony.means")],
  subject: ["screen.shell.subject-match", "screen.shell.subject-match-means"],
};

const GRADE_READING: Readonly<Record<GradeShown["letter"], Phrase>> = {
  A: term("mark.grade.A.means"),
  B: term("mark.grade.B.means"),
  C: term("mark.grade.C.means"),
  D: term("mark.grade.D.means"),
};

/** What each letter says on each scale. Of testimony only the last is given. */
// canon:9yta5c — The four evidence scales: the question each answers, its letters, and what it never means
const STEPS: Readonly<Record<Scale, readonly (readonly [GradeShown["letter"], Phrase])[]>> = {
  capture: [
    ["A", "screen.shell.capture-a"],
    ["B", "screen.shell.capture-b"],
    ["C", "screen.shell.capture-c"],
    ["D", "screen.shell.capture-d"],
  ],
  connection: [
    ["A", "screen.shell.connection-a"],
    ["B", "screen.shell.connection-b"],
    ["C", "screen.shell.connection-c"],
    ["D", "screen.shell.connection-d"],
  ],
  testimony: [["D", "screen.shell.testimony-d"]],
  subject: [
    ["A", "screen.shell.subject-a"],
    ["B", "screen.shell.subject-b"],
    ["C", "screen.shell.subject-c"],
    ["D", "screen.shell.subject-d"],
  ],
};
/** A scale's whole ladder, with the letter given marked where it stands. */
// canon:a3z71f — Clicking a reached ladder step shows how it was reached; clicking a grade opens its scale's full ladder
const placeOn = (scale: Scale, here: GradeShown["letter"]): readonly Content[] =>
  STEPS[scale].map(([letter, means]) => {
    const line = [text(`${letter}: `), says(means)];
    return letter === here
      ? element("b", { "data-here": letter }, [...line, text(" "), says("screen.shell.grade-here")])
      : several(...line);
  });

// canon:r6728c — Every evidence scale shares one A to D scale: A easiest for someone else to check, D a person's word alone
// canon:j5qd9c — Each evidence scale has its own icon, and every grade badge has the same shape
// canon:8kdge1 — A grade shows its scale's name where there is room; where space is short, the icon carries the scale
// canon:w3cbpc — Color marks the scale, never the value, and is never the only signal
export const grade = (given: GradeShown): View => {
  const [name, means] = SCALES[given.scale];
  return made(
    element(
      "span",
      { class: "cs-grade", "data-scale": given.scale },
      [
        icon(given.scale),
        element("span", { class: given.short === true ? "sr" : "sc" }, [says(name)]),
        text(given.letter),
      ],
      {
        tip: mark(
          plain(name),
          says(means),
          ...parts(given.because),
          ...placeOn(given.scale, given.letter),
          says(GRADE_READING[given.letter]),
        ),
      },
    ),
  );
};

// canon:w0jrwn — Strength is shown on three axes side by side, never merged into one score
// canon:yw3pf5 — A question's strength reads as its two grades side by side and one plain phrase against the project's bar
export const strength = (given: StrengthShown): View =>
  made(
    element("span", { class: "cs-strength" }, [
      ...given.grades.map((one) => contentOf(one)),
      element("span", { class: "phrase" }, parts(given.phrase), {
        tip: mark(says("mark.strength.means"), ...parts(given.weakest)),
      }),
    ]),
  );

const GAPS: Readonly<Record<GapName, readonly [name: MarkKey, means: MarkKey]>> = {
  undetermined: ["mark.gap.undetermined.name", "mark.gap.undetermined.means"],
  withheld: ["mark.gap.withheld.name", "mark.gap.withheld.means"],
  unrated: ["mark.gap.unrated.name", "mark.gap.unrated.means"],
  nobody: ["mark.gap.nobody.name", "mark.gap.nobody.means"],
};

const gapped = (name: GapName, reason: readonly Content[]): View => {
  const [word, means] = GAPS[name];
  // The label alone explains itself, so that a name within the reason keeps a card of its own.
  return made(
    element("span", { class: "cs-gap", "data-gap": name }, [
      icon(name),
      element("span", {}, [
        element("b", {}, [says(word)], { tip: mark(says(means)) }),
        ...(reason.length === 0 ? [] : [text(", "), ...reason]),
      ]),
    ]),
  );
};

// canon:j3jp1x — "Undetermined" is one component, rendered identically everywhere it appears
// canon:k5yf9r — "Undetermined" never appears without its reason, a mandatory "because…" line
export const undetermined = (because: ViewPart): View => {
  const reason = parts(because);
  if (reason.every(saysNothing)) throw new Error("undetermined, and no reason given");
  return gapped("undetermined", reason);
};
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
export const gap = (name: Exclude<GapName, "undetermined">): View => gapped(name, []);

const ORIGINS: Readonly<Record<Origin["by"], readonly [icon: IconName, name: MarkKey, means: MarkKey]>> = {
  machine: ["machine", "mark.origin.machine.name", "mark.origin.machine.means"],
  elsewhere: ["elsewhere", "mark.origin.elsewhere.name", "mark.origin.elsewhere.means"],
  unevaluated: ["unevaluated", "mark.origin.unevaluated.name", "mark.origin.unevaluated.means"],
  accepted: ["accepted", "mark.origin.accepted.name", "mark.origin.accepted.means"],
  flagged: ["flagged", "mark.origin.flagged.name", "mark.origin.flagged.means"],
  search: ["search", "mark.origin.search.name", "mark.origin.search.means"],
};

// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
export const origin = (given: Origin): View => {
  const [drawn, name, means] = ORIGINS[given.by];
  const who = given.by === "elsewhere" ? parts(given.team) : [says(name)];
  return made(
    element("span", { class: "cs-origin", "data-origin": given.by }, [icon(drawn), ...who], {
      tip: mark(says(means), ...parts(given.facts)),
    }),
  );
};

// canon:4y3mhy — Machine work has a dotted edge and another team's work a double rule, and the words always say it too
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const madeBy = (given: Origin, ...body: readonly ViewPart[]): View =>
  made(
    element("div", { class: "cs-edge", "data-origin": given.by === "search" ? null : given.by }, [
      contentOf(origin(given)),
      ...body.flatMap(parts),
    ]),
  );

const RECREATED: Readonly<Record<Recreation, readonly ["pending" | "yes" | "part" | "no", Phrase]>> = {
  unchecked: ["pending", "screen.shell.recreated-unchecked"],
  recreated: ["yes", "screen.shell.recreated"],
  in_part: ["part", "screen.shell.recreated-in-part"],
  not_recreated: ["no", "screen.shell.recreated-not"],
};
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
export const recreated = (state: Recreation): View => {
  const [drawn, word] = RECREATED[state];
  return made(
    element("span", { class: "cs-recreate", "data-r": drawn }, [says(word)], {
      tip: mark(says("screen.shell.recreated-means")),
    }),
  );
};

// canon:je0ar1 — Hint
export const hint = (how: ViewPart): View =>
  made(
    element("span", { class: "cs-hint" }, [icon("hint"), says("mark.hint.name")], {
      tip: mark(says("mark.hint.means"), ...parts(how)),
    }),
  );
export const hunch = (whose: ViewPart): View =>
  made(
    element("span", { class: "cs-hunch" }, [icon("hunch"), says("mark.hunch.name")], {
      tip: mark(says("mark.hunch.means"), ...parts(whose)),
    }),
  );

// canon:2v9g0g — "In tension": a claim that conflicts with another in the team's record, opened to see both sides
export const tension = (sides: ViewPart): View =>
  made(
    element("span", { class: "cs-tension" }, [icon("tension"), says("screen.shell.tension")], {
      tip: mark(says("screen.shell.tension-means"), ...parts(sides)),
    }),
  );
// canon:jz05sp — Change weighs as much as state
export const changed = (what: Phrase, detail?: ViewPart): View =>
  made(
    element("span", { class: "cs-changed" }, [icon("changed"), says(what)], {
      tip: mark(says("screen.shell.changed-means"), ...parts(detail)),
    }),
  );

const CLASSES: Readonly<Record<ItemClass, readonly [IconName, string, name: Phrase, means: Phrase]>> = {
  to_do: ["todo", "todo", term("mark.kind.to_do.name"), term("mark.kind.to_do.means")],
  noticed: ["noticed", "noticed", term("mark.kind.noticed.name"), term("mark.kind.noticed.means")],
  status: ["status", "status", term("mark.kind.status.name"), term("mark.kind.status.means")],
};
// canon:wbfmzv — The queue's kinds are told apart by icon and word, not color, and only a date's mark turns rust as it nears
export const itemClass = (name: ItemClass): View => {
  const [drawn, kind, word, means] = CLASSES[name];
  return made(
    element("span", { class: "cs-kind", "data-kind": kind }, [icon(drawn), says(word)], {
      tip: mark(says(means)),
    }),
  );
};

export const due = (
  when: { readonly day: string } | { readonly at: string },
  state: "ahead" | "near" | "overdue" | "met",
  basis?: ViewPart,
): View =>
  made(
    element(
      "span",
      { class: "cs-due", "data-due": state === "ahead" ? null : state },
      [
        icon(state === "met" ? "accepted" : "clock"),
        ...(state === "overdue"
          ? [says("screen.shell.overdue"), text(" ")]
          : state === "met"
            ? [says("screen.shell.met"), text(" ")]
            : []),
        "day" in when ? { is: "day", day: when.day } : { is: "moment", at: when.at },
      ],
      { tip: mark(says("mark.due.means"), ...parts(basis)) },
    ),
  );

const LADDERS: Readonly<Record<LadderName, string>> = { stage: "stage", readiness: "ready", identity: "ident" };
/** What a step's state means, and how that is said beside it. A reached step says how it was reached instead. */
const STATES: Readonly<Record<LadderStep["state"], readonly [says: Phrase, means: Phrase | null]>> = {
  reached: ["screen.shell.step-reached", null],
  ahead: ["screen.shell.step-ahead", "screen.shell.step-ahead-means"],
  unjudged: ["mark.origin.unevaluated.name", "mark.origin.unevaluated.means"],
  closed: ["screen.shell.step-closed", "screen.shell.step-closed-means"],
};
const stepOf = ({ word, state, how }: LadderStep): Content => {
  const [said, means] = STATES[state];
  const more = parts(how);
  if (state === "reached" && more.every(saysNothing)) throw new Error("a step was reached, and how is not said");
  return element(
    "li",
    { class: state === "reached" ? "on" : state === "unjudged" ? "pend" : state === "closed" ? "closed" : null },
    [says(word), element("span", { class: "meta" }, [says(said)])],
    { tip: mark(...(means === null ? [] : [says(means)]), ...more) },
  );
};

// canon:b19vyf — Every grade, bar step and mark opens its meaning on hover, focus or tap
// canon:srvcd5 — The three ladders members see, and a closed project's
// canon:9v552n — Each ladder has its own color family and texture, and every step is named, reached or not
// canon:a3z71f — Clicking a reached ladder step shows how it was reached; clicking a grade opens its scale's full ladder
export const ladder = (name: LadderName, steps: readonly LadderStep[]): View =>
  made(element("ol", { class: "cs-ladder", "data-ladder": LADDERS[name] }, steps.map(stepOf)));

const PATH: Readonly<Record<PublicationStep, readonly [name: MarkKey, means: MarkKey]>> = {
  working: ["mark.path.working.name", "mark.path.working.means"],
  shared: ["mark.path.shared-for-review.name", "mark.path.shared-for-review.means"],
  published: ["mark.path.published.name", "mark.path.published.means"],
};
// canon:amc56w — Each document and case carries a small marker showing where it stands on the way to publication
export const whereItStands = (
  stands: PublicationStep,
  leads: { readonly [K in PublicationStep]?: string } = {},
): View =>
  made(
    element(
      "span",
      { class: "cs-path" },
      (Object.keys(PATH) as PublicationStep[]).flatMap((step, at) => {
        const [name, means] = PATH[step];
        const to = leads[step];
        const tip = mark(says(means));
        return [
          ...(at === 0 ? [] : [element("i", { "aria-hidden": "true" }, [text("→")])]),
          element(
            "span",
            { "aria-current": step === stands ? "step" : null },
            [to === undefined ? says(name) : element("a", { class: "cs-ref", href: to }, [says(name)], { tip })],
            { tip: to === undefined ? tip : null },
          ),
        ];
      }),
    ),
  );

/** How each way of drawing a tag is drawn: its class, and for a state that is framed as a date is, which. */
const TAGS: Readonly<Record<NonNullable<TagShown["as"]>, readonly [drawn: string, state: "met" | "near" | null]>> = {
  strong: ["mk-chip", null],
  faint: ["mk-chip them", null],
  plain: ["cs-due", null],
  good: ["cs-due", "met"],
  attention: ["cs-due", "near"],
};
export const tag = (word: Phrase, given: TagShown = {}): View => {
  const [drawn, state] = given.as === undefined ? ["mk-tag", null] : TAGS[given.as];
  return made(
    element("span", { class: drawn, "data-due": state }, [says(word)], {
      tip: given.means === undefined ? null : mark(says(given.means)),
    }),
  );
};

// canon:ycrvsg — Rust is attention, and only attention
export const level = (stands: "ordinary" | "raised" | "high", word: Phrase, means: Phrase): View =>
  made(
    element("span", { class: "cs-risk", "data-risk": stands === "ordinary" ? null : stands }, [says(word)], {
      tip: mark(says(means)),
    }),
  );

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const outward: View = made(
  element("span", { class: "cs-tag-outward" }, [icon("outward"), says("mark.outward.name")], {
    tip: mark(says("mark.outward.means")),
  }),
);

export const expunged: View = made(
  element("span", { class: "muted" }, [says("screen.shell.expunged")], {
    tip: mark(says("screen.shell.expunged-means")),
  }),
);

// canon:tnxf4b — The removal of cited material is never silent
export function removedSaid(
  removed: readonly RemovedFrom[],
  letterAt: (letter: string) => string | null,
  language: string,
): View | null {
  if (removed.length === 0) return null;
  const last = new Map<string, string>();
  let gone = "";
  for (const { went, document, on } of removed)
    if (went === "document") gone = on > gone ? on : gone;
    else if (on > (last.get(document) ?? "")) last.set(document, on);
  const written = new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" });
  const lines = [...last].map(([document, on]) => {
    const line = said({
      key: "screen.subject.removed-from-letter",
      values: { day: written.format(Date.parse(on)) },
    });
    const at = letterAt(document);
    return at === null ? line : link(at, line);
  });
  if (gone !== "")
    lines.push(
      said({ key: "screen.subject.removed-with-document", values: { day: written.format(Date.parse(gone)) } }),
    );
  return layout("note", ...lines);
}

/** An act's weight, for its button: the dots and the rung's name, or nothing for one that a member can undo, or that adds
 *  to the record and ends nothing. */
// canon:w872jp — Only an act heavier than reversible shows a weight mark: Reasoned, Terminal, Signed or Irreversible
// canon:bx51be — Letters grade evidence, bars show progress, weights mark acts, and no form is borrowed across them
export const RUNGS = ["reversible", "reasoned", "terminal", "attested", "irreversible"] as const;
export type Shown = (typeof RUNGS)[number];
const WEIGHTS: Readonly<Record<Shown, readonly [name: Phrase, means: Phrase]>> = {
  reversible: [term("weight.reversible.name"), term("weight.reversible.means")],
  reasoned: [term("weight.reasoned.name"), term("weight.reasoned.means")],
  terminal: [term("weight.terminal.name"), term("weight.terminal.means")],
  attested: [term("weight.attested.name"), term("weight.attested.means")],
  irreversible: [term("weight.irreversible.name"), term("weight.irreversible.means")],
};
export const weightMark = (rung: Shown): Content =>
  rung === "reversible"
    ? nothing
    : element("span", { class: "w" }, [
        element(
          "span",
          { class: "cs-pips", "aria-hidden": "true" },
          RUNGS.map((_, at) => element("i", { class: at <= RUNGS.indexOf(rung) ? "on" : null })),
        ),
        says(WEIGHTS[rung][0]),
      ]);
export const weightMeans = (rung: Shown): Content => says(WEIGHTS[rung][1]);
