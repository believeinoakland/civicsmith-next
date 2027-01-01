// Starting: every op provided, and the handle made; the slot, filled after it; and what `slice/registers` reads and has
// removed through the handle.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerFileReferences, registerFocusReader } from "@civicsmith/kernel-record";
import { expunge, joinTransaction, type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { correctRun, nameRun, registersRun } from "./acts.ts";
import { lookHeldRun, lookRun, measureRun } from "./asked.ts";
import * as D from "./declare.ts";
import { describe, limitOn, shownTo } from "./described.ts";
import { describedThen } from "./reading.ts";
import { State } from "./state.ts";
import { STATED, TABLES } from "./tables.ts";
import { accept, isNamed, must, refuse } from "./values.ts";

export const startRegisterList: typeof C.startRegisterList = (start) => {
  const state = new State(start);
  const held: object = state;
  const registered = registerFileReferences(start.record, D.NAMED_REGISTER, () => []);
  if (!registered.ok) return refuse("registration_refused", { package: "kernel/record", packageCode: registered.code });
  // A register is the whole team's, whoever named it.
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  const focus = registerFocusReader(start.record, D.NAMED_REGISTER, () => accept([]));
  if (!focus.ok) return refuse("registration_refused", { package: "kernel/record", packageCode: focus.code });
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
    provide(D.registers, PARSE.registers, registersRun),
    provide(D.measureRegister, PARSE.measureRegister, measureRun),
    provide(D.lookAtRegister, PARSE.lookAtRegister, lookRun),
    provide(D.lookAtHeldRegister, PARSE.lookAtHeldRegister, lookHeldRun),
    provide(D.nameRegister, PARSE.nameRegister, nameRun),
    provide(D.correctRegister, PARSE.correctRegister, correctRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.RegisterList);
};

export const REGISTER_LIST_READINGS: OwnerReadings = Object.freeze({
  owner: D.PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
export const registerListRebuild: typeof C.registerListRebuild = (list) => {
  State.of(list);
  return { owner: D.PACKAGE_NAME, tables: [], rebuild: () => null };
};

export const registerRegisterUse: typeof C.registerRegisterUse = (list, use) => {
  const state = State.of(list);
  if (state.use !== null) return refuse("slot_filled");
  state.use = use;
  return accept(true);
};

// ---- for `slice/registers` ----

export const registerOf: typeof C.registerOf = (list, ctx, register) => {
  const state = State.of(list);
  const now = state.now();
  const one = describe(state, now, register);
  return one === null ? null : shownTo(state, now, ctx, one);
};
export const describedNow: typeof C.describedNow = (list, register) => {
  const state = State.of(list);
  const now = state.now();
  const one = describe(state, now, register);
  return one === null ? null : { then: describedThen(one), useLimit: limitOn(state, now, one) };
};

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetStatedWords: typeof C.forgetStatedWords = (list, tx, register, ground, by, hold) => {
  const state = State.of(list);
  if (!isNamed(register)) return accept(null);
  const [stands, ...before] = state
    .rows(sql`SELECT n, said FROM ${STATED} WHERE register = ${register} ORDER BY n DESC`)
    .map(({ n, said }) => ({ n: Number(n), said: JSON.parse(String(said)) as C.RegisterStated }));
  if (stands === undefined || before.length === 0) return accept(null);
  const joined = joinTransaction(tx, state.given.store);
  for (const { n } of before) {
    const gone = expunge(joined, STATED, { register, n }, ground, by, hold);
    if (gone.ok) continue;
    const { code } = gone;
    // The ground and the hold are the same for each, so what refuses one refuses the first, before anything is written.
    if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return refuse(code);
    must(gone, "an expunging of what was said");
  }
  const wordsOf = ({ name, source, address }: C.RegisterStated): readonly string[] => [name, source, address];
  const kept = new Set(wordsOf(stands.said));
  return accept([...new Set(before.flatMap(({ said }) => wordsOf(said)))].filter((words) => !kept.has(words)));
};
