// What the views of Declared bias share: what the screen reads and remembers, a set being written, who may do what, and
// how a statement and its subject are said.

import { codeWord } from "@civicsmith/edge-words";
import type { BiasSet, Statement, StatementKind, StatementRef } from "@civicsmith/slice-bias";
import { type Chosen, chosenApart, type Found, labelSaid } from "@civicsmith/ui-apart";
import {
  type AskedMemory,
  type AskedRead,
  called,
  layout,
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
import { type AboutRead, apartAmong, labelAmong } from "./about.ts";
import { type Answer } from "./ops.ts";
import { asked, type Turned } from "./parts.ts";

/** How many of a list are asked for at once. */
export const PAGE = 50;
/** The most of a list that an op of bias gives at once: for what must be had whole, as far as it can. */
export const MOST = 500;
export const VIEWS = ["lens", "sets", "policy", "earlier"] as const;

/** An answer with the names of what it is about, and what tells each from another of its name. */
export type Named<T> = { readonly given: T; readonly each: readonly Reading<AboutRead>[] };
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
  readonly found?: Found;
  /** What tells each that a set being written is about from another of its name, in the order of `writtenAbout`. */
  readonly apart?: { readonly given: Answer<"labelsOf">; readonly each: readonly Reading<Chosen>[] };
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
  (project === null || (project === view.address.subject && isInside(view) === true));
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

const idsIn = (statements: readonly { readonly subject: string }[]): readonly string[] =>
  statements.map(({ subject }) => subject);
/** Whom or what the statements in force are about, and those of a set. */
export const lensAbout = ({ lens }: Answer<"readLens">): readonly string[] =>
  lens.inForce === true ? idsIn(lens.statements) : [];
export const setAbout = ({ content: { statements } }: BiasSet): readonly string[] => idsIn(statements);
/** Whom or what a set being written is about, each once: of its statements, and of the one that is open. */
export const writtenAbout = ({ statements, edit }: Writing): readonly string[] => [
  ...new Set([...statements.map(({ subject }) => subject), edit?.subject?.id ?? null].filter((id) => id !== null)),
];

/** Whom or what a statement is about, by the name the record has for it; what it holds none for is said to have none. */
export const subjectNamed = ({ readings }: Pick<BiasView, "readings">, id: string): View => {
  const label = labelOf(readings, id);
  const name = label === null ? said("screen.ties.unnamed") : called(label);
  return thing({ kind: "entity", id, name, card: [name] });
};
export const labelOf = ({ lens, set, offered }: BiasView["readings"], id: string): string | null =>
  labelAmong(
    [lens, asked(set), asked(offered)].flatMap((one) => (one.is === "read" ? one.value.each : [])),
    id,
  )?.label ?? null;
/** What tells it from another of its name, as far as whoever reads it may see that. */
// canon:b2hfhj — There is one entity per person across every role and every source
export function subjectApart({ readings }: Pick<BiasView, "readings">, id: string): View | null {
  const [lens, set, offered] = [readings.lens, asked(readings.set), asked(readings.offered)];
  return (
    (lens.is === "read" ? apartAmong(lensAbout(lens.value.given), lens.value.each, id) : null) ??
    (set.is === "read" ? apartAmong(setAbout(set.value.given), set.value.each, id) : null) ??
    (offered.is === "read" ? apartAmong(setAbout(offered.value.given), offered.value.each, id) : null)
  );
}
/** The same of one that a set being written is about, its names in plain words, since a link would leave what was
 *  written. */
export function writtenApart({ readings }: Pick<BiasView, "readings">, writing: Writing, id: string): View | null {
  const apart = asked(readings.apart);
  return apart.is === "read" ? chosenApart(apart.value.each[writtenAbout(writing).indexOf(id)], labelSaid) : null;
}
