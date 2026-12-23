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
  Recreation,
  StrengthShown,
  View,
  ViewPart,
} from "../../contract.ts";
import { term } from "../term.ts";
import { type Content, contentOf, element, icon, made, mark, nothing, type Phrase, parts, sayIt } from "../view.ts";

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
      { tip: mark(plain(name), says(means), says(GRADE_READING[given.letter]), ...parts(given.because)) },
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
  if (reason.length === 0) throw new Error("undetermined, and no reason given");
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
// canon:srvcd5 — The three ladders members see, and a closed project's
// canon:9v552n — Each ladder has its own color family and texture, and every step is named, reached or not
// canon:a3z71f — Clicking a reached ladder step shows how it was reached; clicking a grade opens its scale's full ladder
export const ladder = (name: LadderName, steps: readonly LadderStep[]): View =>
  made(
    element(
      "ol",
      { class: "cs-ladder", "data-ladder": LADDERS[name] },
      steps.map(({ word, state, how }) =>
        element(
          "li",
          { class: state === "reached" ? "on" : state === "unjudged" ? "pend" : state === "closed" ? "closed" : null },
          [
            says(word),
            element("span", { class: "meta" }, [
              says(
                state === "reached"
                  ? "screen.shell.step-reached"
                  : state === "unjudged"
                    ? "mark.origin.unevaluated.name"
                    : state === "closed"
                      ? "screen.shell.step-closed"
                      : "screen.shell.step-ahead",
              ),
            ]),
          ],
          { tip: how === undefined ? null : mark(...parts(how)) },
        ),
      ),
    ),
  );

/** An act's weight, for its button: the dots and the rung's name, or nothing for an act a member can undo. */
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
