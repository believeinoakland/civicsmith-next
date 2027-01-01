// What a member does about two things that contradict each other: says how they differ, or that one is wrong; takes it up
// as a question, and concludes that; dismisses a lead; reopens what was done; and asks the other projects. The machine
// may name in which respects two sides differ, with its reason, and nothing more.

import { codeWord } from "@civicsmith/edge-words";
import type { SideAsked } from "@civicsmith/slice-contradiction";
import type { TurnedOut } from "@civicsmith/slice-contradiction-acts";
import type { TargetLimited } from "@civicsmith/slice-question-reading";
import { type Chosen, personsToTick } from "@civicsmith/ui-apart";
import {
  type Arguments,
  act,
  askedHere,
  type Choice,
  called,
  explained,
  type FieldOptions,
  field,
  form,
  type Given,
  layout,
  list,
  type Missing,
  machineWork,
  moment,
  origin,
  type Phrase,
  paragraph,
  type RefusalCame,
  said,
  section,
  setAside,
  state,
  strong,
  subsection,
  thing,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { passageField, passageIn, quoteOf } from "./citing.ts";
import { type Candidate, standingsIn, type TensionView } from "./contradiction.ts";
import { type Answer, OPS } from "./ops.ts";
import { asText, isProject, line, projectNamed, sentences, space, statedBy, turning } from "./parts.ts";
import { asDocuments, chosenFor, finder } from "./picking.ts";
import type { With } from "./seen.ts";
import { asking, betweenProjects } from "./unseen.ts";

type Respect = NonNullable<Candidate["difference"]>["respects"][number]["respect"];
/** The respects offered for two sides (`RESPECTS` of `slice/contradiction-acts`): one list for two projects' conclusions, one
 *  for any other. The tests hold them to the owner's. */
// canon:pqp298 — A tension mark opens a short clarifier
export const RESPECTS_OFFERED = {
  assertions: [
    "subject",
    "time_or_occasion",
    "scope",
    "meaning",
    "observer_or_method",
    "precision",
    "standing",
    "applicability",
  ],
  conclusions: ["scope", "time_or_occasion", "standard", "evidence", "weighing"],
} as const satisfies Readonly<Record<string, readonly Respect[]>>;
const respectsFor = ({ a, b }: Candidate): readonly Respect[] =>
  "conclusion" in a.side && "conclusion" in b.side ? RESPECTS_OFFERED.conclusions : RESPECTS_OFFERED.assertions;

const lines = (name: string, label: Phrase, help?: FieldOptions["help"]): View =>
  field({ name, label, ...(help !== undefined && { help }), takes: "lines", ownWords: true });
const short = (name: string, label: Phrase): View =>
  field({ name, label, help: "screen.document.optional", takes: "line", ownWords: true });
const worded = <Code extends string>(codes: readonly Code[], word: (code: Code) => Phrase): readonly Choice[] =>
  codes.map((value) => ({ value, words: said(word(value)) }));
const WHICH: readonly Choice[] = [
  { value: "a", words: said("screen.contradiction.first") },
  { value: "b", words: said("screen.contradiction.second") },
];
const sideOf = (value: string | null): "a" | "b" | null => (value === "a" || value === "b" ? value : null);
const orNull = (text: string): string | null => text.trim() || null;

/** What an act on a conflict does for good, though its op doesn't everywhere: the first opens it to everybody who sees
 *  both sides, and taking what is recommended may open the recommendation to them. */
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
const opensForGood = ({ firstActOpens }: Pick<Candidate, "firstActOpens">): readonly Phrase[] =>
  firstActOpens ? ["screen.contradictions.first-act"] : [];
const takingOpensToo = (one: Candidate, { ticked }: Given): readonly Phrase[] => [
  ...opensForGood(one),
  ...([...one.recommended, ...one.setAside].some(
    ({ proposal, takingOpens }) => takingOpens && ticked(`accept-${proposal}`).length > 0,
  )
    ? (["screen.contradictions.taking-opens"] as const)
    : []),
];

/** The place of taking up among what was refused for resting on something limited: no version is so named, since none has
 *  a blank name. */
const TAKING_UP = "";
/** The code of the refusal that the member's word clears. What rests on a limited question is refused by another
 *  (`rests_on_limited`), which nothing they say clears. */
const CLEARED: TargetLimited = "target_limited";
const limitedField = (what: string): string => `limited-${what}`;
/** Saying that something limited is cited all the same, asked only once the act was refused for want of it, since the act
 *  alone can tell for everything that may be cited. */
// canon:cvxbqn — Informing once, at the act, is respect
const citedAllTheSame = ({ memory }: TensionView, what: string, label: Phrase): View | null =>
  memory.refusedLimited.includes(what)
    ? field({
        name: limitedField(what),
        label,
        takes: { any: [{ value: "yes", words: said("screen.document.limited-cite-yes") }] },
        choices: "plain",
      })
    : null;
const citesLimited = (what: string, { ticked }: Given): boolean => ticked(limitedField(what)).includes("yes");
const askOfLimited =
  ({ memory, remember }: TensionView, what: string) =>
  ({ code }: RefusalCame): void => {
    if (code === CLEARED && !memory.refusedLimited.includes(what))
      remember({ refusedLimited: [...memory.refusedLimited, what] });
  };

// ---- in which respects they differ ----

type Recommended = Candidate["recommended"][number];
const respectsNamed = (respects: Recommended["respects"]): View =>
  list(
    respects.map(({ respect, reason }) =>
      sentences(strong(said(codeWord("contradiction", respect))), explained(reason)),
    ),
  );
/** The ticks by which a member takes respects from a recommendation. */
const acceptField = (proposal: string, respects: Recommended["respects"]): View =>
  field({
    name: `accept-${proposal}`,
    label: "screen.contradiction.accept",
    takes: {
      any: worded(
        respects.map(({ respect }) => respect),
        (one) => codeWord("contradiction", one),
      ),
    },
    choices: "plain",
  });

/** The recommendations that members set aside, apart. While the page asks how the two differ a respect is taken from one
 *  by its tick, as from an open one. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const recommendedAside = (one: Candidate): View | null =>
  setAside(
    "recommended",
    one.setAside.map(({ proposal, respects, aside, taken }) => ({
      key: proposal,
      mark: origin({ by: "machine" }),
      words: respectsNamed(respects),
      by: { who: called(String(aside.by)), at: aside.at },
      reason: aside.reason,
      ...(taken !== undefined && { taken: { by: called(String(taken.by)), at: taken.at } }),
      ...(asksToDiffer(one) && { act: acceptField(proposal, respects) }),
    })),
  );

/** What the machine recommends, shown first with its reason. It is never chosen for the member: they take it by ticking
 *  the same respect and saying that they go by it. */
// canon:zq94g3 — Accept the machine's recommendation in one attributed act
function recommended({ offers }: TensionView, one: Candidate): View | null {
  const { recommended: all } = one;
  if (all.length === 0) return null;
  return together(
    ...all.map(({ proposal, respects, at }) =>
      machineWork(
        together(said("screen.contradiction.recommended-on"), space, moment(at)),
        respectsNamed(respects),
        acceptField(proposal, respects),
        offers(OPS.setAsideRecommendation)
          ? act(OPS.setAsideRecommendation, {
              key: proposal,
              tone: "quiet",
              reason: "asked",
              forGood: () => opensForGood(one),
              args: ({ reason }) => ({ proposal, reason: orNull(reason) }),
            })
          : null,
      ),
    ),
  );
}

/** The respects a member ticked, each with the recommendation they took it from, one set aside too. */
function respectsGiven({ recommended: open, setAside: aside }: Candidate, { ticked }: Given) {
  const taken = new Map<string, string>(
    [...open, ...aside].flatMap(({ proposal }) =>
      ticked(`accept-${proposal}`).map((respect) => [respect, proposal] as const),
    ),
  );
  return [...new Set([...taken.keys(), ...ticked("respects")])].map((respect) => ({
    respect: respect as Respect,
    accepted: taken.get(respect) ?? null,
  }));
}

const respectField = (candidate: Candidate): View =>
  field({
    name: "respects",
    label: "screen.contradiction.they-differ",
    takes: { any: worded(respectsFor(candidate), (one) => codeWord("contradiction", one)) },
    choices: "plain",
  });

/** The fields for a passage of a document that shows a difference, and for what it shows; of each document their own. */
const showingFields = (document: string) =>
  ({ passage: `shown-passage-${document}`, respects: `shown-respects-${document}` }) as const;
/** What a reason or a passage shows, of the respects it may show. */
const showsField = (name: string, respects: readonly Respect[]): View =>
  field({
    name,
    label: "screen.contradiction.this-shows",
    takes: { any: worded(respects, (one) => codeWord("contradiction", one)) },
    choices: "plain",
  });

/** What shows the difference: what the documents themselves state, or a marked passage of a document. */
function whatShows(view: TensionView, one: Candidate): View {
  const { facts } = one;
  const { memory, remember } = view;
  const stated = facts.filter(({ same }) => same === false);
  const document = chosenFor(view.memory, "shows");
  return layout(
    "stack",
    stated.length === 0
      ? null
      : field({
          name: "shown-by",
          label: "screen.contradiction.what-shows",
          takes: {
            any: worded(
              stated.map(({ what }) => what),
              (one) => codeWord("contradiction.respect-fact.what", one),
            ),
          },
          choices: "plain",
        }),
    finder(view, {
      name: "shows",
      label: "screen.contradiction.passage-shows",
      found: view.readings.found,
      offers: asDocuments,
    }),
    document === null
      ? null
      : together(
          passageField({
            name: showingFields(document.id).passage,
            label: "screen.contradiction.which-passage",
            read: view.readings.showing,
            turned: memory.showing[document.id] ?? [],
            turn: (to) => remember({ showing: { ...memory.showing, [document.id]: to } }),
          }),
          showsField(showingFields(document.id).respects, respectsFor(one)),
        ),
  );
}

/** What was named to show the difference, by the respect it was named for, or what is missing. Nothing named is left out
 *  unsaid: what shows a respect the member didn't say the two differ in is asked about. */
function showings(view: TensionView, { facts }: Candidate, { ticked, chosen }: Given, respects: readonly Respect[]) {
  const missing = (phrase: Phrase): Missing => ({ missing: phrase });
  const document = chosenFor(view.memory, "shows");
  const names = showingFields(document?.id ?? "");
  const piece = document === null ? undefined : passageIn(view.readings.showing, chosen(names.passage));
  const passageFor = document === null ? [] : ticked(names.respects);
  const stated = facts.filter(({ what }) => ticked("shown-by").includes(what));
  if (piece === undefined && passageFor.length > 0) return missing("screen.contradiction.which-passage-needed");
  if (piece !== undefined && passageFor.length === 0) return missing("screen.contradiction.this-shows-needed");
  if (![...passageFor, ...stated.map(({ respect }) => respect)].every((one) => respects.some((each) => each === one)))
    return missing("screen.contradiction.shows-another");
  return (respect: Respect) => [
    ...stated.filter((one) => one.respect === respect).map(({ what }) => ({ fact: what })),
    ...(piece === undefined || !passageFor.includes(respect)
      ? []
      : [{ passage: { document: piece.document, place: piece.place } }]),
  ];
}

// canon:1xtnq0 — Resolve a conflict inline: say how two things differ, or which is wrong
function sayDiffer(view: TensionView, one: Candidate): View {
  const { candidate } = one;
  return section(
    "screen.contradiction.differ",
    together(
      recommended(view, one),
      recommendedAside(one),
      form(
        respectField(one),
        lines("differ-words", "screen.contradiction.differ-words", "screen.contradiction.differ-words-help"),
        short("said-a", "screen.contradiction.holds-first"),
        short("said-b", "screen.contradiction.holds-second"),
        whatShows(view, one),
        layout("note", said("screen.contradiction.differ-says")),
        act(OPS.sayHowTheyDiffer, {
          tone: "primary",
          reason: "own",
          forGood: (given) => takingOpensToo(one, given),
          args: (given) => {
            const respects = respectsGiven(one, given);
            const words = orNull(given.typed("differ-words"));
            if (respects.length === 0) return { missing: "screen.contradiction.respects-needed" };
            // One's own words may be left out only where every respect was taken from a recommendation.
            if (words === null && respects.some(({ accepted }) => accepted === null))
              return { missing: "screen.contradiction.differ-words-needed" };
            const shown = showings(
              view,
              one,
              given,
              respects.map(({ respect }) => respect),
            );
            if (typeof shown !== "function") return shown;
            return {
              candidate,
              respects: respects.map((each) => ({ ...each, shownBy: shown(each.respect) })),
              words,
              said: { a: orNull(given.typed("said-a")), b: orNull(given.typed("said-b")) },
            };
          },
        }),
      ),
      one.recommended.length === 0 ? act(OPS.askForRespects, { tone: "quiet", args: () => ({ candidate }) }) : null,
      askedHere(view, ["respects"]),
    ),
    { means: "screen.contradiction.differ-means" },
  );
}

const sayWrong = (one: Candidate): View =>
  section(
    "screen.contradiction.wrong",
    form(
      field({ name: "wrong", label: "screen.contradiction.which-wrong", takes: { one: WHICH }, choices: "plain" }),
      lines("wrong-why", "screen.contradiction.why-wrong", "screen.contradiction.why-wrong-help"),
      layout("note", said("screen.contradiction.wrong-says")),
      act(OPS.sayOneIsWrong, {
        reason: "own",
        forGood: () => opensForGood(one),
        args: ({ chosen, typed }) => {
          const [wrong, reason] = [sideOf(chosen("wrong")), typed("wrong-why").trim()];
          if (wrong === null) return { missing: "screen.contradiction.which-wrong-needed" };
          return reason === ""
            ? { missing: "screen.contradiction.why-wrong-needed" }
            : { candidate: one.candidate, wrong, reason };
        },
      }),
    ),
  );

/** Two projects' conclusions between which a member finds nothing that lets both stand. */
const nothingExplains = (one: Candidate): View =>
  section(
    "screen.contradiction.nothing-explains",
    together(
      layout("note", said("screen.contradiction.nothing-explains-says")),
      act(OPS.sayNoDifference, {
        forGood: () => opensForGood(one),
        args: ({ reason }) => ({ candidate: one.candidate, reason }),
      }),
    ),
  );

// ---- a lead, dismissed ----

const DISMISSED = ["same_fact", "not_same_matter", "real_not_pursued"] as const;
/** Whether both sides are what the team itself holds: a claim of a question, or a project's conclusion. */
const bothHeld = ({ a, b }: Candidate): boolean => [a, b].every(({ side }) => "claim" in side || "conclusion" in side);

/** Dismissing a lead. That it is real and not followed up is no reason between two things the team itself holds. */
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
function dismissing(one: Candidate): View {
  const { candidate } = one;
  const reasons = DISMISSED.filter((as) => as !== "real_not_pursued" || !bothHeld(one));
  return section(
    "screen.contradiction.dismiss",
    form(
      field({
        name: "dismiss-as",
        label: "screen.contradiction.dismiss-why",
        takes: { one: worded(reasons, (as) => codeWord("contradiction", as)) },
        choices: "plain",
      }),
      lines("dismiss-words", "screen.contradiction.dismiss-words", "screen.document.optional"),
      layout("note", said("screen.contradiction.dismiss-says")),
      act(OPS.dismissLead, {
        reason: "own",
        forGood: () => opensForGood(one),
        args: ({ chosen, typed }) => {
          const as = reasons.find((each) => each === chosen("dismiss-as"));
          return as === undefined
            ? { missing: "screen.contradiction.dismiss-why-needed" }
            : { candidate, as, words: orNull(typed("dismiss-words")) };
        },
      }),
    ),
  );
}

/** A side as an op is given it. */
const asAsked = ({ side }: Candidate["a"]): Arguments<SideAsked> =>
  "conclusion" in side
    ? { conclusion: { question: asText(side.conclusion.question), project: asText(side.conclusion.project) } }
    : (side as unknown as Arguments<SideAsked>);
/** Saying of a lead between two things the team holds that the two do contradict each other, which makes it one the team
 *  has to settle. */
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
const doContradict = (view: TensionView, one: Candidate): View | null =>
  view.offers(OPS.flagCandidate)
    ? section(
        "screen.contradiction.do-contradict",
        form(
          layout("note", said("screen.contradiction.do-contradict-says")),
          act(OPS.flagCandidate, {
            label: "screen.contradiction.do-contradict-act",
            forGood: () => opensForGood(one),
            args: ({ reason }) => ({ a: asAsked(one.a), b: asAsked(one.b), reason }),
          }),
        ),
      )
    : null;

// ---- a question of it ----

/** The names of the persons a question may not name unsaid, as they are ticked beside the question's field. */
const personsField = (question: string): string => `persons-${question}`;
type Named = With<Answer<"personsNamed">, Chosen>;
/** Saying of each person in no public role whom a question names that they are meant; nothing where it names none. */
// canon:b2hfhj — There is one entity per person across every role and every source
function meantField(question: string, named: Named): View | null {
  const { choices, more } = personsToTick(named);
  return choices.length === 0
    ? null
    : together(
        field({
          name: personsField(question),
          label: "screen.contradiction.names-persons",
          help: "screen.contradiction.names-persons-help",
          takes: { any: choices },
          choices: "plain",
        }),
        more === null ? null : layout("small", more),
      );
}
/** Those of them the member ticked. */
const meantOf = (question: string, { given: { persons } }: Named, { ticked }: Given): readonly string[] =>
  persons.map(({ person }) => String(person)).filter((one) => ticked(personsField(question)).includes(one));
/** Writing a question, one line, and saying of each person in no public role whom it names that they are meant. */
// canon:cvxbqn — Informing once, at the act, is respect
function questionField(
  { memory, remember, readings }: TensionView,
  name: string,
  label: Phrase,
  help?: FieldOptions["help"],
): View {
  return together(
    field({
      name,
      label,
      ...(help !== undefined && { help }),
      takes: "line",
      ownWords: true,
      paused: (value) => remember({ asked: value.trim() === "" ? null : { field: name, words: value.trim() } }),
    }),
    memory.asked?.field !== name ? null : state(readings.persons, (named) => meantField(name, named)),
  );
}
/** The persons the member said they mean to name, of those the question names as it stands. */
const personsMeant = ({ memory, readings: { persons } }: TensionView, name: string, given: Given): readonly string[] =>
  memory.asked?.field === name && persons.is === "read" ? meantOf(name, persons.value, given) : [];

/** Taking it up, which is where a member goes who finds that the two do contradict each other, or can't tell. */
// canon:pqp298 — A tension mark opens a short clarifier
function takingUp(view: TensionView, one: Candidate): View {
  const { candidate } = one;
  const { within } = view.address;
  return section(
    "screen.contradiction.take-up",
    form(
      layout("small", said("screen.contradiction.take-up-says")),
      questionField(view, "question", "screen.contradiction.question", "screen.contradiction.question-help"),
      field({
        name: "around",
        label: "screen.contradiction.around",
        help: "screen.contradiction.around-help",
        takes: { one: WHICH },
        choices: "plain",
      }),
      citedAllTheSame(view, TAKING_UP, "screen.contradiction.limited"),
      act(OPS.takeUpCandidate, {
        forGood: () => opensForGood(one),
        refused: askOfLimited(view, TAKING_UP),
        args: (given) => {
          const { typed, chosen } = given;
          const [words, around] = [typed("question").trim(), sideOf(chosen("around"))];
          if (words === "") return { missing: "screen.contradiction.question-needed" };
          return around === null
            ? { missing: "screen.contradiction.around-needed" }
            : {
                candidate,
                around,
                words,
                drafted: null,
                project: within !== null && isProject(within) ? within : null,
                about: [],
                acknowledged: personsMeant(view, "question", given),
                limited: citesLimited(TAKING_UP, given),
              };
        },
      }),
    ),
  );
}

/** The working view of the question: each respect in which the two may differ, and how far anybody looked into it. */
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
function assumptions(view: TensionView, question: string): View {
  const { looked } = view.readings;
  return section(
    "screen.contradiction.assumptions",
    state(looked, ({ each: [read] }) =>
      read === undefined
        ? null
        : state(read, ({ respects }) =>
            together(
              ...respects.map(({ respect, recommended: by, said: told, explored }) =>
                layout(
                  "box",
                  strong(said(codeWord("contradiction", respect))),
                  by.length === 0 && told === null && explored.length === 0
                    ? layout("small", said("screen.contradiction.nobody-looked"))
                    : null,
                  ...by.map(({ reason }) =>
                    machineWork(said("screen.contradiction.recommended"), paragraph(explained(reason))),
                  ),
                  told === null
                    ? null
                    : paragraph(
                        said({ key: "screen.contradiction.member-said", values: { member: told.by } }),
                        space,
                        said(told.shown ? "screen.contradiction.is-shown" : "screen.contradiction.not-shown"),
                      ),
                  ...explored.map(({ question: id, state: stands, words, claim }) =>
                    paragraph(
                      line(
                        thing({
                          kind: "question",
                          id,
                          name: written(claim ?? words),
                          card: [said("screen.document.question-card")],
                        }),
                        said(codeWord("inquiry", stands)),
                      ),
                    ),
                  ),
                  exploring(view, question, respect),
                ),
              ),
            ),
          ),
    ),
    { means: "screen.contradiction.assumptions-means" },
  );
}
function exploring(view: TensionView, question: string, respect: Respect): View | null {
  const { within } = view.address;
  if (!view.offers(OPS.exploreRespect)) return null;
  const name = `explore-${respect}`;
  return form(
    questionField(view, name, "screen.contradiction.explore"),
    act(OPS.exploreRespect, {
      key: respect,
      tone: "quiet",
      args: (given) => {
        const words = given.typed(name).trim();
        return words === ""
          ? { missing: "screen.contradiction.question-needed" }
          : {
              question,
              respect,
              words,
              drafted: null,
              project: within !== null && isProject(within) ? within : null,
              about: [],
              acknowledged: personsMeant(view, name, given),
            };
      },
    }),
  );
}

// ---- concluding it ----

const RULES = ["higher", "later", "specific", "harmonized"] as const;
/** What a contradiction can turn out to be, as a member is offered it. That there is a newer figure or text is no error,
 *  but a way to differ, as the help beside these says. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
const KINDS = [
  "differ",
  "misquoted",
  "misread",
  "wrong_otherwise",
  "two_opinions",
  "reversal",
  "obligation_against_act",
  "conflict_of_norms",
  "irreconcilable",
] as const;
type Kind = (typeof KINDS)[number];
const kindWord = (kind: Kind): Phrase =>
  kind === "wrong_otherwise" ? "screen.contradiction.wrong-otherwise" : codeWord("contradiction-acts", kind);

/** The accepted versions on the page of them that is shown, those that nobody can conclude on for their words too. */
const acceptedOn = ({ readings: { versions } }: TensionView) => {
  const read = versions.is === "read" ? versions.value.each[0] : undefined;
  return read?.is === "read" ? read.value.items.filter(({ state: stands }) => stands === "accepted") : [];
};

type Accepted = ReturnType<typeof acceptedOn>;
/** The versions that nobody can conclude on as they are worded, each with those words, and the way to its question, where
 *  another is written from it. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
const accusing = (versions: Accepted, question: string): View | null =>
  versions.length === 0
    ? null
    : layout(
        "note",
        ...versions.map(({ name, accuses }) =>
          layout(
            "small",
            strong(called(name)),
            space,
            said({
              key: "screen.contradiction.accuses",
              values: { words: [...new Set(accuses.map(({ words }) => `“${words}”`))].join(", ") },
            }),
          ),
        ),
        said("screen.contradiction.reword"),
        space,
        thing({
          kind: "question",
          id: question,
          name: said("screen.contradiction.its-question"),
          card: [said("screen.document.question-card")],
        }),
      );

const legField = (leg: string): string => `leg-${leg}`;
/** The respects that a side's own passage may show, since a source may say in that very place of when it speaks, or that
 *  its figure is preliminary. */
const SAID_IN_PLACE: readonly Respect[] = ["time_or_occasion", "standing"];
/** The legs of the version concluded on, each with the respects it may show: any that are offered, but for the two sides'
 *  own, and what rests on the same as one of those. */
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
function legsThatMayShow({ readings: { concludedOn, looked } }: TensionView, one: Candidate) {
  const read = concludedOn.is === "read" ? concludedOn.value.each[0] : undefined;
  const sides = looked.is === "read" ? looked.value.each[0] : undefined;
  if (read?.is !== "read" || sides?.is !== "read") return [];
  const { a, b } = sides.value.legs;
  const { legs } = read.value.basis;
  const targets = legs.filter(({ leg }) => leg === a || leg === b).map(({ target }) => JSON.stringify(target));
  const offered = respectsFor(one);
  return legs.map((each) => ({
    ...each,
    mayShow: targets.includes(JSON.stringify(each.target))
      ? offered.filter((respect) => SAID_IN_PLACE.includes(respect))
      : offered,
  }));
}

/** What of the version concluded on shows each difference, said of every leg by itself. */
const legsShowing = (view: TensionView, one: Candidate): View =>
  view.memory.version === null
    ? layout("small", said("screen.contradiction.version-first"))
    : state(view.readings.concludedOn, () => {
        const legs = legsThatMayShow(view, one);
        return legs.length === 0
          ? layout("small", said("screen.contradiction.nothing-shows"))
          : together(
              strong(said("screen.contradiction.what-shows")),
              ...legs.map(({ leg, note, target, mayShow }, at) =>
                layout(
                  "box",
                  paragraph(
                    line(
                      said({ key: "screen.contradiction.reason-number", values: { number: at + 1 } }),
                      "document" in target
                        ? statedBy(asText(target.document), "screen.document.a-document", standingsIn(view))
                        : null,
                      note === null ? null : written(quoteOf(note)),
                    ),
                  ),
                  showsField(legField(leg), mayShow),
                ),
              ),
            );
      });

/** The fields a kind asks for beside the conclusion itself. */
function forKind(view: TensionView, one: Candidate): View | null {
  const saidOfEach = together(
    short("concluded-a", "screen.contradiction.holds-first"),
    short("concluded-b", "screen.contradiction.holds-second"),
  );
  switch (view.memory.kind as Kind | null) {
    case null:
    case "reversal":
    case "irreconcilable":
      return null;
    case "differ":
      return together(respectField(one), legsShowing(view, one), saidOfEach);
    case "two_opinions":
      return saidOfEach;
    case "misquoted":
    case "misread":
    case "wrong_otherwise":
      return together(
        field({
          name: "concluded-wrong",
          label: "screen.contradiction.which-wrong",
          takes: { one: WHICH },
          choices: "plain",
        }),
        lines("concluded-why", "screen.contradiction.why-wrong", "screen.contradiction.why-wrong-help"),
      );
    case "obligation_against_act":
      return field({
        name: "obligation",
        label: "screen.contradiction.which-obligation",
        help: "screen.contradiction.which-obligation-help",
        takes: { one: WHICH },
        choices: "plain",
      });
    case "conflict_of_norms":
      return field({
        name: "reconciled",
        label: "screen.contradiction.reconciled",
        takes: {
          one: [
            ...worded(RULES, (rule) => codeWord("contradiction", rule)),
            { value: "none", words: said("screen.contradiction.not-reconciled") },
          ],
        },
        choices: "plain",
      });
  }
}

/** What it turned out to be, from what the member gave, or what is missing. */
function turnedOut(view: TensionView, kind: Kind | null, one: Candidate, given: Given): Missing | Arguments<TurnedOut> {
  const { chosen, typed, ticked } = given;
  const saidOfEach = { a: orNull(typed("concluded-a")), b: orNull(typed("concluded-b")) };
  switch (kind) {
    case null:
      return { missing: "screen.contradiction.kind-needed" };
    case "differ": {
      const respects = respectsGiven(one, given);
      const legs = legsThatMayShow(view, one).map(({ leg }) => ({ leg: String(leg), shows: ticked(legField(leg)) }));
      if (respects.length === 0) return { missing: "screen.contradiction.respects-needed" };
      if (legs.some(({ shows }) => shows.some((one) => !respects.some(({ respect }) => respect === one))))
        return { missing: "screen.contradiction.shows-another" };
      return {
        kind,
        respects: respects.map((each) => ({
          ...each,
          shownBy: legs.filter(({ shows }) => shows.includes(each.respect)).map(({ leg }) => leg),
        })),
        said: saidOfEach,
        wrongSubject: [],
      };
    }
    case "two_opinions":
      return { kind, said: saidOfEach };
    case "misquoted":
    case "misread":
    case "wrong_otherwise": {
      const [wrong, reason] = [sideOf(chosen("concluded-wrong")), typed("concluded-why").trim()];
      if (wrong === null) return { missing: "screen.contradiction.which-wrong-needed" };
      return reason === ""
        ? { missing: "screen.contradiction.why-wrong-needed" }
        : { kind: "corrected" as const, wrong, reason, error: kind === "wrong_otherwise" ? null : kind };
    }
    case "obligation_against_act": {
      const obligation = sideOf(chosen("obligation"));
      return obligation === null ? { missing: "screen.contradiction.which-obligation-needed" } : { kind, obligation };
    }
    case "conflict_of_norms": {
      const by = chosen("reconciled");
      return by === null
        ? { missing: "screen.contradiction.reconciled-needed" }
        : { kind, reconciledBy: RULES.find((rule) => rule === by) ?? null };
    }
    default:
      return { kind };
  }
}

/** The persons whom the question it became names, where concluding it is what asks it. */
const personsInIt = ({ readings: { personsInIt: read } }: TensionView): Named => {
  const asked = read?.is === "read" ? read.value.each[0] : undefined;
  const named = asked?.is === "read" ? asked.value.each[0] : undefined;
  return named?.is === "read" ? named.value : { given: { persons: [], truncated: false }, each: [] };
};

/** Concluding the question it became, which only this act does. */
// canon:8x26f7 — Two documents in tension
function concluding(view: TensionView, one: Candidate): View {
  const { memory, remember, readings } = view;
  return section(
    "screen.contradiction.conclude",
    state(readings.question, ({ each: [read] }) =>
      read === undefined
        ? null
        : state(read, ({ question, seen }) =>
            form(
              field({
                name: "kind",
                label: "screen.contradiction.turned-out",
                help: "screen.contradiction.turned-out-help",
                takes: { one: worded(KINDS, kindWord) },
                choices: "menu",
                atOnce: { stands: memory.kind ?? "", choose: (kind) => remember({ kind }) },
              }),
              state(readings.versions, ({ each: [versions] }) =>
                versions === undefined
                  ? null
                  : state(versions, ({ next }) => {
                      const all = acceptedOn(view);
                      const accepted = all.filter(({ accuses }) => accuses.length === 0);
                      const first = memory.versions.length === 0;
                      return together(
                        accepted.length > 0
                          ? field({
                              name: "version",
                              label: "screen.contradiction.version",
                              help: "screen.contradiction.version-help",
                              takes: {
                                one: accepted.map(({ name, claim }) => ({
                                  value: name,
                                  words: line(called(name), claim === null ? null : called(quoteOf(claim))),
                                })),
                              },
                              choices: "plain",
                              atOnce: {
                                stands: memory.version ?? "",
                                choose: (version) => remember({ version }),
                              },
                            })
                          : all.length > 0
                            ? null
                            : layout(
                                "note",
                                said(
                                  next === null && first
                                    ? "screen.contradiction.no-version"
                                    : "screen.contradiction.no-version-on-page",
                                ),
                              ),
                        accusing(
                          all.filter(({ accuses }) => accuses.length > 0),
                          asText(question),
                        ),
                        turning("versions", memory.versions, next, (to) => remember({ versions: to })),
                      );
                    }),
              ),
              forKind(view, one),
              lines("falsifier", "screen.contradiction.falsifier", "screen.contradiction.falsifier-help"),
              field({
                name: "no-falsifier",
                label: "screen.contradiction.or",
                takes: { any: [{ value: "none", words: said("screen.contradiction.no-falsifier") }] },
                choices: "plain",
              }),
              meantField("concluded", personsInIt(view)),
              memory.version === null
                ? null
                : citedAllTheSame(view, memory.version, "screen.contradiction.version-limited"),
              layout("note", said("screen.contradiction.conclude-says")),
              act(OPS.concludeCandidate, {
                tone: "primary",
                reason: "none",
                forGood: (given) => (memory.kind === "differ" ? takingOpensToo(one, given) : opensForGood(one)),
                ...(memory.version !== null && { refused: askOfLimited(view, memory.version) }),
                args: (given) => {
                  const what = turnedOut(view, KINDS.find((kind) => kind === memory.kind) ?? null, one, given);
                  if ("missing" in what) return what;
                  const stated = given.typed("falsifier").trim();
                  const version = acceptedOn(view).find(
                    ({ name, accuses }) => name === memory.version && accuses.length === 0,
                  )?.name;
                  if (version === undefined) return { missing: "screen.contradiction.version-needed" };
                  if (stated === "" && !given.ticked("no-falsifier").includes("none"))
                    return { missing: "screen.contradiction.falsifier-needed" };
                  return {
                    question,
                    seen,
                    version,
                    falsifier: stated === "" ? { none: true as const } : { stated },
                    drafted: null,
                    acknowledged: meantOf("concluded", personsInIt(view), given),
                    limited: citesLimited(version, given),
                    turnedOut: what,
                  };
                },
                names: (item) => {
                  const person = personsInIt(view).given.persons.find((one) => String(one.person) === item);
                  return person === undefined
                    ? statedBy(item, "screen.document.a-document", standingsIn(view))
                    : called(person.label);
                },
              }),
            ),
          ),
    ),
    { means: "screen.contradiction.conclude-means" },
  );
}

// ---- the whole ----

/** Whether a member's act stands that a member may undo: one that settled it, or that made a lead or two projects' answers
 *  something the team has to settle, after which it stands open. */
function mayReopen({ state: stands, resolved, saidToConflict, weight, a, b }: Candidate): boolean {
  if (stands === "dismissed" || stands === "explained") return true;
  if (stands === "resolved") return resolved?.question === null;
  // Two projects' answers to one question are a duty only once a member found nothing that lets both stand.
  const oneQuestion =
    "conclusion" in a.side && "conclusion" in b.side && a.side.conclusion.question === b.side.conclusion.question;
  return stands === "open" && (saidToConflict !== null || (weight === "duty" && oneQuestion));
}

const isUndecided = ({ state: stands }: Candidate): boolean => stands === "open" || stands === "explained";
/** Whether the page asks how the two differ, and so has the button that asks for help with it. */
export const asksToDiffer = (one: Candidate): boolean => isUndecided(one) && one.weight !== "lead";

/** The acts that belong where the matter stands, for a member who sees both sides. */
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export function acts(view: TensionView, one: Candidate): View {
  const { candidate, weight, state: stands, takenUp, asking: projects } = one;
  const undecided = isUndecided(one);
  return together(
    asksToDiffer(one) ? sayDiffer(view, one) : null,
    undecided && weight === "duty" ? sayWrong(one) : null,
    undecided && weight === "plurality" ? nothingExplains(one) : null,
    undecided && weight === "lead" ? dismissing(one) : null,
    undecided && weight === "lead" && bothHeld(one) ? doContradict(view, one) : null,
    undecided ? takingUp(view, one) : null,
    stands === "taken_up" && takenUp !== null
      ? together(assumptions(view, takenUp.question), concluding(view, one))
      : null,
    mayReopen(one)
      ? section(
          "screen.contradiction.reopen",
          act(OPS.reopenCandidate, {
            forGood: () => opensForGood(one),
            args: ({ reason }) => ({ candidate, reason }),
          }),
        )
      : null,
    ...projects.map((each) =>
      subsection(
        "screen.contradiction.for-project",
        paragraph(projectNamed(each.project, standingsIn(view))),
        asking(view, candidate, each.project, each, opensForGood(one)),
        // What the projects said to each other is read for the one this was opened from.
        each.project === view.address.within ? betweenProjects(view, candidate, each.project, each, !undecided) : null,
      ),
    ),
  );
}
