// What a member does about two things that contradict each other: says how they differ, or that one is wrong; takes it up
// as a question, and concludes that; dismisses a lead; reopens what was done; and asks the other projects. The machine
// may name in which respects two sides differ, with its reason, and nothing more.

import { codeWord } from "@civicsmith/edge-words";
import type { TurnedOut } from "@civicsmith/slice-contradiction";
import {
  type Arguments,
  act,
  type Choice,
  called,
  type FieldOptions,
  field,
  form,
  type Given,
  layout,
  list,
  type Missing,
  machineWork,
  moment,
  type Phrase,
  paragraph,
  said,
  section,
  state,
  strong,
  subsection,
  thing,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { quoteOf } from "./citing.ts";
import type { Candidate, TensionView } from "./contradiction.ts";
import { projectNamed } from "./contradiction.ts";
import { OPS } from "./ops.ts";
import { isProject, line, placeOf, sentences, space } from "./parts.ts";
import { asDocuments, chosenFor, finder } from "./picking.ts";
import { asking, betweenProjects } from "./unseen.ts";

type Respect = NonNullable<Candidate["difference"]>["respects"][number]["respect"];
/** The respects offered for two sides (`RESPECTS` of `slice/contradiction`): one list for two projects' conclusions, one
 *  for any other. The tests hold them to the owner's. */
// canon:pqp298 — A tension mark opens a short clarifier
export const RESPECTS_OFFERED = {
  assertions: ["subject", "time_or_occasion", "scope", "meaning", "observer_or_method", "precision", "applicability"],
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

// ---- in which respects they differ ----

/** What the machine recommends, shown first with its reason. It is never chosen for the member: they take it by ticking
 *  the same respect and saying that they go by it. */
// canon:zq94g3 — Accept the machine's recommendation in one attributed act
function recommended({ offers }: TensionView, { recommended: all }: Candidate): View | null {
  if (all.length === 0) return null;
  return together(
    ...all.map(({ proposal, respects, at }) =>
      machineWork(
        together(said("screen.contradiction.recommended-on"), space, moment(at)),
        list(
          respects.map(({ respect, reason }) =>
            sentences(strong(said(codeWord("contradiction", respect))), written(reason)),
          ),
        ),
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
        }),
        offers(OPS.setAsideRecommendation)
          ? act(OPS.setAsideRecommendation, {
              key: proposal,
              tone: "quiet",
              reason: "asked",
              args: ({ reason }) => ({ proposal, reason: orNull(reason) }),
            })
          : null,
      ),
    ),
  );
}

