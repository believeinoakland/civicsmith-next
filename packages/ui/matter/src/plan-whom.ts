// Whom an option would address, as it is chosen: an office, the press, an organization or another civic team that the record
// holds; a described audience; nobody yet, with why; or nobody at all, for what the team does itself.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  field,
  type Given,
  layout,
  type Missing,
  type Phrase,
  said,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { chosenRow } from "./choosing.ts";
import type { Taken } from "./ops.ts";
import { asked, choosingAtOnce, small } from "./parts.ts";
import { lookedFor } from "./plan-looking.ts";
import { missing, reasonOf, worded } from "./plan-parts.ts";
import type { Option, PlanView, Whom, Writing } from "./plan-seen.ts";
import { besideChosen, besideFound } from "./told-apart.ts";

type To = Taken<"writeOption">["states"]["to"];
const WHOM = [
  "office",
  "press",
  "organization",
  "civic_team",
  "audience",
  "undetermined",
] as const satisfies readonly Whom[];
const BODIES = ["institution", "body", "movement"];
const SOUGHT = {
  office: { kinds: ["office"], label: "screen.start-action.which-office" },
  press: { kinds: [...BODIES, "source"], label: "screen.start-action.which-outlet" },
  organization: { kinds: BODIES, label: "screen.start-action.which-organization" },
  civic_team: { kinds: BODIES, label: "screen.start-action.which-team" },
} as const satisfies Readonly<Record<string, { readonly kinds: readonly string[]; readonly label: Phrase }>>;
const NOBODY_YET = "undetermined";

/** What was written of it already, for the fields to begin with. */
function wordsHeld(was: Option | undefined, { whom }: Writing) {
  const to = was?.to ?? null;
  return to === null || to.is !== whom
    ? {}
    : {
        role: "role" in to ? to.role : null,
        holder: "name" in to ? to.name : null,
        described: "described" in to ? to.described : null,
        why: "why" in to ? to.why : null,
      };
}

// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export function whomTo(
  { readings }: PlanView,
  writing: Writing,
  was: Option | undefined,
  remake: (change: Partial<Writing>) => void,
): View {
  const { nth, whom, to } = writing;
  const held = wordsHeld(was, writing);
  const text = (name: "role" | "holder" | "described" | "why", label: Phrase, lines = false): View =>
    field({
      ...{
        name: `${name}-to-${nth}`,
        label,
        takes: lines ? "lines" : "line",
        most: lines ? 2_000 : 200,
        ownWords: true,
      },
      ...(held[name]?.words != null && { starts: held[name].words }),
    });
  const body =
    whom === "office" || whom === "press" || whom === "organization" || whom === "civic_team" ? SOUGHT[whom] : null;
  return layout(
    "stack",
    choosingAtOnce({
      ...{ name: `whom-${nth}`, label: "screen.plan.whom", help: "screen.start-action.never-a-person", stands: whom },
      all: [
        {
          value: "nobody",
          words: said(was?.to === null && was.withheld ? "screen.plan.to-kept" : "screen.plan.to-nobody"),
        },
        ...WHOM.map((value) => ({
          value,
          words: said(value === NOBODY_YET ? "screen.start-action.whom-not-yet" : codeWord("action-keeping", value)),
        })),
      ],
      choose: (value) =>
        remake({
          whom: value === "nobody" ? value : (WHOM.find((one) => one === value) ?? ""),
          to: null,
          sought: null,
        }),
    }),
    body === null
      ? null
      : to !== null
        ? together(
            small(said(body.label)),
            chosenRow(
              "whom",
              to.name === "" ? said("screen.matter.somebody") : called(to.name),
              () => remake({ to: null }),
              besideChosen(readings.toApart),
            ),
          )
        : lookedFor(writing, remake, {
            ...{ slot: "whom", label: body.label, help: "screen.plan.whom-help", found: asked(readings.subjects) },
            all: (found) => {
              const beside = besideFound(found);
              return {
                isWhole: found.next === null,
                offered: found.items
                  .filter(({ kind }) => (body.kinds as readonly string[]).includes(kind))
                  .map((one) => ({
                    ...{ key: String(one.id), shown: called(one.label), says: beside(one) },
                    take: () => remake({ to: { id: String(one.id), name: one.label }, sought: null }),
                  })),
              };
            },
          }),
    body === null || whom === "office" ? null : text("role", "screen.start-action.role"),
    whom === "press" ? text("holder", codeWord("action", "holder")) : null,
    whom === "audience" ? text("described", codeWord("action", "described")) : null,
    whom === NOBODY_YET ? text("why", "screen.start-action.whom-why", true) : null,
  );
}

/** The same as an act takes it, `null` for nobody at all; or what is missing. */
export function whomGiven(writing: Writing, was: Option | undefined, { typed }: Given): To | Missing {
  const { nth, whom, to } = writing;
  const text = (name: string): string => typed(`${name}-to-${nth}`).trim();
  switch (whom) {
    case "":
      return missing("screen.plan.whom-needed");
    case "nobody":
      return null;
    case "audience":
      return text("described") === ""
        ? missing("screen.plan.described-needed")
        : { is: whom, described: worded(text("described"), wordsHeld(was, writing).described ?? null) };
    case "undetermined": {
      const why = reasonOf(text("why"));
      return why === null ? missing("screen.plan.whom-why-needed") : { is: whom, why };
    }
    default: {
      if (to === null) return missing("screen.plan.whom-which-needed");
      if (whom === "office") return { is: whom, office: to.id };
      const role = text("role");
      if (role === "") return missing("screen.plan.role-needed");
      return whom === "press"
        ? { is: whom, role, outlet: to.id, name: text("holder") || null }
        : { is: whom, role, of: to.id };
    }
  }
}
