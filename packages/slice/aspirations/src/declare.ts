// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type ArgumentShape,
  type AuthoredNature,
  declareOp,
  type LookNature,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { UNDERSTANDING_PAGE_MAX } from "@civicsmith/slice-understanding";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  either,
  fieldsOf,
  flag,
  ground,
  list,
  must,
  number,
  oneOf,
  orNull,
  parser,
  reasonGiven,
  text,
  wording,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-aspirations");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:dcw5xt — An id carries no count and is never issued again
export const ASPIRATION_ID: IdKind<"ASP"> = must(declareIdKind("ASP", "opaque", null, false), "an aspiration's ids");
export const GOAL_ID: IdKind<"GOAL"> = must(declareIdKind("GOAL", "opaque", null, false), "a goal's ids");

export const ASPIRATIONS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([ASPIRATION_ID, GOAL_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "substrate-entities",
      "substrate-calendar",
      "slice-inquiry",
      "slice-understanding",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

type ArgsIn<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. One that can never be undone says whether it asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  irreversible: { readonly asksPassword: boolean } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: irreversible !== null, effectOutside: false },
      asksPassword: irreversible?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, which admits the assistant too, and says in words for a model what it is for and takes. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  purpose: string,
  what: string,
  fields: Readonly<Record<string, ArgumentShape>>,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model: { purpose, args: shapes.record(what, fields) },
    }),
    `the op ${name}`,
  );

const state = oneOf("open", "closed");
const texts = list(text);
const paged = { after: orNull(text), limit: number };
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  declareAspiration: parser<ArgsIn<typeof C.declareAspiration>>({
    scope: either(fieldsOf({ of: oneOf("team", "me") }), fieldsOf({ of: oneOf("project"), project: text })),
    statement: wording,
    entities: texts,
    progressions: texts,
    acknowledged: texts,
  }),
  reviseAspiration: parser<ArgsIn<typeof C.reviseAspiration>>({
    aspiration: text,
    statement: wording,
    entities: texts,
    progressions: texts,
    reason: reasonGiven,
    acknowledged: texts,
    was: orNull(text),
  }),
  retireAspiration: parser<ArgsIn<typeof C.retireAspiration>>({ aspiration: text, taught: wording }),
  departFromAspiration: parser<ArgsIn<typeof C.departFromAspiration>>({
    project: text,
    aspiration: text,
    departs: flag,
    reason: reasonGiven,
  }),
  aspirations: parser<ArgsIn<typeof C.aspirations>>({
    project: orNull(text),
    members: flag,
    retired: flag,
    ...paged,
  }),
  readAspiration: parser<ArgsIn<typeof C.readAspiration>>({ aspiration: text }),
  contacts: parser<ArgsIn<typeof C.contacts>>({ aspiration: orNull(text), ...paged }),
  judgeContact: parser<ArgsIn<typeof C.judgeContact>>({
    a: text,
    b: text,
    contradict: orNull(flag),
    why: orNull(reasonGiven),
  }),
  declareGoal: parser<ArgsIn<typeof C.declareGoal>>({
    statement: wording,
    bounds: wording,
    under: orNull(text),
    acknowledged: texts,
  }),
  reviseGoal: parser<ArgsIn<typeof C.reviseGoal>>({
    goal: text,
    statement: wording,
    bounds: wording,
    reason: reasonGiven,
    acknowledged: texts,
    was: orNull(text),
  }),
  linkObjective: parser<ArgsIn<typeof C.linkObjective>>({
    goal: text,
    project: text,
    serves: flag,
    why: orNull(reasonGiven),
  }),
  closeGoal: parser<ArgsIn<typeof C.closeGoal>>({ goal: text, reason: reasonGiven }),
  readGoal: parser<ArgsIn<typeof C.readGoal>>({ goal: text }),
  goals: parser<ArgsIn<typeof C.goals>>({ under: orNull(text), state: orNull(state), ...paged }),
  recordDeadEnd: parser<ArgsIn<typeof C.recordDeadEnd>>({ aspiration: text, project: orNull(text), note: wording }),
  pursuit: parser<ArgsIn<typeof C.pursuit>>({ aspiration: text, ...paged }),
  aspirationWords: parser<ArgsIn<typeof C.aspirationWords>>({ of: text, ...paged }),
  expungeFromAspirations: parser<ArgsIn<typeof C.expungeFromAspirations>>({ acts: texts, ground, reason: text }),
};

