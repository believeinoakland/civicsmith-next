// Reading a project's questions: the list, one with its record, and where the evidence stands on them all.
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { pageOf } from "./positions.ts";
import { entryOf, lastFirst, lookAgain, type Read, readingOf, stanceListed, stanceShown } from "./reading.ts";
import type { RunOf } from "./runs.ts";
import { given } from "./selection.ts";
import { type Reading, readAs, type StanceHeld } from "./sight.ts";

const visible = (reading: Reading, all: readonly StanceHeld[]) =>
  given(
    reading,
    all,
    ({ stance }) => reading.eyes.question(stance.question) !== null,
    ({ stance }) => stance.question,
  );

// canon:37c2ek — A question can serve several projects, each with its own relationship to it
export const stancesRun: RunOf<typeof C.stances> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const { states } = args;
  const isAsked = ({ stance }: StanceHeld): boolean =>
    states === null ? stance.state !== "left" : states.includes(stance.state);
  const { items, ...kept } = visible(reading, reading.stances().filter(isAsked).sort(lastFirst));
  const list = ["stances", args.project, ...(states ?? ["any"])];
  const page = pageOf(list, items, ({ book }) => book.id, args.after, args.limit);
  if (!page.ok) return page;
  const listed: C.StanceListed[] = [];
  for (const held of page.value.items) {
    const one = await stanceListed(reading, held);
    if (one !== null) listed.push(one);
  }
  return accept({ ...kept, items: listed, next: page.value.next });
};

// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export const readRun: RunOf<typeof C.readStance> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const asked = reading.eyes.question(args.question);
  if (asked === null || reading.tellsOfSource(asked.id)) return refuse("question_unknown");
  const held = reading.stance(asked.id);
  if (held === null) return refuse("not_drawn_on");
  const said = reading.said(held.book.id);
  const entries = held.book.acts.flatMap((act) => entryOf(reading, said, asked.id, act) ?? []).reverse();
  const { items, ...kept } = given(
    reading,
    entries,
    () => true,
    ({ act }) => act,
  );
  const page = pageOf(["stance", args.project, asked.id], items, ({ act }) => act, args.after, args.limit);
  if (!page.ok) return page;
  const { look } = await lookAgain(reading, held);
  const stance = stanceShown(reading, held, look, said) as C.StanceListed;
  const { reading: shown } = (await readingOf(reading, asked.id)) as Read;
  return accept({ stance, reading: shown, lookAgain: look, record: { ...kept, ...page.value } });
};

// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
// canon:apbm80 — Finds that cut against what members expect are shown as prominently as those that support it
// canon:xzzwvq — Each finding's own strength is shown beside the project's bar
export const evidenceRun: RunOf<typeof C.whereEvidenceStands> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const { items, ...kept } = visible(
    reading,
    reading.stances().filter(({ stance }) => stance.state !== "left"),
  );
  const page = pageOf(["evidence", args.project], items, ({ book }) => book.id, args.after, args.limit);
  if (!page.ok) return page;
  const listed: (C.StanceListed & { readonly reading: C.ProjectReading })[] = [];
  for (const held of page.value.items) {
    const stance = await stanceListed(reading, held);
    const found = await readingOf(reading, held.stance.question);
    if (stance !== null && found !== null) listed.push({ ...stance, reading: found.reading });
  }
  return accept({ ...kept, items: listed, next: page.value.next });
};
