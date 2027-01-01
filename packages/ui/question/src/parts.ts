// What the parts of this screen share: its address and those it leads to, how a name, a member, a project and a day are
// said, and the pages of a list.

import {
  called,
  type Liking,
  layout,
  moment,
  type Phrase,
  press,
  type Reading,
  type RemovedFrom,
  removedSaid,
  said,
  screenAddress,
  thing,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";

/** The address parts of this screen, and of those it leads to, as their packages' contracts state them. */
export const AT = {
  question: ["app", "question", ":subject", ":within"],
  document: ["app", "document", ":subject", ":within"],
  held: ["app", "held", ":subject"],
  add: ["app", "add", ":subject"],
  ask: ["app", "ask", ":subject"],
  explore: ["app", "explore", ":subject"],
  matter: ["app", "matter", ":subject", ":within"],
  plans: ["app", "action-plan", ":subject"],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** The address of a document as this question leads to it, so that what is found there is for the question. */
export const documentFor = (document: string, question: string): string =>
  screenAddress(AT.document, { subject: document, within: question });

/** Where an act of an office is set beside the rules it was under, from what this question found (`ui/matter`). */
export const matterFrom = (question: string): string => screenAddress(AT.matter, { subject: "new", within: question });

/** That something read in a letter was removed, beside what may lack it. */
export const wentFrom = (
  { liking }: { readonly liking: Pick<Liking, "language"> },
  question: string,
  removed: readonly RemovedFrom[],
): View | null => removedSaid(removed, (letter) => documentFor(letter, question), liking.language);

export const isObservation = (id: string): boolean => id.startsWith("OBS-");

export const space = called(" ");
/** Several said one after another, a separator between each two. */
export const joined = (all: readonly (View | null)[], by = ", "): View => {
  const shown = all.filter((one) => one !== null);
  return together(...shown.flatMap((one, at) => (at === 0 ? [one] : [called(by), one])));
};
/** Small facts of one line. */
export const line = (...all: readonly (View | null)[]): View => joined(all, " · ");
/** Sentences one after another. */
export const sentences = (...all: readonly (View | null)[]): View => joined(all, " ");

/** What is asked only at times, as it stands: still awaited where it was asked just now. */
export const asked = <T>(reading: Reading<T> | undefined): Reading<T> => reading ?? { is: "waiting" };
export const valueIn = <T>(reading: Reading<T> | undefined): T | null =>
  reading?.is === "read" ? reading.value : null;

/** The value of a choice that has no id of its own, made of what tells it from the others. */
export const valueOf = (...made: readonly unknown[]): string => JSON.stringify(made);

/** A member, by the name the record has them under. */
export const member = (handle: string): View => {
  const name = called(handle);
  return thing({ kind: "member", id: handle, name, card: [name, said("screen.question.member-card")] });
};
/** Who did something and when; the system where nobody did. */
export const byWhom = (by: string | null, at: string): View =>
  joined([by === null ? said("screen.question.by-system") : member(by), moment(at)]);

/** A project by its name, `null` where that isn't known here. */
export const projectNamed = (id: string, name: string | null): View => {
  const shown = name === null ? said("screen.question.a-project") : called(name);
  return thing({ kind: "project", id, name: shown, card: [shown, said("screen.question.project-card")] });
};

/** What a document is called: the name it came with, else its address, else how a source not captured is described. */
export const documentName = (held: Pick<Answer<"heldDocument">, "name" | "address" | "uncaptured">): View => {
  const name = held.name?.trim() || held.address || held.uncaptured || "";
  return name === "" ? said("screen.intake.no-name") : called(name);
};

/** Why something is not told, for a part that was asked and refused, not answered or not asked yet: `null` while it is
 *  only awaited. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const untold = (reading: Reading<unknown>): View =>
  reading.is === "waiting"
    ? said("screen.shell.loading")
    : undetermined(said(reading.is === "refused" ? "screen.question.unread-refused" : "screen.money.unread"));

/** The positions a member has turned to in a list, the last being the page before them; none for its first page. */
export type Turned = readonly string[];
export const pageAt = (turned: Turned): string | null => turned.at(-1) ?? null;
/** The ways to the next page of a list and back, where there is one. `name` tells the list from another here. */
export function turning(name: string, turned: Turned, next: string | null, turn: (to: Turned) => void): View | null {
  if (next === null && turned.length === 0) return null;
  const way = (label: Phrase, icon: "back" | "next", to: Turned): View =>
    press({ key: name, label, means: "screen.intake.page-means", icon, tone: "quiet", does: () => turn(to) });
  return layout(
    "acts",
    turned.length === 0 ? null : way("screen.intake.page-back", "back", turned.slice(0, -1)),
    next === null ? null : way("screen.intake.page-next", "next", [...turned, next]),
  );
}
