// Starting: what is registered with other packages, every op provided, and the handle made.
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { expunge, joinTransaction, sql } from "@civicsmith/kernel-store";
import { registerReliers } from "@civicsmith/slice-following";
import { registerMeetingClock, registerWatchReliers } from "@civicsmith/slice-operations";
import type * as C from "../contract.ts";
import { answerRun, linkRun, planWatchesRun, reliersOf, unlinkRun, watchReliersOf } from "./acts.ts";
import * as D from "./declare.ts";
import { clearRun, expungeNotesRun, flagRun, flagsRun } from "./flags.ts";
import { readConsumer } from "./judged.ts";
import { looksRun, setLooksRun } from "./looked.ts";
import { markRun, marksRun } from "./marks.ts";
import { dropUnnamed, meetingClock, meetingsConsumer, namedRun, nameRun } from "./meetings.ts";
import { forgetNamed, namedConsumer } from "./named.ts";
import { bearingsRun, limitedBears } from "./offers.ts";
import { runIn, State } from "./state.ts";
import { FLAG, FLAG_NOTE, MARK, MEETINGS } from "./tables.ts";
import { keepOrStop, markedChanged } from "./told.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };
type Forgetter = Parameters<typeof registerDocumentForgetter>[2];

/** What goes with a document that is expunged: which entities it names and what an AI
 *  judged of it, which go too where only a passage goes from it;
 *  whose meetings it is about, and the flags on it with their notes, each
 *  leaving its tombstone; and members' marks on it, of which nothing is left, since a tombstone would say that somebody
 *  watched it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:25nyjs — A watch mark is read back only to the member who set it
const forgetIn =
  (state: State): Forgetter =>
  (open, document, ground, by, hold, goes) => {
    const tx = joinTransaction(open, state.given.store);
    forgetNamed(tx, document);
    if (goes === "file") return;
    const keyed = [
      [MEETINGS, { document }],
      [FLAG_NOTE, { item: document }],
      [FLAG, { item: document }],
    ] as const;
    for (const [table, key] of keyed) {
      const left = expunge(tx, table, key, ground, by, hold);
      if (!left.ok && left.code !== "nothing_to_expunge")
        throw new TypeError(`watches: an expunging of ${table.name} was refused (${left.code})`);
    }
    runIn(tx, sql`DELETE FROM ${MARK} WHERE item = ${document}`);
    dropUnnamed(tx);
  };

export const startWatches: typeof C.startWatches = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["slice/following", () => registerReliers(start.following, reliersOf(state))],
    ["slice/operations", () => registerMeetingClock(start.operating, meetingClock(state))],
    ["slice/operations", () => registerWatchReliers(start.operating, watchReliersOf(state))],
    ["intake/withholding", () => registerDocumentForgetter(start.withholding, D.PACKAGE_NAME, forgetIn(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, meetingsConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, namedConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, readConsumer(state))],
    ["kernel/notice", () => registerItemProducer(start.items, limitedBears(state))],
    ["kernel/notice", () => registerItemProducer(start.items, markedChanged(state))],
    ["kernel/notice", () => registerItemProducer(start.items, keepOrStop(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provided = [
    provide(D.nameMeetings, PARSE.nameMeetings, nameRun),
    provide(D.meetingsNamed, PARSE.meetingsNamed, namedRun),
    provide(D.linkWatch, PARSE.linkWatch, linkRun),
    provide(D.unlinkWatch, PARSE.unlinkWatch, unlinkRun),
    provide(D.planWatches, PARSE.planWatches, planWatchesRun),
    provide(D.answerWatchQuestion, PARSE.answerWatchQuestion, answerRun),
    provide(D.markWatched, PARSE.markWatched, markRun),
    provide(D.watchMarks, PARSE.watchMarks, marksRun),
    provide(D.flagSecondLook, PARSE.flagSecondLook, flagRun),
    provide(D.clearSecondLook, PARSE.clearSecondLook, clearRun),
    provide(D.secondLooks, PARSE.secondLooks, flagsRun),
    provide(D.limitedBearings, PARSE.limitedBearings, bearingsRun),
    provide(D.limitedLook, PARSE.limitedLook, looksRun),
    provide(D.setLimitedLooks, PARSE.setLimitedLooks, setLooksRun),
    provide(D.expungeSecondLookNotes, PARSE.expungeSecondLookNotes, expungeNotesRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Watches);
};