/** What an op is given, by its name in `PARSE`. */
export type ArgsOf<K extends keyof typeof PARSE> = Extract<
  ReturnType<(typeof PARSE)[K]>,
  { readonly ok: true }
>["value"];

const said = shapes.text;
const page = {
  after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: UNDERSTANDING_PAGE_MAX }),
};

export const declareAspiration: typeof C.declareAspiration = act(
  "declare_aspiration",
  PARSE.declareAspiration,
  "reversible",
);
export const reviseAspiration: typeof C.reviseAspiration = act(
  "revise_aspiration",
  PARSE.reviseAspiration,
  "reversible",
);
/** It destroys nothing, so it asks for no password. */
export const retireAspiration: typeof C.retireAspiration = act(
  "retire_aspiration",
  PARSE.retireAspiration,
  "terminal",
  { asksPassword: false },
);
export const departFromAspiration: typeof C.departFromAspiration = act(
  "depart_from_aspiration",
  PARSE.departFromAspiration,
  "reasoned",
);
export const aspirations: typeof C.aspirations = look(
  "aspirations",
  PARSE.aspirations,
  "Lists what the team, a project and its members are trying to achieve. It orders work and is no evidence.",
  "Whose aspirations.",
  {
    project: shapes.orNull(said("The project whose own aspirations and departures are asked for, or null for none.")),
    members: shapes.flag("Whether every member's own are answered too."),
    retired: shapes.flag("Whether the retired ones are answered too."),
    ...page,
  },
);
export const readAspiration: typeof C.readAspiration = look(
  "read_aspiration",
  PARSE.readAspiration,
  "Reads one aspiration, held or retired.",
  "Which aspiration.",
  { aspiration: said("The aspiration's id.") },
);
export const contacts: typeof C.contacts = look(
  "contacts",
  PARSE.contacts,
  "Lists the pairs of aspirations that meet, and what members judged of each. Meeting is no contradiction.",
  "Which pairs.",
  { aspiration: shapes.orNull(said("The aspiration one of each pair is, or null for any.")), ...page },
);
export const judgeContact: typeof C.judgeContact = act("judge_contact", PARSE.judgeContact, "reversible");
export const declareGoal: typeof C.declareGoal = act("declare_goal", PARSE.declareGoal, "reversible");
export const reviseGoal: typeof C.reviseGoal = act("revise_goal", PARSE.reviseGoal, "reversible");
export const linkObjective: typeof C.linkObjective = act("link_objective", PARSE.linkObjective, "reversible");
/** It destroys nothing, so it asks for no password. */
export const closeGoal: typeof C.closeGoal = act("close_goal", PARSE.closeGoal, "terminal", { asksPassword: false });
export const readGoal: typeof C.readGoal = look(
  "read_goal",
  PARSE.readGoal,
  "Reads one goal, open or closed, and which projects' objectives serve it.",
  "Which goal.",
  { goal: said("The goal's id.") },
);
export const goals: typeof C.goals = look(
  "goals",
  PARSE.goals,
  "Lists the team's goals, newest first.",
  "Which goals.",
  {
    under: shapes.orNull(said("The aspiration they are pursued under, or null for any.")),
    state: shapes.orNull(shapes.word("Only those that stand so, or null for either.", ["open", "closed"])),
    ...page,
  },
);
export const recordDeadEnd: typeof C.recordDeadEnd = act("record_dead_end", PARSE.recordDeadEnd, "reversible");
export const pursuit: typeof C.pursuit = look(
  "pursuit",
  PARSE.pursuit,
  "Lists what pursuing an aspiration left, newest first: its words, goals, findings, requests, measurements and dead ends.",
  "Which aspiration's.",
  { aspiration: said("The aspiration's id."), ...page },
);
export const aspirationWords: typeof C.aspirationWords = look(
  "aspiration_words",
  PARSE.aspirationWords,
  "Lists every text members wrote on an aspiration or a goal, those since replaced among them, newest first.",
  "On what.",
  { of: said("The aspiration's or the goal's id."), ...page },
);
export const expungeFromAspirations: typeof C.expungeFromAspirations = act(
  "expunge_from_aspirations",
  PARSE.expungeFromAspirations,
  "terminal",
  { asksPassword: true },
);
