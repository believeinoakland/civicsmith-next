// The facts the record holds of a person, and removing one, or a line, for good where the law requires it.

import { codeWord } from "@civicsmith/edge-words";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { Line } from "@civicsmith/substrate-organisations";
import type { PersonFact } from "@civicsmith/substrate-people";
import {
  act,
  type Choice,
  called,
  field,
  fold,
  form,
  layout,
  moment,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  DATE,
  dateOf,
  dateShown,
  dayDoubt,
  documentSaid,
  dot,
  gapless,
  gradeOf,
  inLine,
  labelSaid,
  latestFirst,
  type Names,
  note,
  passageNamed,
  period,
  periodSaid,
  wentApart,
} from "./parts.ts";
import { onceMore, type Part } from "./person-page.ts";
import { removedOn } from "./person-removed.ts";

/** Whether a fact is of one day, and never held from one day to another. */
export const isOneDay = (kind: PersonFact["kind"]): boolean => kind === "birth" || kind === "death";

/** What is said beneath a fact that its passage wasn't found to state, or of which this can't be told. */
// canon:8ghvb1 — Undetermined is a first-class answer
const statedDoubt = ({ kind, inText }: PersonFact): ViewPart => {
  if (isOneDay(kind)) return dayDoubt(inText);
  return inText === false
    ? said("screen.subject.words-not-found")
    : inText === null
      ? undetermined(said("screen.subject.words-untold"))
      : null;
};
/** Of a birth or a death, which are of a day and never held from one to another, the day that they count by, where the
 *  words of the fact aren't that day already; or that none is given. */
const dayOf = ({ value, valid }: PersonFact): ViewPart => {
  const on = dateOf(valid.valid.from);
  if (on === null) return DATE.test(value) ? null : said("screen.person.fact-on-none");
  return on === value ? null : together(said("screen.person.fact-on-is"), gapless, dateShown(on));
};
const factRow = (names: Names, fact: PersonFact): View =>
  row({
    key: fact.id,
    mark: withIcon("subject"),
    words: [said(codeWord("people.person-fact-kind", fact.kind)), called(": "), strong(called(fact.value))],
    end: gradeOf(fact.grade),
    beneath: [
      isOneDay(fact.kind) ? dayOf(fact) : period(fact.valid),
      inLine(passageNamed(names, fact.cites), statedDoubt(fact)),
      together(said({ key: "screen.person.recorded-by", values: { member: fact.by } }), gapless, moment(fact.at)),
      fact.withdrawn === null
        ? act(OPS.withdrawPersonFact, {
            key: fact.id,
            args: ({ reason }) => ({ fact: fact.id, reason }),
            tone: "quiet",
          })
        : together(
            said({ key: "screen.person.withdrawn-by", values: { member: fact.withdrawn.by } }),
            gapless,
            moment(fact.withdrawn.at),
            called(": "),
            written(fact.withdrawn.reason),
          ),
    ],
  });

