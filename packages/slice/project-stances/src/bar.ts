// The project's bar: declared, changed and withdrawn by an owner, and read.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Bar } from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { type ActKept, type BarKept, barKept, writeAct } from "./documents.ts";
import { actingIn, type Eyes, eyesOf } from "./gate.ts";
import { type PageAsked, pageAfter, placeRead } from "./pages.ts";
import type { State } from "./state.ts";
import { accept, refuse, textOf } from "./values.ts";
import { TEXT_MAX, written } from "./words.ts";

type BarAct = Extract<ActKept, { readonly did: "bar" }>;
/** Every act that declared, changed or withdrew the bar, oldest first; the last says what it is. */
export const barActs = (kept: BarKept | null): readonly BarAct[] =>
  (kept?.acts ?? []).filter((act): act is BarAct => act.did === "bar");

const shown = (eyes: Eyes | null, act: BarAct): Omit<C.BarDeclared, "bar"> & { readonly bar: Bar | null } => ({
  bar: act.bar,
  by: act.by,
  at: act.at,
  why: written(eyes, act.act, act.why),
});
/** The bar as an act left it, `null` where that withdrew it or there is none. */
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
export function barFrom(eyes: Eyes | null, act: BarAct | undefined): C.BarDeclared | null {
  if (act === undefined || act.bar === null) return null;
  return { ...shown(eyes, act), bar: act.bar };
}

// canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
export async function declareBarRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly bar: Bar | null; readonly reason: string; readonly was: string | null },
) {
  // Judged before anything else, since a project that names nothing has no scope to open a transaction in.
  const first = actingIn(state, ctx, args.project, "owner");
  if (!first.ok) return first;
  const project: Id<string> = first.value;
  return state.transact(ctx, project, (tx) => {
    const acting = actingIn(state, ctx, project, "owner");
    if (!acting.ok) return acting;
    const kept = barKept(state, project);
    const last = barActs(kept).at(-1);
    if ((last?.act ?? null) !== args.was)
      return refuse("moved", { facts: [{ name: "act", value: last?.act ?? null }] });
    const isSame = canonicalJson((last?.bar ?? null) as JsonValue) === canonicalJson(args.bar as JsonValue);
    if (isSame) return refuse("bar_unchanged");
    const why = textOf(args.reason, TEXT_MAX.reason, "reason");
    if (!why.ok) return why;
    const { act } = writeAct(
      state,
      tx,
      ctx,
      project,
      { kind: "bar", bundle: kept?.bundle ?? null },
      { did: "bar", bar: args.bar, why: { words: why.value, drafted: null } },
    );
    return accept({ bar: barFrom(null, act as BarAct), act: act.act });
  });
}

export async function projectBarRun(state: State, ctx: CallContext, args: { readonly project: string } & PageAsked) {
  const eyes = eyesOf(state, ctx, args.project);
  if (!eyes.ok) return eyes;
  const { project } = eyes.value;
  const place = placeRead(state, project, args.after);
  if (!place.ok) return place;
  const acts = barActs(barKept(state, project));
  const { items, next } = pageAfter(state, project, acts.toReversed(), "falling", args);
  return accept({
    bar: barFrom(eyes.value, acts.at(-1)),
    last: acts.at(-1)?.act ?? null,
    teamDefault: state.given.defaultBar(),
    history: { items: items.map((act) => shown(eyes.value, act)), next, withheld: false, sourceWithheld: false },
  });
}
