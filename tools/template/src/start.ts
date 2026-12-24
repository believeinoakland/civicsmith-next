// Starting: what is registered with other packages, every op provided, and the handle made; the slots, filled after it;
// and what other packages read through the handle.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { askRun, expungeRun, noteRun, notesRun, settleRun, writeRun } from "./acts.ts";
import { goneConsumer } from "./consumer.ts";
import * as D from "./declare.ts";
import { producer } from "./items.ts";
import { noteSeen, State } from "./state.ts";
import { UNDER_HOLD } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startNotes: typeof C.startNotes = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    // From here a note's id is one the record knows: an edge may name it, and `heldAndVisible` answers for it.
    ["kernel/record", () => registerRowKind(start.record, D.NOTE_ID, (id, ctx) => noteSeen(state, ctx, id) !== null)],
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, goneConsumer(state))],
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
    provide(D.note, PARSE.note, noteRun),
    provide(D.notes, PARSE.notes, notesRun),
    provide(D.writeNote, PARSE.writeNote, writeRun),
    provide(D.settleNote, PARSE.settleNote, settleRun),
    provide(D.askAboutNote, PARSE.askAboutNote, askRun),
    provide(D.expungeNote, PARSE.expungeNote, expungeRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Notes);
};

export const registerNoteUse: typeof C.registerNoteUse = (handle, reader) => {
  const state = State.of(handle);
  if (state.use !== null) return refuse("note_use_registered");
  state.use = reader;
  return accept(true);
};

export const notesExpungedUnderHold: typeof C.notesExpungedUnderHold = (handle, after, limit) => {
  const acts = State.of(handle)
    .rows(sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after} ORDER BY position LIMIT ${limitOf(limit, 200)}`)
    .map((row) => ({
      position: Number(row.position),
      note: String(row.note),
      by: String(row.by_actor),
      at: String(row.at),
      hold: String(row.hold),
    }));
  return { acts, next: acts.at(-1)?.position ?? after } as unknown as ReturnType<typeof C.notesExpungedUnderHold>;
};