/** Names, births, places and contacts, as documents state them. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
export const factsOn = ({ more, view }: Part): ViewPart =>
  more.facts === undefined
    ? null
    : subsection(
        "screen.person.facts",
        wentApart(more.factsWent, view.liking.language),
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

/** What can be removed here, as it is chosen from. Nothing removed comes back, so each says all that tells it from
 *  another: what it states, in which direction, when it held, by what source, who recorded it and when, and whether it
 *  was withdrawn. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
const removable = (part: Part): readonly Choice[] => {
  const { facts, lines } = part.more;
  return [
    ...(facts?.is !== "read"
      ? []
      : facts.value.given.map(
          (one): Choice => ({
            value: `fact ${one.id}`,
            words: inLine(
              together(said(codeWord("people.person-fact-kind", one.kind)), called(": "), strong(called(one.value))),
              ...recorded(one, documentSaid(facts.value.names, one.cites.document), !isOneDay(one.kind)),
            ),
          }),
        )),
    ...(lines.is !== "read"
      ? []
      : lines.value.given.items.map((one): Choice => {
          const { names } = lines.value;
          return {
            value: `line ${one.id}`,
            words: inLine(
              lineCalled(names, one, part.entity.id),
              ...recorded(one, "passage" in one.basis ? documentSaid(names, one.basis.passage.document) : null),
            ),
          };
        })),
  ];
};
const recorded = (
  { valid, by, at, withdrawn }: Pick<Line | PersonFact, "valid" | "by" | "at" | "withdrawn">,
  source: ViewPart,
  isHeld = true,
): readonly ViewPart[] => [
  isHeld ? periodSaid(valid) : null,
  source,
  together(said({ key: "screen.person.recorded-by", values: { member: by } }), gapless, moment(at)),
  withdrawn === null ? null : said("screen.person.is-withdrawn"),
];
/** A line in plain words, for a list to choose from, where nothing may explain itself. */
function lineCalled(names: Names, line: Line, self: string): View {
  const from = "entity" in line.from ? line.from.entity : null;
  const kind = said(codeWord("organisations", line.kind));
  const title = line.title === null ? null : called(`, ${line.title}`);
  return from === self
    ? together(kind, called(": "), strong(labelSaid(names, line.to.entity)), title)
    : together(
        strong(from === null ? said("screen.subject.no-name") : labelSaid(names, from)),
        dot,
        kind,
        gapless,
        said("screen.person.this"),
        title,
      );
}

/** The act that removes what was chosen, its owner's. */
const removes = (chosen: string) => (chosen.startsWith("fact ") ? OPS.expungeOfPerson : OPS.expunge);

/** Removing something for good: what it does, what goes, on which ground, and what the ground has to name. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export function removing(part: Part): ViewPart {
  const { memory, remember } = part.view;
  const { facts, lines } = part.more;
  const choices = removable(part);
  const [turned, gone] = [memory.turned.lines.length > 0, memory.made.remove];
  const unread = [facts, lines].some((one) => one?.is === "refused" || one?.is === "unreached");
  const paged = turned || (lines.is === "read" && lines.value.given.next !== null);
  const removed = removedOn(part);
  if (choices.length === 0 && !unread && !paged && gone === 0) return section("screen.person.correction", removed);
  const key = `remove-${gone}`;
  return section(
    "screen.person.correction",
    together(
      removed,
      fold(
        "remove",
        "screen.person.remove",
        form(
          note("screen.person.remove-says"),
          // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
          unread ? note("screen.person.remove-unread") : null,
          paged ? note("screen.person.remove-paged") : null,
          field({
            name: `${key}-what`,
            label: "screen.person.remove-what",
            takes: { one: choices },
            choices: "plain",
            atOnce: { stands: memory.removing, choose: (chosen) => remember({ removing: chosen }) },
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
            act(removes(memory.removing), {
              key,
              args: ({ typed }) => {
                const [what, id] = memory.removing.split(" ");
                if (what === undefined || id === undefined) return { missing: "screen.person.remove-needed" };
                const ground = groundFrom(memory.ground, (name) => typed(`${key}-${name}`).trim());
                if (ground === null) return { missing: "screen.intake.ground-needed" };
                if (Object.values(ground).includes("")) return { missing: "screen.intake.ground-more" };
                return { item: { [what]: id }, ground };
              },
              then: () =>
                remember({
                  made: onceMore(memory, "remove"),
                  ground: "",
                  removing: "",
                  removed: memory.removing,
                  // What was just removed stands first in its list.
                  turned: { ...memory.turned, removedLines: [], removedFacts: [] },
                }),
            }),
            // What can never be undone is pressed once, so each removal has an act of its own; the last one keeps its
            // receipt beside it.
            // canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
            gone === 0
              ? null
              : act(removes(memory.removed), {
                  key: `remove-${gone - 1}`,
                  args: () => ({ missing: "screen.person.remove-needed" }),
                }),
          ),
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
