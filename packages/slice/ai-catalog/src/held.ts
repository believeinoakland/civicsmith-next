// What this package answers to those whose accounts are on its plans and who use its AIs, and what they do in its acts.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { leftAtGateway } from "./at-gateway.ts";
import { type AiView, Catalog, judgeShipped } from "./catalog.ts";
import { checksFor, checksOf } from "./checks.ts";
import { allowedAt, reasonsOn, type Terms, termsFor } from "./offers.ts";
import { accept, refuse } from "./outcome.ts";
import { TEAM } from "./owners.ts";
import { changesOf, keptAway, setting } from "./settings.ts";
import { AiState } from "./state.ts";
import { GONE_MODEL, OWN_AI_TEST } from "./tables.ts";

const askedOn = (view: AiView, { plan, way }: C.OnPlan): C.AskedAi => ({
  ai: view.ai,
  name: view.name,
  model: view.model,
  answersAs: view.answersAs,
  recipient: view.recipient,
  address: view.address,
  prices: view.prices(plan),
  form: view.formOn(plan, way),
});

/** The catalog as it stands. What binds some work is read once, however many AIs are judged for it. */
function now(state: AiState): C.CatalogNow {
  const catalog = new Catalog(state);
  const bound = new Map<string, Terms>();
  return {
    list: catalog.listState,
    plans: catalog.plans,
    plan: (plan) => catalog.plan(plan),
    warnedSince: (plan) => catalog.warnedSince(plan),
    unattended: (on) => catalog.unattendedOn(on),
    ai: (ai) => catalog.ai(ai)?.entry ?? null,
    asked: (on) => catalog.reachedBy(on.plan).map((view) => askedOn(view, on)),
    offered: (ai, on, { part, project, member }) => {
      const view = catalog.ai(ai);
      // One there is none of is offered by nothing this release can read.
      if (view === null) return [{ why: "needs_newer_release" }];
      const work = JSON.stringify([project, member]);
      const terms = bound.get(work) ?? termsFor(state, project, member);
      bound.set(work, terms);
      return reasonsOn(catalog, view, part, terms, on);
    },
    knows: (recipient) => catalog.knows(recipient),
    allowed: (project) => allowedAt(state, project),
    checksOf: (owner) => checksOf(state, owner),
    checksFor: (project, member) => checksFor(state, project, member),
    keptAway: (of) => keptAway(state, of),
    get retestsOffSince() {
      const retests = setting(state, TEAM, "retests");
      return retests?.value === false ? retests.at : null;
    },
    get testsOver() {
      return state
        .rows(
          sql`SELECT test FROM ${OWN_AI_TEST} WHERE state = ${"found"} OR state = ${"failed"} ORDER BY made_ms, test`,
        )
        .map((row) => row.test as C.AiTestId);
    },
    get atGateway() {
      return [
        ...catalog.own.flatMap(({ ai: { ai, atGateway } }) =>
          atGateway.state === "to_be_typed" ? [{ needs: "name", ai } as const] : [],
        ),
        ...leftAtGateway(state),
      ];
    },
  };
}

export function catalogHeld(root: C.AiCatalogRoot): C.CatalogHeld {
  const state = AiState.of(root);
  return Object.freeze({
    ready: () => judgeShipped(state),
    now: () => now(state),
    modelGone: (tx, { ai, plan, names }) => {
      // The model that went may have been corrected since; what is asked for now is not the one.
      const view = new Catalog(state).ai(ai);
      if (view !== null && !names.includes(view.model)) return;
      state.join(tx, (put) =>
        put(sql`INSERT INTO ${GONE_MODEL} (plan, ai) VALUES (${plan}, ${ai}) ON CONFLICT (plan, ai) DO NOTHING`),
      );
    },
    changes: (of, from, limit) => changesOf(state, of, from, limit),
  } satisfies C.CatalogHeld);
}

export function registerAccountsOnPlans(
  root: C.AiCatalogRoot,
  accounts: C.AccountsOnPlans,
): ReturnType<typeof C.registerAccountsOnPlans> {
  const state = AiState.of(root);
  if (state.accounts !== null) return refuse("accounts_registered");
  state.accounts = accounts;
  return accept(true);
}
