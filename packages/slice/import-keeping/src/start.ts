// Starting: an imported edition known to the record as a kind of row, the consumers registered, every op provided, and
// the two handles made; and the slot that is filled after it.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type LookNature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import { arm, type ConsumerSpec, parsePhase, registerConsumer } from "@civicsmith/kernel-scheduler";
import { fileKindOf } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { checkDue, checkOn } from "./checking.ts";
import { fileDue, fileOn } from "./consumer.ts";
import * as D from "./declare.ts";
import { editionOf, isGone } from "./editions.ts";
import { IMPORTED_EDITION_ID } from "./ids.ts";
import { accept, must, refuse } from "./outcome.ts";
import { calculationsRun, checkRun, gapsRun, materialsRun } from "./reads.ts";
import { HeldState, handlesOf, writingOf } from "./state.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

/** After the packages whose work these rest on: capture files what a case brought before it is scanned. */
const PHASE = must(parsePhase(6), "the phase of import-keeping's consumers");
// canon:m7q03v — What hangs on the alarm
// canon:mx4jbd — A consumer declares when it wakes, whether it is due, and what to do; the work is its owner's
function consumersOf(state: HeldState): readonly ConsumerSpec[] {
  const consumer = (
    name: C.HeldCaseConsumer,
    due: (state: HeldState) => ReturnType<ConsumerSpec["wake"]>,
    run: (state: HeldState, ctx: CallContext) => ReturnType<ConsumerSpec["run"]>,
  ): ConsumerSpec => ({
    name,
    phase: PHASE,
    holdsItself: false,
    wake: () => due(state),
    due: () => due(state),
    run: (ctx) => run(state, ctx),
  });
  return [consumer("import-check", checkDue, checkOn), consumer("import-file", fileDue, fileOn)];
}

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startImportKeeping: typeof C.startImportKeeping = (start) => {
  if (fileKindOf(start.files) !== "imported")
    throw new TypeError("import-keeping: the file store given is not of imported files");
  const state = new HeldState(start);
  // Drawn now, so that no read has to.
  state.secret();
  const registrations: readonly (readonly [string, () => Registered])[] = [
    [
      "kernel/record",
      () =>
        // canon:aj9ta0 — Every edge's target resolves
        registerRowKind(
          start.record,
          IMPORTED_EDITION_ID,
          (id, ctx) => ctx.class !== "stranger" && (editionOf(state, id) !== null || isGone(state, id)),
        ),
    ],
    ...consumersOf(state).map(
      (consumer) => ["kernel/scheduler", () => registerConsumer(start.scheduler, consumer)] as const,
    ),
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }

  /** Provides an op whose arguments are read by its own parser first, so that a package's call is held to the same
   *  checks as a request from outside. */
  const provide = <A, T extends JsonValue, Codes extends string>(
    op: Op<A, T, Codes, LookNature>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: HeldState, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<Codes>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (_ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, args.value) : (args as unknown as Outcome<T, Codes, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  for (const provided of [
    provide(D.importedCheck, PARSE.importedCheck, checkRun),
    provide(D.importedGaps, PARSE.importedGaps, gapsRun),
    provide(D.importedCalculations, PARSE.importedCalculations, calculationsRun),
    provide(D.importedMaterials, PARSE.importedMaterials, materialsRun),
  ])
    if (!provided.ok) return refuse(provided.code);
  return accept(handlesOf(state));
};

export const registerImportsHeldTold: typeof C.registerImportsHeldTold = (writing, told) => {
  const state = writingOf(writing);
  if (state.told !== null) return refuse("imports_held_told_registered");
  state.told = told;
  return accept(true);
};

export const armImportsHeld: typeof C.armImportsHeld = (writing) => arm(writingOf(writing).given.scheduler);
