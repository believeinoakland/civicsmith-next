// Start an action, as a whole: its kind, whom it speaks to, what it asks, how careful to be, what it rests on and when it is
// due, in the order of the drawing; and then the action that now stands.

import { codeWord } from "@civicsmith/edge-words";
import type { ForOfficeUntold } from "@civicsmith/slice-action";
import {
  act,
  called,
  field,
  form,
  heading,
  layout,
  link,
  type Phrase,
  type Screen,
  said,
  screenAddress,
  section,
  state,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { choosingSubject, chosenShown, officeStands, officesSuggested } from "./choosing.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  asked,
  choicesOf,
  courtBefore,
  givenOf,
  joined,
  mayAct,
  maybe,
  note,
  projectNamed,
  small,
  space,
  valueOf,
  wordsOf,
} from "./parts.ts";
import { kindSaid, tierSaid } from "./shown.ts";
import { datesBefore, judged, paused } from "./start-judged.ts";
import { restsOn } from "./start-rests.ts";
import {
  asks,
  EMPTY,
  isRecords,
  type Memory,
  MOST,
  projectOf,
  type Reads,
  type StartView,
  standingIn,
  statesOf,
  type Whom,
} from "./start-seen.ts";
import { started } from "./started.ts";

type Kind = Answer<"actionKinds">["kinds"][number];
const text = (
  view: StartView,
  name: keyof typeof MOST,
  label: Phrase,
  options: { readonly help?: Phrase; readonly takes?: "lines" } = {},
): View =>
  field({
    name,
    label,
    takes: options.takes ?? "line",
    most: MOST[name],
    ownWords: true,
    ...(options.help !== undefined && { help: options.help }),
    paused: (words) => paused(view, name, words),
  });

// ---- its kind ----

const because = (untold: ForOfficeUntold): View => undetermined(said(codeWord("action", untold)));
/** What the places' rules say of a kind for whom it would speak to: its risk, where it goes and under which laws. What they
 *  don't say is said to be not known, and none of it recommends anything. */
// canon:ws0537 — See what actions are available against an office
function kindTold({ venue, laws, recognition, guide }: Kind): View {
  return layout(
    "stack",
    venue === null
      ? null
      : small(
          said("screen.start-action.venue"),
          space,
          "name" in venue
            ? called(venue.name)
            : "undetermined" in venue
              ? together(
                  undetermined(called(venue.undetermined)),
                  venue.citation === null ? null : together(space, called(venue.citation)),
                )
              : together(
                  because(venue.untold),
                  venue.named === null ? null : together(called(" · "), called(venue.named.name)),
                ),
        ),
    laws.length === 0
      ? null
      : small(
          said("screen.start-action.kind-laws"),
          space,
          joined(
            laws.map(({ name, citation, untold }) =>
              together(called(`${name}, ${citation}`), untold === null ? null : together(space, because(untold))),
            ),
            "; ",
          ),
        ),
    recognition ? small(said("screen.start-action.thanks")) : null,
    guide === null ? null : small(said("screen.start-action.guide")),
  );
}
const chosenKind = ({ memory, readings }: StartView): Kind | undefined =>
  valueOf(readings.kinds)?.kinds.find(({ kind }) => String(kind) === memory.kind);

// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
function ofKind(view: StartView): View {
  const { memory, readings, remember } = view;
  const chosen = chosenKind(view);
  const records = link(
    screenAddress(AT.requestRecords, { subject: projectOf(view) }),
    withIcon("add", said("screen.start-action.request-records")),
    { as: "button" },
  );
  return together(
    state(readings.kinds, ({ kinds }) =>
      field({
        name: "kind",
        label: "screen.start-action.kind",
        help: "screen.start-action.kind-help",
        takes: { one: kinds.map(({ kind }) => ({ value: String(kind), words: kindSaid(kind) })) },
        choices: "menu",
        atOnce: { stands: memory.kind, choose: (kind) => remember({ kind }) },
      }),
    ),
    chosen === undefined ? null : kindTold(chosen),
    note(said("screen.start-action.records-own")),
    layout("acts", records),
  );
}

// ---- whom it goes to ----

const WHOM = ["office", "press", "organization", "civic_team", "audience", "undetermined"] as const;
const isWhom = (given: string): given is Whom => (WHOM as readonly string[]).includes(given);
/** What each may be, as the registry has it, and as what a new one is entered. */
const SOUGHT = {
  office: { kinds: ["office"], enters: ["office"], label: "screen.start-action.which-office" },
  press: {
    kinds: ["institution", "body", "movement", "source"],
    enters: ["institution", "source"],
    label: "screen.start-action.which-outlet",
  },
  organization: {
    kinds: ["institution", "body", "movement"],
    enters: ["institution", "body", "movement"],
    label: "screen.start-action.which-organization",
  },
  civic_team: {
    kinds: ["institution", "body", "movement"],
    enters: ["movement", "institution"],
    label: "screen.start-action.which-team",
  },
} as const;

// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
function whomTo(view: StartView): View {
  const { memory, readings, remember } = view;
  const { whom, to, about } = memory;
  const sought = whom === "" || whom === "audience" || whom === "undetermined" ? null : SOUGHT[whom];
  const holder = valueOf(readings.holder);
  const take = (chosen: { readonly id: string; readonly name: string }): void =>
    remember({ to: chosen, about: null, looking: null });
  return section(
    "screen.start-action.whom",
    layout(
      "stack",
      field({
        name: "whom",
        label: "screen.start-action.whom-kind",
        takes: {
          one: WHOM.map((value) => ({
            value,
            words: said(
              value === "undetermined" ? "screen.start-action.whom-not-yet" : codeWord("action-keeping", value),
            ),
            ...(value === "undetermined" && { means: "screen.start-action.whom-not-yet-means" as const }),
          })),
        },
        atOnce: {
          stands: whom,
          choose: (value) => remember({ whom: isWhom(value) ? value : "", to: null, about: null, looking: null }),
        },
      }),
      small(said("screen.start-action.never-a-person")),
      sought === null
        ? null
        : to !== null
          ? chosenShown(
              "whom",
              sought.label,
              called(to.name),
              whom !== "office"
                ? null
                : officeStands({
                    stands: maybe(readings.office),
                    holder: givenOf(readings.holder),
                    labels: holder?.each[0],
                  }),
              () => remember({ to: null }),
            )
          : choosingSubject({
              ...{ name: "whom", label: sought.label, kinds: sought.kinds, enters: sought.enters },
              help: whom === "office" ? "screen.start-action.office-help" : "screen.start-action.named-help",
              looking: memory.looking,
              look: (looking) => remember({ looking, about: null }),
              found: maybe(readings.subjects),
              court: readings.court,
              choose: take,
              ...(whom === "office" && { keeps: (chosen) => remember({ about: chosen }) }),
            }),
      about === null || to !== null || whom !== "office"
        ? null
        : officesSuggested(about, givenOf(readings.suggested), valueOf(readings.suggested)?.each[0], take),
      sought === null || whom === "office"
        ? null
        : text(view, "role", "screen.start-action.role", { help: "screen.start-action.role-help" }),
      whom !== "press"
        ? null
        : text(view, "holder", codeWord("action", "holder"), { help: "screen.start-action.reporter-help" }),
      whom !== "audience" ? null : text(view, "described", codeWord("action", "described")),
      whom !== "undetermined"
        ? null
        : together(
            text(view, "why", "screen.start-action.whom-why", { takes: "lines" }),
            note(said("screen.start-action.not-sent-while")),
          ),
    ),
  );
}

// ---- what it asks, and what it claims ----

/** Whether its text says that a rule was broken: the member's own word for what they will write. */
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
const claiming = ({ memory, remember }: StartView): View =>
  field({
    name: "claims",
    label: "screen.start-action.claims",
    help: "screen.start-action.claims-help",
    takes: {
      one: [
        { value: "no", words: said("screen.start-action.claims-no") },
        { value: "yes", words: said("screen.start-action.claims-yes") },
      ],
    },
    choices: "plain",
    atOnce: {
      stands: memory.claims ? "yes" : memory.texts.claims === "no" ? "no" : "",
      choose: (value) =>
        remember({
          claims: value === "yes",
          ...(value !== "yes" && { ground: "" }),
          texts: { ...memory.texts, claims: value },
        }),
    },
  });

function whatItAsks(view: StartView): View {
  const { memory, remember, readings } = view;
  const earlier = valueOf(asked(readings.earlier));
  const { beside, instead } = choicesOf([readings.earlier, earlier !== null && earlier.next !== null]);
  return section(
    "screen.start-action.asks",
    layout(
      "stack",
      text(view, "name", "screen.start-action.name", { help: "screen.start-action.name-help" }),
      text(view, "asks", "screen.start-action.asks-line", { takes: "lines" }),
      field({
        name: "owed",
        label: "screen.start-action.reply-owed",
        help: "screen.start-action.reply-owed-help",
        takes: {
          one: [
            { value: "yes", words: said("screen.start-action.reply-owed-yes") },
            { value: "no", words: said("screen.start-action.reply-owed-no") },
            { value: "unsaid", words: said("screen.start-action.reply-owed-unsaid") },
          ],
        },
        choices: "plain",
        atOnce: { stands: memory.owed, choose: (owed) => remember({ owed }) },
      }),
      earlier === null || earlier.items.length === 0
        ? instead
        : together(
            field({
              name: "follows",
              label: "screen.start-action.follows",
              help: "screen.start-action.follows-help",
              takes: {
                one: [
                  { value: "", words: said("screen.start-action.follows-none") },
                  ...earlier.items.map(({ action, name }) => ({ value: String(action), words: wordsOf(name) })),
                ],
              },
              choices: "menu",
              atOnce: { stands: memory.follows, choose: (follows) => remember({ follows }) },
            }),
            beside,
          ),
      claiming(view),
    ),
  );
}
// ---- the whole ----

