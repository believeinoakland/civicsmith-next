// The facts the record holds of a person, and removing one, or a line, for good where the law requires it.

import { codeWord } from "@civicsmith/edge-words";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { Line, PersonFact } from "@civicsmith/substrate-organisations";
import {
  act,
  type Choice,
  called,
  day,
  field,
  fold,
  form,
  layout,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { gapless, gradeOf, labelIn, latestFirst, type Names, note, passageNamed, period } from "./parts.ts";
import type { Part } from "./person-page.ts";

const factRow = (names: Names, fact: PersonFact): View =>
  row({
    key: fact.id,
    mark: withIcon("subject"),
    words: [said(codeWord("organisations.person-fact-kind", fact.kind)), called(": "), strong(called(fact.value))],
    end: gradeOf(fact.grade),
    beneath: [
      period(fact.valid),
      passageNamed(names, fact.cites),
      fact.withdrawn === null
        ? act(OPS.withdrawPersonFact, {
            key: fact.id,
            args: ({ reason }) => ({ fact: fact.id, reason }),
            tone: "quiet",
          })
        : together(
            said({ key: "screen.person.withdrawn-by", values: { member: fact.withdrawn.by } }),
            gapless,
            day(fact.withdrawn.at.slice(0, 10)),
            called(": "),
            written(fact.withdrawn.reason),
          ),
    ],
  });

/** Names, births, places and contacts, as documents state them. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
export const factsOn = ({ more }: Part): ViewPart =>
  more.facts === undefined
    ? null
    : subsection(
        "screen.person.facts",
        state(
          more.facts,
          ({ given, names }) => {
            const [standing, gone] = [
              latestFirst(given.filter(({ withdrawn }) => withdrawn === null)),
              given.filter(({ withdrawn }) => withdrawn !== null),
            ];
            return together(
              standing.length === 0
                ? note("screen.person.facts-none")
                : layout("sheet", ...standing.map((fact) => factRow(names, fact))),
              gone.length === 0
                ? null
                : fold(
                    "withdrawn-facts",
                    { key: "screen.person.withdrawn", values: { count: gone.length } },
                    layout("sheet", ...gone.map((fact) => factRow(names, fact))),
                  ),
            );
          },
          { none: ({ given }) => given.length === 0, empty: note("screen.person.facts-none") },
        ),
      );

const GROUNDS = {
  court_order: true,
  unlawful_to_hold: true,
  confidential: true,
  lawful_demand: true,
} as const satisfies Readonly<Record<ExpungeGround["ground"], true>>;

/** What can be removed here, as it is chosen from. */
const removable = (part: Part): readonly Choice[] => {
  const { facts, lines } = part.more;
  return [
    ...(facts?.is !== "read"
      ? []
      : facts.value.given.map(
          (one): Choice => ({
            value: `fact ${one.id}`,
            words: together(
              said(codeWord("organisations.person-fact-kind", one.kind)),
              called(": "),
              called(one.value),
            ),
          }),
        )),
    ...(lines.is !== "read"
      ? []
      : lines.value.given.items.map(
          (one): Choice => ({ value: `line ${one.id}`, words: lineCalled(lines.value.names, one, part.entity.id) }),
        )),
  ];
};
/** A line in plain words, for a list to choose from, where nothing may explain itself. */
function lineCalled(names: Names, line: Line, self: string): View {
  const other = "entity" in line.from && line.from.entity !== self ? line.from.entity : line.to.entity;
  const label = labelIn(names, other);
  return together(
    said(codeWord("organisations", line.kind)),
    called(": "),
    line.title === null ? null : called(`${line.title}, `),
    label === null ? said("screen.subject.no-name") : called(label),
  );
}

/** Removing something for good: what it does, what goes, on which ground, and what the ground has to name. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export function removing(part: Part): ViewPart {
  const { memory, remember } = part.view;
  const choices = removable(part);
  if (choices.length === 0) return null;
  const key = `remove-${memory.made}`;
  return section(
    "screen.person.correction",
    fold(
      "remove",
      "screen.person.remove",
      form(
        note("screen.person.remove-says"),
        field({
          name: `${key}-what`,
          label: "screen.person.remove-what",
          takes: { one: choices },
          choices: "menu",
        }),
        field({
          name: `${key}-ground`,
          label: "screen.intake.ground",
          help: "screen.intake.ground-help",
          takes: {
            one: Object.keys(GROUNDS).map((value) => ({
              value,
              words: said(codeWord("store", value as ExpungeGround["ground"])),
            })),
          },
          choices: "plain",
          atOnce: { stands: memory.ground, choose: (ground) => remember({ ground }) },
        }),
        memory.ground === "court_order"
          ? field({ name: `${key}-order`, label: "screen.intake.which-order", takes: "line" })
          : null,
        memory.ground === "lawful_demand"
          ? [
              field({ name: `${key}-kind`, label: "screen.intake.which-kind", takes: "line" }),
              field({ name: `${key}-demand`, label: "screen.intake.which-demand", takes: "line" }),
            ]
          : null,
        layout(
          "acts",
          act(OPS.expunge, {
            key,
            args: ({ chosen, typed }) => {
              const [what, id] = (chosen(`${key}-what`) ?? "").split(" ");
              if (what === undefined || id === undefined) return { missing: "screen.person.remove-needed" };
              const ground = groundFrom(memory.ground, (name) => typed(`${key}-${name}`).trim());
              if (ground === null) return { missing: "screen.intake.ground-needed" };
              if (Object.values(ground).includes("")) return { missing: "screen.intake.ground-more" };
              return { item: { [what]: id }, ground };
            },
            then: () => remember({ made: memory.made + 1, ground: "" }),
          }),
        ),
      ),
    ),
  );
}
function groundFrom(ground: string, typed: (name: string) => string): ExpungeGround | null {
  switch (ground) {
    case "court_order":
      return { ground, order: typed("order") };
    case "lawful_demand":
      return { ground, demandKind: typed("kind"), demand: typed("demand") };
    case "unlawful_to_hold":
    case "confidential":
      return { ground };
    default:
      return null;
  }
}