/** The respects a member ticked, each with the recommendation they took it from. */
function respectsGiven({ recommended: all }: Candidate, { ticked }: Given) {
  const taken = new Map<string, string>(
    all.flatMap(({ proposal }) => ticked(`accept-${proposal}`).map((respect) => [respect, proposal] as const)),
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

/** What shows the difference: what the documents themselves state, or a marked passage of a document. */
function whatShows(view: TensionView, { facts }: Candidate): View {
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
              (one) => codeWord("contradiction", one),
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
      : state(view.readings.showing, ({ given: { items }, each }) =>
          items.length === 0
            ? layout("small", said("screen.document.mark-first"))
            : field({
                name: "shown-passage",
                label: "screen.contradiction.which-passage",
                takes: {
                  one: items.map(({ place }, at) => {
                    const read = each[at];
                    const words = read?.is === "read" ? read.value.text.words : null;
                    return {
                      value: String(at),
                      words: line(placeOf(place), words === null ? null : called(quoteOf(words))),
                    };
                  }),
                },
                choices: "menu",
              }),
        ),
  );
}

/** What was named to show a respect: a fact of the record for that respect alone, and a passage for each. */
function shownBy(view: TensionView, { facts }: Candidate, { ticked, chosen }: Given, respect: Respect) {
  const { showing } = view.readings;
  const at = chosen("shown-passage");
  const piece = at === null || showing.is !== "read" ? undefined : showing.value.given.items[Number(at)];
  return [
    ...facts
      .filter((one) => one.respect === respect && ticked("shown-by").includes(one.what))
      .map(({ what }) => ({ fact: what })),
    ...(piece === undefined ? [] : [{ passage: { document: piece.document, place: piece.place } }]),
  ];
}

// canon:1xtnq0 — Resolve a conflict inline: say how two things differ, or which is wrong
function sayDiffer(view: TensionView, one: Candidate): View {
  const { candidate } = one;
  return section(
    "screen.contradiction.differ",
    together(
      recommended(view, one),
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
          args: (given) => {
            const respects = respectsGiven(one, given);
            const words = orNull(given.typed("differ-words"));
            if (respects.length === 0) return { missing: "screen.contradiction.respects-needed" };
            // One's own words may be left out only where every respect was taken from a recommendation.
            if (words === null && respects.some(({ accepted }) => accepted === null))
              return { missing: "screen.contradiction.differ-words-needed" };
            return {
              candidate,
              respects: respects.map((each) => ({ ...each, shownBy: shownBy(view, one, given, each.respect) })),
              words,
              said: { a: orNull(given.typed("said-a")), b: orNull(given.typed("said-b")) },
            };
          },
        }),
      ),
      one.recommended.length === 0 ? act(OPS.askForRespects, { tone: "quiet", args: () => ({ candidate }) }) : null,
    ),
    { means: "screen.contradiction.differ-means" },
  );
}

const sayWrong = ({ candidate }: Candidate): View =>
  section(
    "screen.contradiction.wrong",
    form(
      field({ name: "wrong", label: "screen.contradiction.which-wrong", takes: { one: WHICH }, choices: "plain" }),
      lines("wrong-why", "screen.contradiction.why-wrong", "screen.contradiction.why-wrong-help"),
      layout("note", said("screen.contradiction.wrong-says")),
      act(OPS.sayOneIsWrong, {
        reason: "own",
        args: ({ chosen, typed }) => {
          const [wrong, reason] = [sideOf(chosen("wrong")), typed("wrong-why").trim()];
          if (wrong === null) return { missing: "screen.contradiction.which-wrong-needed" };
          return reason === "" ? { missing: "screen.contradiction.why-wrong-needed" } : { candidate, wrong, reason };
        },
      }),
    ),
  );

/** Two projects' conclusions between which a member finds nothing that lets both stand. */
const nothingExplains = ({ candidate }: Candidate): View =>
  section(
    "screen.contradiction.nothing-explains",
    together(
      layout("note", said("screen.contradiction.nothing-explains-says")),
      act(OPS.sayNoDifference, { args: ({ reason }) => ({ candidate, reason }) }),
    ),
  );

// ---- a lead, dismissed ----

const DISMISSED = ["same_fact", "not_same_matter", "real_not_pursued"] as const;
const dismissing = ({ candidate }: Candidate): View =>
  section(
    "screen.contradiction.dismiss",
    form(
      field({
        name: "dismiss-as",
        label: "screen.contradiction.dismiss-why",
        takes: { one: worded(DISMISSED, (one) => codeWord("contradiction", one)) },
        choices: "plain",
      }),
      lines("dismiss-words", "screen.contradiction.dismiss-words", "screen.document.optional"),
      layout("note", said("screen.contradiction.dismiss-says")),
      act(OPS.dismissLead, {
        reason: "own",
        args: ({ chosen, typed }) => {
          const as = DISMISSED.find((one) => one === chosen("dismiss-as"));
          return as === undefined
            ? { missing: "screen.contradiction.dismiss-why-needed" }
            : { candidate, as, words: orNull(typed("dismiss-words")) };
        },
      }),
    ),
  );

// ---- a question of it ----

