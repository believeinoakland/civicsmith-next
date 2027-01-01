// How often each wizard is finished: a number for each, and nothing of who or when.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { timesOf } from "./reads.ts";
import { runIn, type State, shipped, standingOf } from "./state.ts";
import { FINISHED } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** The one name a wizard is counted under, or `null` where no wizard has it. */
const named = (state: State, wizard: string): C.WizardRef | null => {
  if (shipped(state, wizard) !== null) return wizard as C.LibraryWizardId;
  return standingOf(state, wizard)?.script ?? null;
};

// canon:p6cndm — Wherever wizards begin, a standard mark in a standard place: hover shows them and how often members finish them; a click starts or records one
export async function finishRun(state: State, ctx: CallContext, args: { readonly wizard: string }) {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return refuse("not_a_session");
  // With no caller, or the store's own columns would say who finished it last.
  return state.transact(null, (tx) => {
    const wizard = named(state, args.wizard);
    if (wizard === null || standingOf(state, wizard)?.inUse === null) return refuse("wizard_unknown");
    runIn(
      tx,
      sql`INSERT INTO ${FINISHED} (wizard, times) VALUES (${wizard}, 1) ON CONFLICT (wizard) DO UPDATE SET times = times + 1`,
    );
    return accept({ wizard });
  });
}

export async function timesRun(state: State, _ctx: CallContext, args: { readonly wizards: readonly string[] }) {
  const finished = args.wizards.map((asked) => {
    const wizard = named(state, asked);
    return wizard === null ? null : timesOf(state, wizard);
  });
  return accept({ finished });
}
