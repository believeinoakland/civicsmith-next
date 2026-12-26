// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import {
  declareMechanicalOperation,
  type RecordHold,
  registerCheck,
  registerEdgeKind,
  registerFocusReader,
} from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { DETERMINATIONS_TYPES, onlyByItsActs, RENEWED_FIELDS } from "./bundles.ts";
import * as comparing from "./comparing.ts";
import { consumer } from "./consumer.ts";
import * as curing from "./curing.ts";
import * as judging from "./determining.ts";
import { expungeFromDeterminations, PARSE_EXPUNGING, runExpunge } from "./expunging.ts";
import { producer } from "./items.ts";
import { determinations, PARSE_LISTING, runDeterminations } from "./listing.ts";
import { PARSE_READING, readDetermination, runReadDetermination } from "./reading.ts";
import * as recording from "./recording.ts";
import { idOf, State } from "./state.ts";
import { ACT } from "./tables.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

/** Registers all that the record is told. The project of a record is that of any act on it. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
function toldToRecord(state: State, record: RecordHold): readonly (() => Registered)[] {
  const focus = (bundle: string) => {
    const row = state.row(sql`SELECT project FROM ${ACT} WHERE on_bundle = ${bundle} ORDER BY n LIMIT 1`);
    return row === null ? refuse("focus_unknown") : accept([idOf(row.project)]);
  };
  return [
    ...DETERMINATIONS_TYPES.map(
      ({ name }) =>
        () =>
          registerFocusReader(record, name, focus),
    ),
    () => registerCheck(record, onlyByItsActs(state)),
    () => {
      const renewing = declareMechanicalOperation(record, "renew_document", RENEWED_FIELDS);
      if (renewing.ok) state.renewing = renewing.value;
      return renewing;
    },
    // canon:8cyw13 — The vocabulary of edge kinds is closed
    () =>
      registerEdgeKind(record, "cures", "the act this records put right the breach that the determination named finds"),
  ];
}

export const startDeterminations: typeof C.startDeterminations = (start) => {
  const state = new State(start);
  const handle: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ...toldToRecord(state, start.record).map((register) => ["kernel/record", register] as const),
    ["kernel/scheduler", () => registerConsumer(start.scheduler, consumer(state))],
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  const provided: readonly ReturnType<typeof provideOp>[] = [
    provide(state, readDetermination, PARSE_READING, runReadDetermination),
    provide(state, determinations, PARSE_LISTING, runDeterminations),
    provide(state, judging.determine, judging.PARSE.determine, judging.runDetermine),
    provide(state, judging.supersede, judging.PARSE.supersede, judging.runSupersede),
    provide(state, judging.reevaluate, judging.PARSE.reevaluate, judging.runReevaluate),
    provide(state, comparing.askForComparison, comparing.PARSE.ask, comparing.runAsk),
    provide(state, comparing.proposeComparison, comparing.PARSE.propose, comparing.runPropose),
    provide(state, comparing.openComparisons, comparing.PARSE.open, comparing.runOpen),
    provide(state, comparing.setComparisonAside, comparing.PARSE.setAside, comparing.runSetAside),
    provide(state, comparing.comparisonFrom, comparing.PARSE.from, comparing.runFrom),
    provide(state, recording.recordConsequence, recording.PARSE.record, recording.runRecord),
    provide(state, recording.reviseConsequence, recording.PARSE.revise, recording.runRevise),
    provide(state, recording.stateAddressed, recording.PARSE.state, recording.runState),
    provide(state, recording.consequencesOf, recording.PARSE.read, recording.runRead),
    provide(state, curing.linkCure, curing.PARSE.link, curing.runLink),
    provide(state, curing.endCure, curing.PARSE.end, curing.runEnd),
    provide(state, expungeFromDeterminations, PARSE_EXPUNGING, runExpunge),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(handle as C.Determinations);
};

/** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
export const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
  state: State,
  op: Op<A, T, K, N>,
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
) =>
  provideOp(
    state.given.ops,
    op,
    async (ctx, given) => {
      const args = parse(given);
      return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
    },
    null,
    null,
  );