const takingUp = ({ address: { within } }: TensionView, { candidate }: Candidate): View =>
  section(
    "screen.contradiction.take-up",
    form(
      layout("small", said("screen.contradiction.take-up-says")),
      lines("question", "screen.contradiction.question", "screen.contradiction.question-help"),
      field({
        name: "around",
        label: "screen.contradiction.around",
        help: "screen.contradiction.around-help",
        takes: { one: WHICH },
        choices: "plain",
      }),
      act(OPS.takeUpCandidate, {
        args: ({ typed, chosen }) => {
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
                acknowledged: [],
                limited: false,
              };
        },
      }),
    ),
  );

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
                    machineWork(said("screen.contradiction.recommended"), paragraph(written(reason))),
                  ),
                  told === null
                    ? null
                    : paragraph(
                        said({ key: "screen.contradiction.member-said", values: { member: told.by } }),
                        space,
                        said(told.shown ? "screen.contradiction.is-shown" : "screen.contradiction.not-shown"),
                      ),
                  ...explored.map(({ question: id, state: stands, claim }) =>
                    paragraph(
                      line(
                        thing({
                          kind: "question",
                          id,
                          name: claim === null ? said("screen.contradiction.its-question") : written(claim),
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
function exploring({ address: { within }, offers }: TensionView, question: string, respect: Respect): View | null {
  if (!offers(OPS.exploreRespect)) return null;
  const name = `explore-${respect}`;
  return form(
    field({ name, label: "screen.contradiction.explore", takes: "line", ownWords: true }),
    act(OPS.exploreRespect, {
      key: respect,
      tone: "quiet",
      args: ({ typed }) => {
        const words = typed(name).trim();
        return words === ""
          ? { missing: "screen.contradiction.question-needed" }
          : {
              question,
              respect,
              words,
              drafted: null,
              project: within !== null && isProject(within) ? within : null,
              about: [],
              acknowledged: [],
            };
      },
    }),
  );
}

// ---- concluding it ----

const RULES = ["higher", "later", "specific", "harmonized"] as const;
/** What a contradiction can turn out to be, as a member is offered it. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
const KINDS = [
  ["differ", "differ"],
  ["misquoted", "misquoted"],
  ["misread", "misread"],
  ["superseded", "superseded"],
  ["two_opinions", "two_opinions"],
  ["reversal", "reversal"],
  ["obligation_against_act", "obligation_against_act"],
  ["conflict_of_norms", "conflict_of_norms"],
  ["irreconcilable", "irreconcilable"],
] as const;
type Kind = (typeof KINDS)[number][0];

/** The fields a kind asks for beside the conclusion itself. */
function forKind(view: TensionView, one: Candidate): View | null {
  const saidOfEach = together(
    short("concluded-a", "screen.contradiction.holds-first"),
    short("concluded-b", "screen.contradiction.holds-second"),
  );
  const { question } = view.readings;
  const read = question.is === "read" ? question.value.each[0] : undefined;
  const legs = read?.is === "read" ? read.value.basis.legs : [];
  switch (view.memory.kind as Kind | null) {
    case null:
    case "reversal":
    case "irreconcilable":
      return null;
    case "differ":
      return together(
        respectField(one),
        legs.length <= 2
          ? null
          : field({
              name: "legs",
              label: "screen.contradiction.what-shows",
              takes: {
                any: legs.map(({ leg, note }, at) => ({
                  value: String(leg),
                  words:
                    note === null
                      ? said({ key: "screen.contradiction.reason-number", values: { number: at + 1 } })
                      : called(quoteOf(note)),
                })),
              },
              choices: "plain",
            }),
        saidOfEach,
      );
    case "two_opinions":
      return saidOfEach;
    case "misquoted":
    case "misread":
    case "superseded":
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
function turnedOut(kind: Kind | null, one: Candidate, given: Given): Missing | Arguments<TurnedOut> {
  const { chosen, typed, ticked } = given;
  const saidOfEach = { a: orNull(typed("concluded-a")), b: orNull(typed("concluded-b")) };
  switch (kind) {
    case null:
      return { missing: "screen.contradiction.kind-needed" };
    case "differ": {
      const respects = respectsGiven(one, given).map((each) => ({ ...each, shownBy: ticked("legs") }));
      return respects.length === 0
        ? { missing: "screen.contradiction.respects-needed" }
        : { kind, respects, said: saidOfEach, wrongSubject: [] };
    }
    case "two_opinions":
      return { kind, said: saidOfEach };
    case "misquoted":
    case "misread":
    case "superseded": {
      const [wrong, reason] = [sideOf(chosen("concluded-wrong")), typed("concluded-why").trim()];
      if (wrong === null) return { missing: "screen.contradiction.which-wrong-needed" };
      return reason === ""
        ? { missing: "screen.contradiction.why-wrong-needed" }
        : { kind: "corrected" as const, wrong, reason, error: kind };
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
                takes: { one: KINDS.map(([value, word]) => ({ value, words: said(codeWord("contradiction", word)) })) },
                choices: "menu",
                atOnce: { stands: memory.kind ?? "", choose: (kind) => remember({ kind }) },
              }),
              forKind(view, one),
              state(readings.versions, ({ each: [versions] }) =>
                versions === undefined
                  ? null
                  : state(versions, ({ items }) => {
                      const accepted = items.filter((version) => version.state === "accepted");
                      return accepted.length === 0
                        ? layout("note", said("screen.contradiction.no-version"))
                        : field({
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
                          });
                    }),
              ),
              lines("falsifier", "screen.contradiction.falsifier", "screen.contradiction.falsifier-help"),
              field({
                name: "no-falsifier",
                label: "screen.contradiction.or",
                takes: { any: [{ value: "none", words: said("screen.contradiction.no-falsifier") }] },
                choices: "plain",
              }),
              layout("note", said("screen.contradiction.conclude-says")),
              act(OPS.concludeCandidate, {
                tone: "primary",
                reason: "none",
                args: (given) => {
                  const what = turnedOut(KINDS.find(([kind]) => kind === memory.kind)?.[0] ?? null, one, given);
                  if ("missing" in what) return what;
                  const [version, stated] = [given.chosen("version"), given.typed("falsifier").trim()];
                  if (version === null) return { missing: "screen.contradiction.version-needed" };
                  if (stated === "" && !given.ticked("no-falsifier").includes("none"))
                    return { missing: "screen.contradiction.falsifier-needed" };
                  return {
                    question,
                    seen,
                    version,
                    falsifier: stated === "" ? { none: true as const } : { stated },
                    drafted: null,
                    turnedOut: what,
                  };
                },
              }),
            ),
          ),
    ),
    { means: "screen.contradiction.conclude-means" },
  );
}

// ---- the whole ----

/** The acts that belong where the matter stands, for a member who sees both sides. */
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export function acts(view: TensionView, one: Candidate): View {
  const { candidate, weight, state: stands, takenUp, asking: projects } = one;
  const undecided = stands === "open" || stands === "explained";
  return together(
    undecided && weight !== "lead" ? sayDiffer(view, one) : null,
    undecided && weight === "duty" ? sayWrong(one) : null,
    undecided && weight === "plurality" ? nothingExplains(one) : null,
    undecided && weight === "lead" ? dismissing(one) : null,
    undecided ? takingUp(view, one) : null,
    stands === "taken_up" && takenUp !== null
      ? together(assumptions(view, takenUp.question), concluding(view, one))
      : null,
    stands === "dismissed" || stands === "explained" || (stands === "resolved" && one.resolved?.question === null)
      ? section(
          "screen.contradiction.reopen",
          act(OPS.reopenCandidate, { args: ({ reason }) => ({ candidate, reason }) }),
        )
      : null,
    ...projects.map((each) =>
      subsection(
        "screen.contradiction.for-project",
        paragraph(projectNamed(each.project)),
        asking(view, candidate, each.project, each),
        // What the projects said to each other is read for the one this was opened from.
        each.project === view.address.within ? betweenProjects(view, candidate, each.project, each, !undecided) : null,
      ),
    ),
  );
}
