// The reads of a project's stances, and what they give to other packages by a call.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Question } from "@civicsmith/slice-inquiry";
import type { StrengthShown } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { eyesOf } from "./gate.ts";
import { lookAgainAt } from "./look-again.ts";
import { type PageAsked, pageAfter, placeRead } from "./pages.ts";
import { Reader } from "./reader.ts";
import { entryShown, listed, listedWith } from "./shown.ts";
import type { Stance } from "./stance-table.ts";
import { State } from "./state.ts";
import { axesUnder, readingUnder } from "./strength.ts";
import { accept, refuse } from "./values.ts";

type Of = { readonly n: number; readonly stance: Stance; readonly question: Question };
/** The stances a reader is told of, and by what others are kept from them. That something is, is said of the project as
 *  a whole and never of the states asked for, or it would tell how what is kept from them stands. */
// canon:m3nb22 — A count is a disclosure
function toldOf(
  reader: Reader,
  asked: (stance: Stance) => boolean,
  order: (stance: Stance) => number,
): { readonly told: readonly Of[]; readonly withheld: boolean; readonly sourceWithheld: boolean } {
  let withheld = false;
  let sourceWithheld = false;
  const told: Of[] = [];
  for (const stance of reader.stances()) {
    const question = reader.question(stance.question);
    if (question.told === null) {
      if (question.by === "source") sourceWithheld = true;
      else withheld = true;
    } else if (asked(stance)) told.push({ n: order(stance), stance, question: question.told });
  }
  return { told, withheld, sourceWithheld };
}

type Read<T> = Outcome<T, C.NotForYou | C.PositionMalformed>;
export async function stancesRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly states: readonly C.StanceState[] | null } & PageAsked,
): Promise<Read<C.ProjectsPage<C.StanceListed>>> {
  const eyes = eyesOf(state, ctx, args.project);
  if (!eyes.ok) return eyes;
  const place = placeRead(state, eyes.value.project, args.after);
  if (!place.ok) return place;
  const reader = new Reader(state, eyes.value);
  const { told, ...kept } = toldOf(
    reader,
    (stance) => (args.states === null ? stance.state !== "left" : args.states.includes(stance.state)),
    ({ last }) => last.n,
  );
  const lastFirst = told.toSorted((a, b) => b.n - a.n);
  const { items, next } = pageAfter(state, eyes.value.project, lastFirst, "falling", args);
  const shown = await Promise.all(items.map(({ stance, question }) => listed(reader, stance, question)));
  return accept({ items: shown, next, ...kept });
}

// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
// canon:apbm80 — Finds that cut against what members expect are shown as prominently as those that support it
export async function whereEvidenceStandsRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string } & PageAsked,
): Promise<Read<C.ProjectsPage<C.StanceListed & { readonly reading: C.ProjectReading }>>> {
  const eyes = eyesOf(state, ctx, args.project);
  if (!eyes.ok) return eyes;
  const place = placeRead(state, eyes.value.project, args.after);
  if (!place.ok) return place;
  const reader = new Reader(state, eyes.value);
  const { told, ...kept } = toldOf(
    reader,
    (stance) => stance.state !== "left",
    ({ drawn }) => drawn.n,
  );
  const asDrawn = told.toSorted((a, b) => a.n - b.n);
  const { items, next } = pageAfter(state, eyes.value.project, asDrawn, "rising", args);
  const shown = await Promise.all(
    items.map(async ({ stance, question }) => ({
      ...(await listed(reader, stance, question)),
      reading: await readingUnder(reader, question.id, stance),
    })),
  );
  return accept({ items: shown, next, ...kept });
}

/** One stance with the question it is on, as a call may read it. */
export type StanceOpened = { readonly reader: Reader; readonly stance: Stance; readonly question: Question };
export function stanceOpened(
  state: State,
  ctx: CallContext,
  project: unknown,
  named: unknown,
): Outcome<StanceOpened, C.NotForYou | "question_unknown" | C.NotDrawnOn> {
  const eyes = eyesOf(state, ctx, project);
  if (!eyes.ok) return eyes;
  const reader = new Reader(state, eyes.value);
  const question = reader.question(named);
  if (question.told === null) return refuse("question_unknown");
  const stance = reader.stances().find((one) => one.question === question.told.id);
  return stance === undefined ? refuse("not_drawn_on") : accept({ reader, stance, question: question.told });
}
/** The stance, its reading and what of it is to be looked at again. */
export async function stanceWhole({ reader, stance, question }: StanceOpened) {
  const lookAgain = await lookAgainAt(reader, stance, question);
  return {
    stance: listedWith(reader, stance, question, lookAgain),
    reading: await readingUnder(reader, question.id, stance),
    lookAgain,
  };
}

export async function readStanceRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly question: string } & PageAsked,
): Promise<
  Outcome<
    {
      readonly stance: C.StanceListed;
      readonly reading: C.ProjectReading;
      readonly axes: StrengthShown["axes"] | null;
      readonly lookAgain: C.LookAgain;
      readonly record: C.ProjectsPage<C.StanceEntry>;
    },
    C.NotForYou | "question_unknown" | C.NotDrawnOn | C.PositionMalformed
  >
> {
  const opened = stanceOpened(state, ctx, args.project, args.question);
  if (!opened.ok) return opened;
  const { reader, stance, question } = opened.value;
  const { project } = reader.eyes;
  const place = placeRead(state, project, args.after);
  if (!place.ok) return place;
  // An act with words says of each that it is withheld; a statement applied has none, and is left out whole.
  const kept = new Map(
    stance.acts.filter(({ did }) => did === "applied").map((act) => [act, reader.keeps(act)] as const),
  );
  const isKept = (by: "withheld" | "source"): boolean => [...kept.values()].includes(by);
  const entries = stance.acts.flatMap((act) => {
    const entry = (kept.get(act) ?? null) === null ? entryShown(reader, stance, act) : null;
    return entry === null ? [] : [{ n: act.n, entry }];
  });
  const { items, next } = pageAfter(state, project, entries.toReversed(), "falling", args);
  return accept({
    ...(await stanceWhole(opened.value)),
    axes: await axesUnder(reader, question.id, stance),
    record: {
      items: items.map(({ entry }) => entry),
      next,
      withheld: isKept("withheld"),
      sourceWithheld: isKept("source"),
    },
  });
}

export const readingOf: typeof C.readingOf = async (stances, ctx, project, named) => {
  const state = State.of(stances);
  const eyes = eyesOf(state, ctx, project);
  if (!eyes.ok) return eyes;
  const reader = new Reader(state, eyes.value);
  const question = reader.question(named);
  if (question.told === null) return refuse("question_unknown");
  const { id } = question.told;
  return accept(await readingUnder(reader, id, reader.stances().find((one) => one.question === id) ?? null));
};