/** What is still to be given before it can be started, the first that is lacking. */
function lacking(view: StartView, typed: (name: string) => string): Phrase | null {
  const { kind, whom, to, rests, claims, texts, ground } = view.memory;
  const isBlank = (name: string): boolean => typed(name).trim() === "";
  if (kind === "") return "screen.start-action.kind-needed";
  if (whom === "") return "screen.start-action.whom-needed";
  if (whom in SOUGHT && to === null) return "screen.start-action.to-needed";
  if (whom in SOUGHT && whom !== "office" && isBlank("role")) return "screen.start-action.role-needed";
  if (whom === "audience" && isBlank("described")) return "screen.start-action.described-needed";
  if (whom === "undetermined" && isBlank("why")) return "screen.start-action.why-needed";
  if (isBlank("name")) return "screen.start-action.name-needed";
  if (rests.some((rest) => rest.as === null)) return "screen.start-action.link-needed";
  if (!claims && texts.claims !== "no") return "screen.start-action.claims-needed";
  if (claims && ground !== "") {
    const wants = ground === "legal_deadline" ? ["cites", "ground-day"] : ["what", "when"];
    if ([...wants, "ground-reason"].some(isBlank)) return "screen.start-action.ground-needed";
  }
  return null;
}

function starting(view: StartView): View {
  const { memory, readings, remember } = view;
  const before = courtBefore(readings.court, OPS.createAction.name);
  const chosen = chosenKind(view);
  return together(
    whomTo(view),
    whatItAsks(view),
    section(
      "screen.start-action.careful",
      layout(
        "stack",
        chosen === undefined
          ? null
          : together(said("screen.start-action.careful-kind"), space, tierSaid(chosen.tier, "profile")),
        note(said("screen.start-action.careful-says")),
      ),
    ),
    restsOn(view),
    datesBefore(view),
    judged(view),
    note(said("screen.start-action.templates")),
    before.note,
    form(
      act(OPS.createAction, {
        label: "screen.start-action.start",
        tone: "primary",
        args: (given) => {
          const missing = lacking(view, given.typed);
          if (missing !== null) return { missing };
          const states = statesOf(view, given);
          if (states === null) return { missing: "screen.start-action.whom-needed" };
          // Of what stands in the fields unchanged since it was asked, what it would be refused for is known already.
          const told = valueOf(readings.judged)?.given.refusedFor ?? [];
          return told.length > 0 && JSON.stringify(states) === JSON.stringify(statesOf(view))
            ? { missing: "screen.start-action.refused-now" }
            : states;
        },
        ...before.after,
        then: ({ written: { action } }) => remember({ ...EMPTY, started: String(action.action) }),
      }),
    ),
  );
}

/** In which project it is started, or none. One its reader takes no part in is said to be so, and nothing is offered. */
function inWhich(view: StartView): { readonly shown: View | null; readonly may: boolean } {
  const { address, memory, readings, remember } = view;
  const { own } = readings;
  if (!mayAct(view.me, own, null)) return { shown: layout("box", said("screen.add.cannot")), may: false };
  const isIn = (one: Answer<"ownProjects">[number]): boolean =>
    (one.position === "owner" || one.position === "joined") && one.active !== false;
  if (address.subject !== null) {
    const standing = standingIn(view);
    if (standing === undefined) return { shown: state(own, () => null), may: false };
    if (standing !== null && isIn(standing)) return { shown: null, may: true };
    const why =
      standing === null
        ? "screen.start-action.not-in-project"
        : standing.active === false
          ? "screen.start-action.project-closed"
          : "screen.start-action.only-invited";
    return {
      shown: layout("box", said(why), projectNamed(own, address.subject)),
      may: false,
    };
  }
  return {
    may: true,
    shown: state(own, (all) =>
      field({
        name: "project",
        label: "screen.start-action.project",
        help: "screen.start-action.project-help",
        takes: {
          one: [
            { value: "", words: said("screen.start-action.project-none") },
            ...all.filter(isIn).map(({ project, name }) => ({ value: String(project), words: called(name) })),
          ],
        },
        choices: "menu",
        atOnce: {
          stands: memory.project ?? "",
          choose: (project) => remember({ project: project || null, follows: "", rests: [] }),
        },
      }),
    ),
  };
}

export const startAction: Screen<Reads, Memory> = {
  id: "start-action",
  at: AT.start,
  frame: "working",
  title: "screen.start-action.title",
  place: "projects",
  path: ({ address, readings }) =>
    address.subject === null
      ? []
      : [
          {
            words: called(
              valueOf(readings.own)?.find(({ project }) => String(project) === address.subject)?.name ?? "…",
            ),
            to: `/app/project/${encodeURIComponent(address.subject)}`,
          },
        ],
  memory: EMPTY,
  asks,
  draw: (view) => {
    const { memory } = view;
    const project = inWhich(view);
    const chosen = chosenKind(view);
    const isRequest = chosen !== undefined && isRecords(chosen);
    return together(
      heading("screen.start-action.purpose", "screen.start-action.title", said("screen.start-action.says")),
      memory.started !== null
        ? started(view)
        : together(
            project.shown,
            !project.may
              ? null
              : together(
                  ofKind(view),
                  isRequest ? note(said("screen.start-action.is-records")) : memory.kind === "" ? null : starting(view),
                ),
          ),
    );
  },
};
