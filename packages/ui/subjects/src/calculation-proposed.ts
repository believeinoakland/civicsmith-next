// What is proposed in analysis and waits for the member: a recipe, the kinds of a table's columns, where a table is in its
// file, or what a remark on a spreadsheet means. Each is told whole, with who proposed it, what taking it up would make and
// what it rests on, and is then taken up as it is or with the member's changes, or set aside. Those set aside stand at the
// foot, each to be taken up as an open one is.

import { codeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  act,
  called,
  explained,
  facts,
  field,
  fold,
  form,
  type Given,
  identifier,
  layout,
  link,
  look,
  machineWork,
  moment,
  origin,
  type Phrase,
  press,
  type Reading,
  row,
  said,
  section,
  setAside,
  state,
  strong,
  subsection,
  taken,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { dataProposed } from "./calculation-data.ts";
import { at, line } from "./calculation-fields.ts";
import { chosenShown } from "./calculation-figures.ts";
import { askedFor, figuresIn, type ProposedRecipe, trialOf, tryAsSent, workOut } from "./calculation-forms.ts";
import {
  type Beside,
  type CalculationView,
  cleared,
  type Decided,
  type Held,
  inputSaid,
  type Memory,
  type ProposedRead,
  TYPES,
} from "./calculation-page.ts";
import { stepsSaid } from "./calculation-steps.ts";
import { askFile, extentSaid } from "./calculation-tables.ts";
import { OPS } from "./ops.ts";
import {
  after,
  atTimes,
  bundled,
  calculationAt,
  dateShown,
  documentNamed,
  gapless,
  inLine,
  inOrder,
  menu,
  type Names,
  namesFrom,
  note,
  only,
  pager,
  type Turned,
  tableAt,
  UNTOLD,
} from "./parts.ts";

type Proposal = Held["proposal"];
type Part<K extends "types" | "structure" | "lint"> = Extract<Proposal, Readonly<Record<K, unknown>>>[K &
  keyof Extract<Proposal, Readonly<Record<K, unknown>>>];
type More = ProposedRead["more"];

const PROPOSALS = 10;
/** A page of them, the oldest first, with what each names: of the open ones, or of those that members set aside. */
export const askProposed = (turned: Turned, which: "open" | "aside"): Ask<ProposedRead> =>
  bundled<ProposedRead["given"], Record<string, Beside>>(
    look(OPS.openAnalysisProposals, {
      request: null,
      aside: which === "aside",
      after: after(turned),
      limit: PROPOSALS,
    }),
    ({ items }) => Object.fromEntries(items.flatMap(({ proposal }) => besides(proposal))),
  );
function besides(proposal: Proposal): readonly (readonly [string, Ask<Beside>])[] {
  if ("lint" in proposal) {
    const { calculation } = proposal.lint;
    return [[calculation, taken(look(OPS.readCalculation, { calculation }), (is): Beside => ({ calculation: is }))]];
  }
  if (!("structure" in proposal)) return [];
  const { capture, said: data } = proposal.structure;
  const standing = data?.standing;
  return [
    [capture, taken(askFile(capture), (file): Beside => ({ file }))],
    ...(standing != null && "passage" in standing ? [askDocument(standing.passage.document)] : []),
  ];
}
const askDocument = (document: string): readonly [string, Ask<Beside>] => [
  document,
  taken(look(OPS.heldDocument, { document }), (held): Beside => ({ document: held })),
];
/** What was read beside the proposals of one kind, by what it is of. */
const readOf = <T>(more: More, key: string, take: (one: Beside) => T | null): Reading<T> => only(more[key], take);

// ---- what each says ----

/** A recipe whole: what it works out, of what, for when, from what, and every step. It has no figure of its own. */
// canon:mm1ddk — The assistant produces no figure from its own knowledge
const recipeSaid = (recipe: ProposedRecipe): readonly ViewPart[] => {
  const { question, kind, period, terms, inputs, recipe: steps } = recipe;
  return [
    strong(written(question)),
    facts([
      ["screen.calculation.kind", said(codeWord("analysis", kind))],
      ["screen.calculation.counts", written(terms.counts)],
      ...(terms.population === null ? [] : [["screen.calculation.population", written(terms.population)] as const]),
      ...(terms.definition === null ? [] : [["screen.calculation.definition", written(terms.definition)] as const]),
      ["screen.calculation.proposed-period", dateShown(period.value)],
      ...(terms.measuresOn === null
        ? []
        : [["screen.calculation.proposed-measures-on", dateShown(terms.measuresOn.value)] as const]),
    ]),
    chosenShown(figuresIn(recipe)),
    subsection(
      "screen.calculation.proposed-rests",
      layout(
        "sheet",
        ...inputs.map((input) =>
          row({
            key: input.name,
            mark: withIcon("document"),
            words: inLine(called(input.name), inputSaid(input, NO_NAMES)),
          }),
        ),
      ),
    ),
    subsection("screen.calculation.proposed-steps", stepsSaid(steps)),
  ];
};
/** A proposed recipe cites no figure, so none of its inputs names a document. */
const NO_NAMES = namesFrom({});

/** The kinds of a table's columns, each with all that would be held of it. */
const typesSaid = ({ table, columns }: Part<"types">): readonly ViewPart[] => [
  strong(said("screen.calculation.proposed-types")),
  facts([["screen.calculation.proposed-rests", link(tableAt(table), said("screen.calculation.a-table"))]]),
  layout(
    "sheet",
    ...columns.map(({ name, type, unit, role, resolves, locale, combinedMeasure }) =>
      row({
        key: name,
        mark: withIcon("document"),
        words: strong(called(name)),
        end: inLine(said(TYPES[type]), unit === null ? null : called(unit)),
        beneath: [
          role === null ? null : said(codeWord("analysis", role)),
          resolves === null
            ? null
            : together(
                said("screen.calculation.matched-through"),
                gapless,
                "space" in resolves
                  ? identifier(resolves.space)
                  : link(tableAt(resolves.crosswalk), said("screen.calculation.a-table")),
              ),
          locale === null ? null : said(codeWord("analysis", locale)),
          combinedMeasure ? said(codeWord("calc", "combined_measure")) : null,
        ],
      }),
    ),
  ),
];

/** Where a table is, in which file, and what its columns are called; and what is said of its data. */
const structureSaid = ({ capture, extent, header, said: data }: Part<"structure">, more: More): readonly ViewPart[] => {
  const file = readOf(more, capture, (one) => ("file" in one ? one.file : null));
  const [first] = file.is === "read" ? file.value.given.items : [];
  const standing = data?.standing;
  const cited = standing != null && "passage" in standing ? standing.passage.document : null;
  const names: Names =
    cited === null
      ? NO_NAMES
      : namesFrom({ [cited]: readOf(more, cited, (one) => ("document" in one ? one.document : null)) });
  return [
    strong(said("screen.calculation.proposed-structure")),
    facts([
      [
        "screen.calculation.proposed-rests",
        file.is === "read"
          ? first === undefined
            ? said("screen.calculation.no-document")
            : documentNamed(file.value.names, first.document)
          : said(file.is === "waiting" ? UNTOLD.waiting : UNTOLD.unread),
      ],
      ["screen.calculation.proposed-place", extentSaid({ extent })],
      ["screen.calculation.columns", inLine(...header.map((name) => called(name)))],
    ]),
    ...(data == null ? [] : dataProposed(data, names).map((one) => (one === null ? null : layout("note", one)))),
  ];
};

/** What one remark on a spreadsheet means, with which it is of. */
const lintSaid = ({ calculation, kind, sheet, cell, words }: Part<"lint">, more: More): readonly ViewPart[] => {
  const of = readOf(more, calculation, (one) => ("calculation" in one ? one.calculation : null));
  return [
    strong(said("screen.calculation.proposed-lint")),
    facts([
      [
        "screen.calculation.proposed-rests",
        link(
          calculationAt(calculation),
          of.is === "read" ? written(of.value.question) : said("screen.calculation.a-workbook"),
        ),
      ],
      [
        "screen.calculation.proposed-remark",
        inLine(said(codeWord("analysis.lint-kind", kind)), called(`${sheet}!${cell}`)),
      ],
    ]),
    explained(words),
  ];
};

/** What taking it up makes, as the member's own act. */
const makes = (proposal: Proposal): Phrase =>
  "recipe" in proposal
    ? "screen.calculation.makes-calculation"
    : "types" in proposal
      ? "screen.calculation.makes-types"
      : "structure" in proposal
        ? "screen.calculation.makes-table"
        : "screen.calculation.makes-note";

// ---- deciding ----

/** This one as decided here: what was read beside it goes with it, since it is asked for no more. */
function decided({ readings }: CalculationView, held: Held, how: Decided["how"]): Partial<Memory> {
  const read = atTimes(readings.proposed);
  return { [`decided-${held.id}` as const]: { held, how, more: read?.is === "read" ? read.value.more : {} } };
}
const decidedOf = (memory: Memory, { id }: Held): Decided | null => memory[`decided-${id}`] ?? null;
/** Whether nothing more is to be sent of one here. One set aside here can still be taken up from among those set aside. */
const isDecided = (memory: Memory, held: Held): boolean => {
  const how = decidedOf(memory, held)?.how;
  return how !== undefined && !(how === "aside" && held.aside !== undefined);
};
const DECIDED = /^decided-/;
/** All that were decided here. */
const allDecided = (memory: Memory): readonly Held[] =>
  Object.entries(memory).flatMap(([key, one]) =>
    DECIDED.test(key) && one !== null ? [(one as unknown as Decided).held] : [],
  );
/** None of them any more, as the member turns to another page of what waits. */
const noneDecided = (memory: Memory): Partial<Memory> =>
  Object.fromEntries(allDecided(memory).map(({ id }) => [`decided-${id}`, null]));
type Content = { readonly content: Proposal; readonly own?: boolean } | { readonly missing: Phrase };
const isSame = (one: Proposal, other: Proposal): boolean => inOrder(whole(one)) === inOrder(whole(other));
/** A recipe with what it leaves unsaid of its figures said, as a form comes back with it. */
const whole = (proposal: Proposal): unknown =>
  "recipe" in proposal
    ? { ...proposal.recipe, terms: { ...proposal.recipe.terms, figures: figuresIn(proposal.recipe) } }
    : proposal;

/** Taking one up, by what the member makes of it; `null` for as it stands. One left as it was is taken up as proposed. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
function takingUp(view: CalculationView, held: Held, changed: ((given: Given) => Content) | null): View {
  const { memory, remember, go } = view;
  const { id, proposal } = held;
  const recipe = "recipe" in proposal ? proposal.recipe : null;
  const isDone = isDecided(memory, held);
  return act(OPS.acceptAnalysisProposal, {
    key: changed === null ? id : `changed-${id}`,
    label: changed === null ? "screen.calculation.take-up" : "screen.calculation.take-up-changed",
    ...(changed !== null && { tone: "primary" }),
    args: (given) => {
      const { reason } = given;
      if (isDone) return { missing: "screen.calculation.proposal-decided" };
      if (changed === null) return { proposal: id, taken: { uptake: "as_proposed" as const }, reason };
      const made = changed(given);
      if ("missing" in made) return made;
      const { content, own = false } = made;
      const uptake = own ? "own_words" : "edited";
      const how = isSame(content, proposal) ? ({ uptake: "as_proposed" } as const) : { uptake, content };
      return { proposal: id, taken: how, reason } as never;
    },
    ...(recipe !== null &&
      changed !== null && {
        first: async (sent, given) => {
          const asked = askedFor(view, { proposed: recipe }, given);
          if (!("missing" in asked)) tryAsSent(view, asked);
          return sent;
        },
      }),
    // As it stands it leaves open which figure counts: the form in which that is chosen opens with them.
    // canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
    ...(recipe !== null &&
      changed === null && {
        refused: ({ code }) => {
          if (code !== "figures_wait") return;
          const { question, terms, period, kind, inputs, recipe: steps } = recipe;
          const args = trialOf({ question, terms, period, kind, inputs, recipe: steps, threshold: null });
          remember({ ...cleared(memory), form: "", proposal: held, tried: { args, sent: true } });
        },
      }),
    then: ({ written: { made } }) => {
      const how = changed === null ? "taken" : "changed";
      // What the member has open on another stays open, with what they typed.
      const closes = made !== null || memory.proposal?.id === id;
      remember({ ...(closes && { ...cleared(memory), form: "" }), ...decided(view, held, how) });
      if (made !== null) go("recipe" in proposal ? calculationAt(made) : tableAt(made));
    },
  });
}

/** Setting one aside, with why where the member wants to say. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function settingAside(view: CalculationView, held: Held): View {
  const { memory, remember } = view;
  const { id } = held;
  const isDone = decidedOf(memory, held) !== null;
  const why = `aside-${id}`;
  return form(
    isDone
      ? null
      : field({
          name: why,
          label: "screen.calculation.aside-why",
          help: "screen.calculation.aside-help",
          takes: "line",
          ownWords: true,
        }),
    layout(
      "acts",
      act(OPS.setAsideAnalysisProposal, {
        key: id,
        reason: "own",
        args: ({ typed }) =>
          isDone
            ? { missing: "screen.calculation.proposal-decided" }
            : ({ proposal: id, reason: typed(why).trim() || null } as never),
        then: () =>
          remember({
            ...decided(view, held, "aside"),
            ...(memory.proposal?.id === id && { proposal: null }),
          }),
      }),
    ),
  );
}

/** The form in which one is changed before it is taken up. */
function changing(view: CalculationView, held: Held): View {
  const { proposal } = held;
  if ("recipe" in proposal) {
    const { recipe } = proposal;
    const changed = (given: Given): Content => {
      const asked = askedFor(view, { proposed: recipe }, given);
      if ("missing" in asked) return { missing: asked.missing };
      const { question, terms, period, kind, inputs, recipe: steps } = asked;
      return { content: { recipe: { question, terms, period, kind, inputs, recipe: steps } } as unknown as Proposal };
    };
    return workOut(view, { proposed: recipe }, NO_NAMES, layout("acts", takingUp(view, held, changed)));
  }
  if ("types" in proposal) return changingTypes(view, held, proposal.types);
  return "structure" in proposal
    ? changingStructure(view, held, proposal.structure)
    : changingWords(view, held, proposal.lint);
}

function changingTypes(view: CalculationView, held: Held, { table, columns }: Part<"types">): View {
  const asIs = { value: "", words: said("screen.calculation.as-proposed") };
  return form(
    ...columns.map(({ name, unit }, nth) =>
      subsection(
        { key: "screen.calculation.column", values: { name } },
        menu(at(view, `type-${nth}`), "screen.calculation.type", [
          asIs,
          ...Object.entries(TYPES).map(([value, words]) => ({ value, words: said(words) })),
        ]),
        line(view, `unit-${nth}`, "screen.calculation.unit", "screen.calculation.unit-help", false, unit ?? ""),
        menu(at(view, `locale-${nth}`), "screen.calculation.locale", [
          asIs,
          ...(["decimal_point", "decimal_comma"] as const).map((value) => ({
            value,
            words: said(codeWord("analysis", value)),
          })),
        ]),
        // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
        menu(
          at(view, `contacts-${nth}`),
          "screen.calculation.contacts",
          [{ value: "not_personal", words: said(codeWord("analysis", "not_personal")) }],
          "screen.calculation.contacts-help",
        ),
      ),
    ),
    layout(
      "acts",
      takingUp(view, held, ({ typed, chosen }) => ({
        content: {
          types: {
            table,
            columns: columns.map((column, nth) => ({
              ...column,
              type: (chosen(at(view, `type-${nth}`)) || column.type) as typeof column.type,
              unit: typed(at(view, `unit-${nth}`)).trim() || null,
              locale: (chosen(at(view, `locale-${nth}`)) || column.locale) as typeof column.locale,
              ...(chosen(at(view, `contacts-${nth}`)) === "not_personal" && { contacts: "not_personal" as const }),
            })),
          },
        },
      })),
    ),
  );
}

function changingStructure(view: CalculationView, held: Held, structure: Part<"structure">): View {
  const { extent, header } = structure;
  const names = at(view, "header");
  const place = "sheet" in extent ? extent : { sheet: "", range: null };
  return form(
    line(view, "sheet", "screen.calculation.sheet", "screen.calculation.sheet-help", false, place.sheet),
    line(view, "range", "screen.calculation.range", "screen.calculation.range-help", false, place.range ?? ""),
    field({
      name: names,
      label: "screen.calculation.columns",
      help: "screen.calculation.columns-help",
      takes: "lines",
      starts: header.join("\n"),
    }),
    layout(
      "acts",
      takingUp(view, held, ({ typed }) => {
        const [sheet, range] = [typed(at(view, "sheet")).trim(), typed(at(view, "range")).trim()];
        // Cells with no sheet name nothing: read without them, the table would be another than was asked for.
        if (sheet === "" && range !== "") return { missing: "screen.calculation.sheet-needed" };
        const called_ = typed(names)
          .split("\n")
          .map((one) => one.trim())
          .filter(Boolean);
        if (called_.length === 0) return { missing: "screen.calculation.columns-needed" };
        const read =
          sheet !== "" ? { sheet, range: range || null } : "whole" in extent ? extent : ({ whole: "file" } as const);
        return { content: { structure: { ...structure, extent: read, header: called_ } } };
      }),
    ),
  );
}

function changingWords(view: CalculationView, held: Held, lint: Part<"lint">): View {
  const [words, own] = [at(view, "words"), at(view, "own")];
  return form(
    field({
      name: words,
      label: "screen.calculation.lint-note",
      takes: "lines",
      ownWords: true,
      starts: lint.words,
    }),
    field({
      name: own,
      label: "screen.calculation.own-words",
      takes: { any: [{ value: "own", words: said("screen.calculation.own-words-yes") }] },
    }),
    layout(
      "acts",
      takingUp(view, held, ({ typed, ticked }) => {
        const note_ = typed(words).trim();
        return note_ === ""
          ? { missing: "screen.calculation.lint-note-needed" }
          : { content: { lint: { ...lint, words: note_ } }, own: ticked(own).length > 0 };
      }),
    ),
  );
}

// ---- all of them ----

/** What it is, whole, its first part naming it. */
function whatIsProposed(proposal: Proposal, more: More): readonly ViewPart[] {
  if ("recipe" in proposal) return recipeSaid(proposal.recipe);
  if ("types" in proposal) return typesSaid(proposal.types);
  return "structure" in proposal ? structureSaid(proposal.structure, more) : lintSaid(proposal.lint, more);
}
const isChanging = ({ memory }: CalculationView, { id }: Held): boolean => memory.proposal?.id === id;
/** The way to the form in which one is changed, and back. */
function openingChange(view: CalculationView, held: Held): ViewPart {
  const { memory, remember } = view;
  const isOpen = isChanging(view, held);
  return !view.offers(OPS.acceptAnalysisProposal)
    ? null
    : press({
        key: `change-${held.id}`,
        label: isOpen ? "screen.calculation.change-close" : "screen.calculation.change-open",
        means: isOpen ? "screen.calculation.change-close-means" : "screen.calculation.change-open-means",
        tone: "quiet",
        does: () => remember({ ...cleared(memory), form: "", proposal: isOpen ? null : held }),
      });
}
const proposedWhen = ({ at: when }: Held): View =>
  together(said("screen.calculation.proposed-on"), gapless, moment(when));

/** One proposal: what it is, whose it is, and what the member can do with it. Once decided here, only what became of it. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function proposedRow(view: CalculationView, held: Held, read: More): View {
  const { id, proposal, by, machine } = held;
  const { how = null, more = read } = decidedOf(view.memory, held) ?? {};
  const acts =
    how === "aside"
      ? null
      : layout(
          "acts",
          // It stays beside its open form, so that a refusal which opened that is still read.
          how === "changed" ? null : takingUp(view, held, null),
          // Once taken up with changes, the act stays for its receipt, and its form goes.
          how === "changed" ? takingUp(view, held, () => ({ missing: "screen.calculation.proposal-decided" })) : null,
          how !== null ? null : openingChange(view, held),
        );
  const body = [
    ...whatIsProposed(proposal, more),
    how === null ? note(makes(proposal)) : null,
    acts,
    how !== null || !isChanging(view, held) ? null : changing(view, held),
    (how !== null && how !== "aside") || !view.offers(OPS.setAsideAnalysisProposal)
      ? null
      : fold(`aside-${id}`, "screen.calculation.aside", settingAside(view, held)),
  ];
  return machine
    ? machineWork(proposedWhen(held), ...body)
    : layout("box", ...body, layout("small", inLine(proposedWhen(held), called(by))));
}

/** Those that members set aside, apart, each whole and to be taken up as an open one is; `null` for none. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function asideHere(view: CalculationView): View | null {
  const { readings, memory, remember } = view;
  const read: Reading<ProposedRead> = atTimes(readings.proposedAside) ?? { is: "waiting" };
  const { given, more } = read.is === "read" ? read.value : { given: { items: [], next: null }, more: {} };
  const ways = pager("proposed-aside", memory.turnedAside, given.next, (turnedAside) =>
    // One set aside here would stand again where it waited, once it is on another page of them.
    remember({ ...cleared(memory), form: "", ...noneDecided(memory), turnedAside }),
  );
  return setAside(
    "proposed",
    given.items.map((held) => {
      const { id, proposal, by, machine, aside, taken: since } = held;
      const [words = null, ...rest] = whatIsProposed(proposal, more);
      return {
        key: id,
        ...(machine && { mark: origin({ by: "machine" }) }),
        words,
        by: aside === undefined ? null : { who: called(aside.by), at: aside.at },
        reason: aside?.reason ?? null,
        says: layout("stack", ...rest, layout("small", inLine(proposedWhen(held), machine ? null : called(by)))),
        ...(since !== undefined && { taken: { by: called(since.by), at: since.at } }),
        act: layout(
          "stack",
          note(makes(proposal)),
          layout("acts", takingUp(view, held, null), isDecided(memory, held) ? null : openingChange(view, held)),
          isDecided(memory, held) || !isChanging(view, held) ? null : changing(view, held),
        ),
      };
    }),
    {
      rest:
        read.is === "refused" || read.is === "unreached"
          ? state(read, () => null)
          : ways === null
            ? null
            : layout("stack", layout("small", said("screen.shell.aside-more")), ways),
    },
  );
}

/** All that waits for the member, and at the foot what was set aside. Nothing is said of any other, nor how many there
 *  are: the op doesn't tell it. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export function proposedOn(view: CalculationView): View {
  const { readings, memory, remember } = view;
  const asides = atTimes(readings.proposedAside);
  const apart = new Set(asides?.is === "read" ? asides.value.given.items.map(({ id }) => id) : []);
  // One set aside here stands where it waited, for its receipt, until it is told among those set aside; one taken up from
  // among them is told there alone.
  const decidedHere = allDecided(memory).filter(({ id, aside }) => aside === undefined && !apart.has(id));
  return section(
    "screen.calculation.proposed",
    together(
      state(
        atTimes(readings.proposed) ?? { is: "waiting" },
        ({ given: { items, next }, more }) => {
          const listed = new Set(items.map(({ id }) => id));
          const all = [...items.filter(({ id }) => !apart.has(id)), ...decidedHere.filter(({ id }) => !listed.has(id))];
          return together(
            ...all.sort((one, other) => one.at.localeCompare(other.at)).map((held) => proposedRow(view, held, more)),
            pager("proposed", memory.turnedProposed, next, (turnedProposed) =>
              remember({ ...cleared(memory), form: "", ...noneDecided(memory), turnedProposed }),
            ),
          );
        },
        {
          none: ({ given: { items } }) =>
            items.length === 0 && memory.turnedProposed.length === 0 && decidedHere.length === 0,
          empty: note("screen.calculation.proposed-none"),
        },
      ),
      // Not lost with the open ones where those can't be read.
      asideHere(view),
    ),
  );
}
