// What this package asks of the catalog, and what accounts do in the catalog's acts: a list taken may end loans and
// brings the built-in AI, whose account the team is given; a team's own AI removed takes the accounts on its plan; and
// one the gateway knows by another name has the keys given for it entered again.
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import { wake } from "./access.ts";
import { type Account, accountsOnPlan, heldAccount, putAccount, putRefused } from "./account.ts";
import { putRemoved } from "./connect.ts";
import { endLoansBy } from "./loans.ts";
import { mark, putMark } from "./marks.ts";
import { forgotten } from "./outside.ts";
import { TEAM } from "./owners.ts";
import { emptyPlace, isEmptied } from "./places.ts";
import { putChange, setting } from "./settings.ts";
import { type AiState, MACHINE, type Put } from "./state.ts";
import { ACCOUNT_NAME_MAX } from "./words.ts";

/** The catalog as it stands, the shipped list judged first. What is read of it is not kept past an await. */
export async function catalogNow(state: AiState): Promise<Catalog.CatalogNow> {
  await state.catalog.ready();
  return state.catalog.now();
}

/** An AI as an account asks it, where it is said how. */
export type ServingAi = Catalog.AskedAi & { readonly form: NonNullable<Catalog.AskedAi["form"]> };
export const isAsked = (one: Catalog.AskedAi): one is ServingAi => one.form !== null;

export const hasEnded = (standing: Catalog.ListedStanding["standing"]): boolean =>
  standing === "lapsed" || standing === "retired";

/** The provider's words that rule unattended work out on an account as it is connected, or `null` where none do. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
export function ruledOutOn(catalog: Catalog.CatalogNow, held: Catalog.OnPlan): readonly Catalog.TermsRead[] | null {
  const said = catalog.unattended(held);
  return said.answer === "ruled_out" ? said.words : null;
}

// ---- the built-in AI's account ----

/** Gives the team an account on the built-in AI, on, once, where the founder chose that the team's account serves
 *  members and there is such a plan. One an administrator connected to it and turned on stands in its place. */
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
// canon:er5np5 — The founder chooses how members reach the assistant
export function giveBuiltIn(state: AiState, put: Put, plans: readonly Catalog.ListedPlan[]): void {
  const reach = setting(state, TEAM, "assistant")?.value;
  if ((reach !== "team" && reach !== "team_and_members") || mark(state, "built_in_given") !== null) return;
  const plan = plans.find(
    (held) => held.kind === "built_in" && held.ways.includes("built_in") && !hasEnded(held.standing.standing),
  );
  if (plan === undefined) return;
  const own = accountsOnPlan(state, plan.plan).find((held) => held.owner.kind === "team" && held.wasEverOn);
  if (own !== undefined) return putMark(put, "built_in_given", own.account);
  const name = plan.name.en ?? Object.values(plan.name)[0] ?? plan.plan;
  const account = putAccount(state, put, {
    owner: TEAM,
    name: [...name].slice(0, ACCOUNT_NAME_MAX).join(""),
    plan: plan.plan,
    presents: { way: "built_in" },
    by: null,
    isOn: true,
  });
  putMark(put, "built_in_given", account);
  putChange(state, put, TEAM, MACHINE, "connected", account, { plan: plan.plan, way: "built_in" });
}

// ---- in the catalog's acts ----

/** What accounts do as a list is taken, a team's own AI removed, or its name at the gateway corrected. What those
 *  concerned presented is no more in their rows, so it is done away with in the same turn as it went; what an act cut
 *  short leaves, the upkeep finds. */
export function onPlans(state: AiState): Catalog.AccountsOnPlans {
  let leaving: readonly Account[] = [];
  return {
    listTaken: (tx, plans) =>
      state.join(tx, (put) => {
        endLoansBy(state, put, plans, MACHINE);
        giveBuiltIn(state, put, plans);
      }),
    planGone: (tx, { plan, aiName, by }) =>
      state.join(tx, (put) => {
        leaving = accountsOnPlan(state, plan);
        for (const held of leaving) putRemoved(state, put, held, by, aiName);
      }),
    // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
    doorChanged: (tx, { plan, by }) =>
      state.join(tx, (put) => {
        leaving = accountsOnPlan(state, plan).filter((held) => putRefused(state, put, held));
        for (const held of leaving) putChange(state, put, held.owner, by, "connection_refused", held.account, null);
      }),
    settled: async (ctx: CallContext | null) => {
      const gone = leaving;
      leaving = [];
      for (const held of gone) {
        const now = heldAccount(state, held.account);
        if (ctx === null || now === null) continue;
        if (now.removed !== null) await forgotten(state, ctx, held);
        // The transaction may have been undone, and the account have changed since: of one that stands, only a place it
        // has no more is emptied.
        else
          for (const place of [held.keyDue, held.place])
            if (place !== now.place && place !== now.keyDue) await emptyPlace(state, place);
      }
      await wake(state);
    },
    keysGone: (plan) => isEmptied(state, plan),
  };
}
