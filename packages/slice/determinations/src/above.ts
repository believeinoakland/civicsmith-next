// What an office is part of, as far as whether a norm binds it turns on that: the lines from it upward, what is pinned of
// them at a look, and which of them lead to a body for a call that hears of some alone. Which day they hold on, and what
// holds by them, is `substrate/norm-binding`'s.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import { type bindingTurnsOn, bodiesAbove } from "@civicsmith/substrate-norm-binding";
import {
  lineSeenBy,
  linesAboveMark,
  linesConcerning,
  type Organisations,
  officesReadAlike,
} from "@civicsmith/substrate-organisations";
import { eventOf, ownDaysOf } from "@civicsmith/substrate-time";
import type { Eyes } from "./eyes.ts";
import { knewEvent, officeNow } from "./spelling.ts";
import { idOf, type State } from "./state.ts";
import { must } from "./values.ts";

/** A line by which one body is part of another, each as it was read then; and under the copy's secret the day that its
 *  paper gave as its own, on which it shows the one to be part of the other. */
export type LineUp = {
  readonly line: string;
  readonly from: string;
  readonly to: string;
  readonly day: string;
};
/** The lines from an office upward, at any remove. */
export type Upward = { readonly office: string; readonly lines: readonly LineUp[] };

const LINES = 1000;
type Lines = Extract<ReturnType<typeof linesConcerning>, { readonly ok: true }>["value"]["lines"];
/** Every line from a body to one it is part of, page after page. */
function linesUp(organisations: Organisations, ctx: CallContext, body: EntityId): Lines {
  const all: Lines[number][] = [];
  let after: string | null = null;
  do {
    const read = linesConcerning(organisations, ctx, body, ["part_of"], "from", after, LINES);
    const { lines, more } = must(read, "the lines from a body");
    all.push(...lines);
    after = more ? (lines.at(-1)?.id ?? null) : null;
  } while (after !== null);
  return all;
}
/** Each body from the office upward as a call sees it, with the lines from it. */
function* walked(state: State, ctx: CallContext, office: string) {
  const { organisations } = state.given;
  const all = new Set<string>([officeNow(state, office)]);
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  for (const from of all) {
    const alike = officesReadAlike(organisations, idOf(from) as never);
    const lines = alike.flatMap((one) => linesUp(organisations, ctx, one));
    const up = lines.map(({ id, to, basis }) => ({
      ...{ line: id as string, from, to: officeNow(state, to.entity) as string },
      document: "passage" in basis ? (basis.passage.document as Id<string>) : null,
    }));
    for (const { to } of up) all.add(to);
    yield { alike, lines: up.filter(({ to }) => to !== from) };
  }
}
/** The lines from an office upward. The day of a paper is read as it is so: whoever sees the line sees its paper. */
export function upwardOf(state: State, ctx: CallContext, office: string): Upward {
  const lines = [...walked(state, ctx, office)].flatMap((one) => one.lines);
  const papers = [...new Set(lines.flatMap(({ document }) => document ?? []))];
  const days = ownDaysOf(state.given.time, state.given.whole(), papers as never);
  const dayOf = (document: string | null): string =>
    state.sealed("own day", document === null ? "" : (days[papers.indexOf(document as Id<string>)] ?? ""));
  return {
    office: officeNow(state, office),
    lines: lines.map(({ line, from, to, document }) => ({ line, from, to, day: dayOf(document) })),
  };
}
/** All of that as one digest, shown to nobody: another once any of these lines was recorded, corrected or withdrawn,
 *  though it was put back, or the day of a paper of theirs was drawn or changed. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function upwardMark(state: State, office: string): string {
  const whole = state.given.whole();
  const marks = [...walked(state, whole, office)].flatMap(({ alike }) =>
    alike.map((one) => linesAboveMark(state.given.organisations, one)),
  );
  return state.sealed("upward", ...marks, ...upwardOf(state, whole, office).lines.map(({ line, day }) => line + day));
}

/** The bodies above an office, whatever the days of the lines there, as a call sees them. */
export function aboveOf(state: State, ctx: CallContext, office: string): Parameters<typeof bindingTurnsOn>[4] {
  const read = bodiesAbove(state.given.bindings, ctx, { body: officeNow(state, office), date: null });
  return read.ok ? read.value.above : [];
}

/** What a set of lines leads to from the office, by those alone that are heard of. */
export type Heard = {
  readonly has: (body: string) => boolean;
  /** Whether a line is on some way to the body. */
  readonly leads: (line: string, to: string) => boolean;
};
export function heardOf({ office, lines }: Upward, hears: (line: string) => boolean): Heard {
  const open = lines.filter(({ line }) => hears(line));
  const reach = (start: string, near: "from" | "to", far: "from" | "to", but: string | null = null) => {
    const all = new Set([start]);
    for (const one of all) for (const line of open) if (line[near] === one && one !== but) all.add(line[far]);
    return all;
  };
  const above = reach(office, "from", "to");
  return {
    has: (body) => body !== office && above.has(body),
    leads: (line, to) => {
      const its = open.find((one) => one.line === line);
      return its !== undefined && reach(office, "from", "to", to).has(its.from) && reach(to, "to", "from").has(its.to);
    },
  };
}
/** Whether some eyes may hear of a line, one withdrawn since too: they see every document and event it is seen by, each
 *  event as it was known when the line was recorded (`knewEvent`). One of
 *  which nothing is kept is heard of by nobody. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const hearsLine = ({
  state,
  ctx,
  sees,
}: Pick<Eyes, "state" | "ctx"> & { readonly sees: (id: string) => boolean }) => {
  const known = new Map<string, boolean>();
  return (line: string): boolean => {
    const before = known.get(line);
    if (before !== undefined) return before;
    const by = lineSeenBy(state.given.organisations, idOf(line));
    const hears =
      by !== null &&
      by.documents.every(sees) &&
      by.events.every((event) => eventOf(state.given.time, ctx, event).ok && knewEvent({ state, ctx }, event, by.at));
    known.set(line, hears);
    return hears;
  };
};
