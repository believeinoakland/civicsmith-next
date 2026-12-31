// What the views of Declared bias share: what the screen reads and remembers, a set being written, who may do what, and
// how a statement and its subject are said.

import { codeWord } from "@civicsmith/edge-words";
import type { BiasSet, Statement, StatementKind, StatementRef } from "@civicsmith/slice-bias";
import {
  type Ask,
  type AskedMemory,
  type AskedRead,
  called,
  layout,
  look,
  type Phrase,
  type Reading,
  type ScreenView,
  said,
  thing,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { asked, type Turned } from "./parts.ts";

/** How many of a list are asked for at once. */
export const PAGE = 50;
/** The most of a list that an op of bias gives at once: for what must be had whole, as far as it can. */
export const MOST = 500;
export const VIEWS = ["lens", "sets", "policy", "earlier"] as const;

type Labels = Answer<"labelsOf">;
/** An answer with the names of what it is about. */
export type Named<T> = { readonly given: T; readonly each: readonly Reading<Labels>[] };
/** A page of debts with the projects they name, in the order of `projectsNamed`. */
export type Debts = {
  readonly given: Answer<"biasDebts">;
  readonly each: readonly Reading<Answer<"projectStanding">>[];
};
export type BiasReads = {
  /** The policies that members asked to have read. */
  readonly askedWork?: AskedRead;
  readonly lens: Named<Answer<"readLens">>;
  readonly project?: Answer<"projectStanding">;
  readonly sets?: Answer<"biasSets">;
  readonly teamSets?: Answer<"biasSets">;
  readonly set?: Named<BiasSet>;
  readonly offered?: Named<BiasSet>;
  readonly history?: Answer<"biasSetHistory">;
  readonly teamLens?: Answer<"readLens">;
  readonly ownAccount?: Answer<"biasOpeningText">;
  readonly found?: Answer<"subjectsNamed">;
  readonly passages?: Answer<"search">;
  readonly sentences?: Answer<"readPolicy">;
  readonly proposals?: Answer<"openStatementProposals">;
  readonly proposalsAside?: Answer<"openStatementProposals">;
  readonly debts?: Debts;
  readonly settled?: Debts;
};

/** A passage a statement rests on, as an op takes it, and the first of its words, to tell it from the others here. */
export type Cited = { readonly passage: Statement["citations"][number]; readonly says: string | null };
/** A statement of a set being written: as an op takes it, but for what its writer has yet to give; what its subject is
 *  called; and which statement of a proposal it came from. */
export type Draft = Omit<Statement, "id" | "subject" | "citations"> & {
  readonly id: string | null;
  readonly subject: string | null;
  readonly subjectName: string | null;
  readonly citations: readonly Cited[];
  readonly from: number | null;
};
export const NO_PLACE = "none";
/** A statement of another set, as one value to choose. */
export const placeOf = ({ set, statement }: StatementRef): string => `${set}/${statement}`;
/** The one statement open to be written: its place among the others, or after them; what was chosen of it so far; what
 *  was last looked for; and what is still missing, once it was pressed. */
export type Edit = {
  readonly at: number;
  readonly turn: string;
  readonly kind: StatementKind | null;
  readonly effect: Statement["effect"];
  /** The team's statement it takes the place of (`placeOf`), or `NO_PLACE`; `null` until that is said. */
  readonly over: string | null;
  readonly subject: { readonly id: string; readonly name: string } | null;
  readonly looked: string | null;
  readonly passagesFor: string | null;
  readonly citations: readonly Cited[];
  readonly missing: Phrase | null;
};
/** A set being written: the one revised and the revision it starts from, or `null` for a new one; the proposal it takes
 *  up; its content; and what the last check found wrong with it. `turn` tells its fields from those of the one before, and `opened`, how many of its statements were opened, theirs. */
export type Writing = {
  readonly turn: string;
  readonly opened: number;
  readonly set: string | null;
  readonly from: number | null;
  readonly standsAt: BiasSet["shown"]["standsAt"] | null;
  /** The project the set is for, `null` for the team. */
  readonly project: string | null;
  readonly proposal: string | null;
  readonly bars: readonly string[];
  readonly title: string;
  readonly opening: string;
  readonly doesNotEnforce: string;
  readonly source: BiasSet["content"]["source"];
  readonly drafted: BiasSet["content"]["drafted"];
  readonly statements: readonly Draft[];
  readonly edit: Edit | null;
  readonly checked: Answer<"checkBiasSet"> | null;
};
export type Policy = {
  readonly text: string;
  readonly source: NonNullable<BiasSet["content"]["source"]>;
};

export type BiasMemory = {
  readonly view: (typeof VIEWS)[number];
  readonly lensTurned: Turned;
  /** The set opened, and the revision offered beside it that is shown, where that is. */
  readonly set: string | null;
  readonly offered: number | false;
  readonly setsTurned: Turned;
  readonly teamSetsTurned: Turned;
  readonly historyTurned: Turned;
  readonly writing: Writing | null;
  /** How many sets were begun on this visit. */
  readonly begun: number;
  readonly policy: Policy | null;
  /** What was missing of the policy when it was last to be read. */
  readonly policyMissing: Phrase | null;
  readonly policyTurned: Turned;
  readonly proposalsTurned: Turned;
  readonly asideTurned: Turned;
  readonly askedWork: AskedMemory;
  readonly debtsTurned: Turned;
  readonly settledTurned: Turned;
};
export type BiasView = ScreenView<BiasReads, BiasMemory>;

/** Whether an id that an address carries is a project's (`PROJ` of `kernel/authority`). */
export const isProject = (id: string): boolean => id.startsWith("PROJ-");

// ---- who may do what ----

const positionIn = ({ readings }: BiasView) => {
  const project = asked(readings.project);
  return project.is === "read" ? project.value.position : null;
};
/** How it stands whether the member is in the project this is opened from: so where it is the team's alone. A project that
 *  they may not see answers as one with no lens, so nothing may be said to whoever isn't in it that holds only of one
 *  that has none. */
// canon:67za9c — A project the viewer may not see answers as a project with no lens
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const isInside = (view: BiasView): boolean | "waiting" =>
  view.address.subject === null
    ? true
    : asked(view.readings.project).is === "waiting"
      ? "waiting"
      : ["joined", "owner"].includes(positionIn(view) ?? "uninvited");
/** Whether the member may write a set for whom one is written here: they contribute and, in a project, have joined. */
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
export const mayWrite = (view: BiasView, project: string | null = view.address.subject): boolean =>
  view.me?.capabilities.includes("contribute") === true &&
  (project === null ||
    (project === view.address.subject && isInside(view) === true));
/** Whether the member decides for the team, as an administrator, or for the project this is opened from, as an owner. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const decidesFor = (view: BiasView, project: string | null): boolean =>
  project === null ? view.me?.administrator === true : project === view.address.subject && positionIn(view) === "owner";

// ---- how a statement is said ----

export const kindSaid = ({ kind, effect }: Pick<Statement, "kind" | "effect">): View =>
  together(said(KIND_WORDS[kind]), effect === null ? null : [called(": "), said(codeWord("bias", effect))]);
/** What stands under a statement's kind in a row: its words, where it has any, and then the reason for it. */
export const worded = (text: string | null, ...why: readonly ViewPart[]): View =>
  together(text === null ? null : written(text), layout("small", ...why));
export const KIND_WORDS = {
  scrutiny: "screen.bias.kind-scrutiny",
  inference: "screen.bias.kind-inference",
  pattern: "screen.bias.kind-pattern",
} as const satisfies Record<StatementKind, Phrase>;

/** What the names of a set's subjects are asked of. */
export const aboutOf = ({ content: { statements } }: BiasSet): readonly Ask<Labels>[] =>
  statements.length === 0 ? [] : [look(OPS.labelsOf, { ids: [...new Set(statements.map(({ subject }) => subject))] })];

/** Whom or what a statement is about, by the name the record has for it; what it holds none for is said to have none. */
export const subjectNamed = ({ readings }: Pick<BiasView, "readings">, id: string): View => {
  const label = labelOf(readings, id);
  const name = label === null ? said("screen.ties.unnamed") : called(label);
  return thing({ kind: "entity", id, name, card: [name] });
};
export const labelOf = ({ lens, set, offered }: BiasView["readings"], id: string): string | null =>
  [lens, asked(set), asked(offered)]
    .flatMap((one) => (one.is === "read" ? one.value.each : []))
    .flatMap((one) => (one.is === "read" ? one.value : []))
    .find((one) => one.id === id)?.label ?? null;
