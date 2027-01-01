// Stating something of somebody or something: a position, a membership, a degree, a birth, or which records an office
// keeps; from a passage of a document, or, where that is allowed, on the member's own word.

import { codeWord } from "@civicsmith/edge-words";
import type { EntityKind } from "@civicsmith/substrate-entities";
import type { Capacity, LineKind } from "@civicsmith/substrate-organisations";
import type { PersonFactKind } from "@civicsmith/substrate-people";
import {
  act,
  type Choice,
  field,
  fold,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  said,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { chooseSource, chooseWhom, lookAtSector, NOWHERE } from "./choosing.ts";
import { OPS } from "./ops.ts";
import { atTimes, DATE, note, sortOf } from "./parts.ts";
import { isOneDay } from "./person-facts.ts";
import {
  type FormKey,
  type Memory,
  onceMore,
  type Part,
  type PersonView,
  type SourceKey,
  type WhomKey,
} from "./person-page.ts";
import { BODIES } from "./standard-page.ts";

const ORGANIZATIONS = ["institution", "body", "movement"] as const satisfies readonly EntityKind[];

/** One thing that can be stated: a line to or from something else the record follows, or a fact about the person. */
type Stated =
  | {
      readonly line: LineKind;
      /** What the other end may be, `null` for anything. */
      readonly end: readonly EntityKind[] | null;
      /** Whether the line runs from that other end to whom the page is about. */
      readonly reversed?: true;
      /** What the source calls it, where the line takes that. */
      readonly title?: Phrase;
    }
  | { readonly fact: PersonFactKind };
const OF_A_PERSON: readonly Stated[] = [
  { line: "holds", end: ["office", ...ORGANIZATIONS], title: "screen.person.post-title" },
  { line: "belongs_to", end: ORGANIZATIONS },
  { line: "educated_at", end: ORGANIZATIONS },
  { line: "credentialed_by", end: ORGANIZATIONS },
  { line: "owns_interest_in", end: null },
  { line: "related_to", end: ["person"], title: "screen.person.relationship" },
  { fact: "name" },
  { fact: "birth" },
  { fact: "death" },
  { fact: "locality" },
  { fact: "contact" },
];
const OF_AN_OFFICE: readonly Stated[] = [
  { line: "holds", end: ["person"], reversed: true, title: "screen.person.post-title" },
  { line: "post_in", end: ORGANIZATIONS },
  { line: "custodian_of", end: null },
  { line: "responsible_for", end: null },
  { line: "reports_to", end: ["office"] },
];
const OF_AN_ORGANIZATION: readonly Stated[] = [
  { line: "part_of", end: ORGANIZATIONS },
  { line: "oversees", end: ORGANIZATIONS },
  // canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
  { line: "acts_for", end: ORGANIZATIONS },
  { line: "funds", end: null },
  { line: "owns_interest_in", end: null },
  { line: "successor_of", end: ORGANIZATIONS },
];
/** Of an office of the organization the page is about. */
const OF_ITS_OFFICES: readonly Stated[] = [
  { line: "custodian_of", end: null },
  { line: "responsible_for", end: null },
];

const CAPACITIES = {
  employee: true,
  elected: true,
  appointed: true,
  acting: true,
  interim: true,
  ex_officio: true,
  board_member: true,
  officer_or_director: true,
  partner: true,
  military_service: true,
  volunteer: true,
  contractor: true,
  other: true,
} as const satisfies Readonly<Record<Capacity, true>>;

/** Whether it is a birth or a death, whose day is the fact itself. */
const isOneDayOf = (one: Stated): boolean => "fact" in one && isOneDay(one.fact);

const valueOf = (one: Stated, prefix: string): string => `${prefix}${"line" in one ? one.line : one.fact}`;
const wordOf = (one: Stated): Phrase => {
  if ("fact" in one) return codeWord("people.person-fact-kind", one.fact);
  if (one.reversed === true) return "screen.person.held-by";
  return codeWord("organisations", one.line);
};

// ---- dates as they are written ----

/** How long something held, from what is typed, in the form the record takes: a date is as exact as it is written. */
export function heldFor(from: string, until: string): { readonly valid: unknown } | Missing {
  const [begins, ends] = [from.trim(), until.trim()].map((date) => (date === "" ? null : date)) as [
    string | null,
    string | null,
  ];
  const given = [begins, ends].filter((date) => date !== null);
  if (given.some((date) => !DATE.test(date))) return { missing: "screen.subject.date-form" };
  const precision = given.every((date) => date.length === 10) ? "day" : "edtf";
  return { valid: { valid: { from: begins, to: ends, precision } } };
}
const dates = (key: string): View =>
  layout(
    "cards",
    field({
      name: `${key}-from`,
      label: "screen.subject.since-field",
      help: "screen.subject.date-help",
      takes: "line",
    }),
    field({ name: `${key}-to`, label: "screen.subject.until-field", help: "screen.subject.date-empty", takes: "line" }),
  );

// ---- choosing, kept in the page's memory ----

export const sourceIn = ({ memory, remember, readings }: PersonView, key: SourceKey, label: Phrase): View =>
  chooseSource({
    key: `source-${key}`,
    label,
    stands: memory.source[key],
    change: (stands) => remember({ source: { ...memory.source, [key]: stands } }),
    found: atTimes(readings[`source-${key}`]),
  });
export const whomIn = (
  { memory, remember, readings }: PersonView,
  key: WhomKey,
  label: Phrase,
  help: Phrase,
  but: string,
): View =>
  chooseWhom({
    key: `whom-${key}`,
    label,
    help,
    stands: memory.whom[key],
    change: (stands) => remember({ whom: { ...memory.whom, [key]: stands } }),
    found: atTimes(readings[`whom-${key}`]),
    kinds: kindsFor(memory, key),
    but,
  });
/** What the page remembers once something was entered from one of its forms: nothing chosen for the next. */
export const enteredFrom = (
  memory: Memory,
  form: FormKey,
  sources: readonly SourceKey[],
  whom: readonly WhomKey[],
): Partial<Memory> => ({
  made: onceMore(memory, form),
  source: { ...memory.source, ...Object.fromEntries(sources.map((key) => [key, NOWHERE])) },
  whom: { ...memory.whom, ...Object.fromEntries(whom.map((key) => [key, NOWHERE])) },
});

/** What kinds are looked for in each place, by the page's memory. */
export const kindsFor = (memory: Memory, key: WhomKey): readonly EntityKind[] | null =>
  key === "claim" ? ["person"] : key === "outside" ? BODIES : key === "state" ? endsLookedFor(memory) : null;
/** What may be looked for as the other end of what is being stated. */
function endsLookedFor({ stating }: Memory): readonly EntityKind[] | null {
  const all = [
    ...OF_A_PERSON.map((one) => ["person ", one] as const),
    ...OF_AN_OFFICE.map((one) => ["office ", one] as const),
    ...OF_AN_ORGANIZATION.map((one) => ["organization ", one] as const),
    ...OF_ITS_OFFICES.map((one) => ["its-office ", one] as const),
  ];
  const [, found] = all.find(([prefix, one]) => valueOf(one, prefix) === stating) ?? [];
  return found !== undefined && "line" in found ? found.end : null;
}

// ---- the form ----

type Stating = {
  readonly part: Part;
  readonly prefix: "person " | "office " | "organization " | "its-office ";
  readonly kinds: readonly Stated[];
  /** The offices it may be stated of, where it is of one of them and not of whom the page is about. */
  readonly offices?: readonly Choice[];
  /** Whether a member's own word may say it. */
  readonly word: boolean;
};

function stating({ part, prefix, kinds, offices, word }: Stating): View {
  const { entity, view } = part;
  const { memory, remember, me } = view;
  const key = `${prefix.trim()}-${memory.made.state}`;
  const kindOf = (value: string): Stated | undefined => kinds.find((one) => valueOf(one, prefix) === value);
  const [chosen, stated] = [kindOf(memory.stating), kindOf(memory.stated)];
  const onWord = word && memory.statedBy === "word";
  const byDocument = !word || memory.statedBy === "document";

  /** The basis as it was given: the passage chosen, or the member's own statement. */
  const basisFrom = ({ typed }: Given): { readonly basis: unknown } | Missing => {
    if (onWord) {
      const statement = typed(`${key}-statement`).trim();
      if (statement === "") return { missing: "screen.person.statement-needed" };
      return { basis: { testimony: { author: me?.member, statement } } };
    }
    const source = memory.source.state.chosen;
    return source === null ? { missing: "screen.subject.source-needed" } : { basis: { passage: source.passage } };
  };

  const fields = (one: Stated): ViewPart =>
    "fact" in one
      ? field({
          name: `${key}-value`,
          label: "screen.person.fact-value",
          help: one.fact === "locality" ? "screen.person.fact-locality" : "screen.person.fact-value-help",
          takes: "line",
        })
      : [
          whomIn(
            view,
            "state",
            one.line === "custodian_of" || one.line === "responsible_for"
              ? "screen.person.subject"
              : "screen.person.other-end",
            one.line === "custodian_of" || one.line === "responsible_for"
              ? "screen.person.subject-help"
              : "screen.person.other-end-help",
            entity.id,
          ),
          one.title === undefined
            ? null
            : field({ name: `${key}-title`, label: one.title, help: "screen.person.as-written", takes: "line" }),
          one.line === "holds"
            ? field({
                name: `${key}-capacity`,
                label: "screen.person.capacity",
                takes: {
                  one: Object.keys(CAPACITIES).map((value) => ({
                    value,
                    words: said(codeWord("organisations", value as Capacity)),
                  })),
                },
                choices: "menu",
              })
            : null,
        ];

  const pressed = (one: Stated): View => {
    // Nothing stands chosen for the next statement. The act stays, with its receipt.
    // canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
    // canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
    const then = (): void =>
      remember({
        ...enteredFrom(memory, "state", ["state"], ["state"]),
        stating: "",
        statedBy: "",
        stated: valueOf(one, prefix),
      });
    const label = offices === undefined ? "screen.person.add-it" : "screen.person.keeps-act";
    const first = { missing: "screen.person.what-needed" } as const;
    if ("fact" in one)
      return act(OPS.recordPersonFact, {
        key: prefix,
        args: (given) => {
          if (chosen === undefined) return first;
          const value = given.typed(`${key}-value`).trim();
          if (value === "") return { missing: "screen.person.fact-value-needed" };
          // Who was alive on a date is read of the day alone, and never of the words: where these aren't themselves a date,
          // such as "20 September 2026", the member gives it beside them.
          const on = given.typed(`${key}-on`).trim();
          const held = isOneDayOf(one)
            ? heldFor(on === "" && DATE.test(value) ? value : on, "")
            : heldFor(given.typed(`${key}-from`), given.typed(`${key}-to`));
          if ("missing" in held) return held;
          const source = memory.source.state.chosen;
          if (source === null) return { missing: "screen.subject.source-needed" };
          return { person: entity.id, kind: one.fact, value, valid: held.valid, cites: source.passage };
        },
        label,
        tone: "primary",
        then,
      });
    return act(OPS.recordLine, {
      key: prefix,
      args: (given) => {
        if (chosen === undefined) return first;
        const office = offices === undefined ? entity.id : given.chosen(`${key}-office`);
        if (office === null || office === "") return { missing: "screen.person.office-needed" };
        const other = memory.whom.state.chosen;
        if (other === null) return { missing: "screen.person.other-end-needed" };
        const capacity = one.line === "holds" ? given.chosen(`${key}-capacity`) : null;
        if (one.line === "holds" && (capacity === null || capacity === ""))
          return { missing: "screen.person.capacity-needed" };
        const held = heldFor(given.typed(`${key}-from`), given.typed(`${key}-to`));
        if ("missing" in held) return held;
        const basis = basisFrom(given);
        if ("missing" in basis) return basis;
        const title = one.title === undefined ? "" : given.typed(`${key}-title`).trim();
        return {
          kind: one.line,
          from: one.reversed === true ? other.id : office,
          to: one.reversed === true ? office : other.id,
          role: null,
          capacity,
          title: title === "" ? null : title,
          valid: held.valid,
          basis: basis.basis,
        };
      },
      label,
      tone: "primary",
      then,
    });
  };

  return form(
    offices === undefined
      ? null
      : field({
          name: `${key}-office`,
          label: "screen.person.office",
          help: "screen.person.office-help",
          takes: { one: offices },
          choices: "menu",
        }),
    field({
      name: `${key}-what`,
      label: offices === undefined ? "screen.person.what" : "screen.person.keeps-what",
      takes: { one: kinds.map((one): Choice => ({ value: valueOf(one, prefix), words: said(wordOf(one)) })) },
      choices: "menu",
      atOnce: {
        stands: chosen === undefined ? "" : memory.stating,
        choose: (value) => remember({ stating: value, whom: { ...memory.whom, state: NOWHERE } }),
      },
    }),
    chosen === undefined
      ? null
      : together(
          fields(chosen),
          "line" in chosen && chosen.line === "acts_for" ? lookAtSector(memory.whom.state.chosen) : null,
          isOneDayOf(chosen)
            ? field({
                name: `${key}-on`,
                label: "screen.person.fact-on",
                help: "screen.person.fact-on-help",
                takes: "line",
              })
            : dates(key),
          word
            ? field({
                name: `${key}-by`,
                label: "screen.person.says-so",
                help: "screen.person.says-so-help",
                takes: {
                  one: [
                    { value: "document", words: said("screen.person.by-document") },
                    { value: "word", words: said("screen.person.by-word") },
                  ],
                },
                choices: "plain",
                atOnce: { stands: memory.statedBy, choose: (statedBy) => remember({ statedBy }) },
              })
            : null,
          byDocument ? sourceIn(view, "state", "screen.subject.source") : null,
          onWord
            ? field({
                name: `${key}-statement`,
                label: "screen.person.statement",
                help: "screen.person.statement-help",
                takes: "lines",
                ownWords: true,
              })
            : null,
        ),
    (chosen ?? stated) === undefined ? null : layout("acts", pressed((chosen ?? stated) as Stated)),
  );
}

/** Adding a statement about whom the page is about, folded to a line. */
// canon:7ae1xg — The member adds a fact about the person from a captured document
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
export function addStatement(part: Part): ViewPart {
  const sort = sortOf(part.entity.kind);
  if (sort === "other") return null;
  const [title, kinds] = (
    {
      person: ["screen.person.add-fact", OF_A_PERSON],
      office: ["screen.person.add-office", OF_AN_OFFICE],
      organization: ["screen.person.add-organization", OF_AN_ORGANIZATION],
    } as const
  )[sort];
  return fold("state", title, stating({ part, prefix: `${sort} `, kinds, word: sort !== "person" }));
}

/** Recording that one of an organization's offices keeps the records on a subject, or answers for it. */
// canon:27322k — Person
export const addKeeper = (part: Part, offices: readonly Choice[]): View =>
  fold(
    "keeps",
    "screen.person.keeps-add",
    together(
      note("screen.person.keeps-dates"),
      stating({ part, prefix: "its-office ", kinds: OF_ITS_OFFICES, offices, word: true }),
    ),
  );
