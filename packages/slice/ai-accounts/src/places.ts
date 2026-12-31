// Places in the gateway's key store. Each is recorded before anything is put in it and forgotten only once it is
// emptied, so a key left behind by an act cut short is always found.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { wake } from "./access.ts";
import { accept, refuse } from "./outcome.ts";
import { MACHINE } from "./running.ts";
import type { AiState } from "./state.ts";
import { ACCOUNT, KEY_PLACE } from "./tables.ts";

/** How long after a place was made, or after its form lapsed, one no account has is left alone: longer than an act that
 *  makes a place takes to give it to an account, and longer than what a form sent takes to reach the store. */
export const PLACE_GRACE = 10 * 60_000;

/** Records a new place for a key of an account on a plan, drawn at random and used once, and has the alarm set for
 *  emptying it, so that however the connecting it is for ends, a key put in it goes. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function newPlace(state: AiState, by: Actor, plan: Catalog.AiPlanId): Promise<C.KeyPlace> {
  const place = state.draw("key") as C.KeyPlace;
  state.write(by, (put) =>
    put(sql`INSERT INTO ${KEY_PLACE} (place, made_ms, plan) VALUES (${place}, ${state.nowMs()}, ${plan})`),
  );
  await wake(state);
  return place;
}

/** Has a form made by which a key is put at a new place straight from the browser, and answers the place with it. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export async function keyForm(
  state: AiState,
  by: Actor,
  plan: Catalog.ListedPlan,
): Promise<
  Outcome<{ readonly place: C.KeyPlace; readonly give: Catalog.SecretForm }, C.KeyStoreUnavailable | C.KeyStoreNotSetUp>
> {
  const form = state.given.reach.keys?.form ?? null;
  if (form === null) return refuse("key_store_unavailable");
  const place = await newPlace(state, by, plan.plan);
  const give = await form(place, plan);
  if (!give.ok) {
    if (give.code === "key_store_not_set_up") forgetPlace(state, place);
    return give;
  }
  // Recorded before the form is shown to anyone, so a place given up is emptied again once nothing more can be sent to it.
  state.write(by, (put) =>
    put(sql`UPDATE ${KEY_PLACE} SET lapses_ms = ${Date.parse(give.value.lapses)} WHERE place = ${place}`),
  );
  return accept({ place, give: give.value });
}

/** Readies a place for a key that is entered at the gateway's own dashboard. A store that isn't set up couldn't tell that
 *  it came, so none is waited for there. */
export async function placeAtGateway(
  state: AiState,
  by: Actor,
  plan: Catalog.AiPlanId,
): Promise<Outcome<C.KeyPlace, C.KeyStoreUnavailable | C.KeyStoreNotSetUp>> {
  const { keys } = state.given.reach;
  if (keys === null) return refuse("key_store_unavailable");
  const place = await newPlace(state, by, plan);
  if ((await keys.held(place)) !== "key_store_not_set_up") return accept(place);
  forgetPlace(state, place);
  return refuse("key_store_not_set_up");
}

/** Forgets a place at which no key can ever have been put, since the store was not set up as it was made. */
const forgetPlace = (state: AiState, place: C.KeyPlace): void =>
  state.write(MACHINE, (put) => put(sql`DELETE FROM ${KEY_PLACE} WHERE place = ${place}`));

/** Whether a place is still recorded: one that took too long may have been emptied meanwhile. */
export const keepPlace = (state: AiState, place: C.KeyPlace): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${KEY_PLACE} WHERE place = ${place}`) !== null;

/** When a place was made, or `null` where it is recorded no more. */
export function placeMade(state: AiState, place: C.KeyPlace): number | null {
  const row = state.row(sql`SELECT made_ms FROM ${KEY_PLACE} WHERE place = ${place}`);
  return row === null ? null : Number(row.made_ms);
}

/** Every place no live account has or waits for a key in, with the instant from which it can be emptied for good. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const strayPlaces = (state: AiState): readonly { readonly place: C.KeyPlace; readonly due: number }[] =>
  state
    .rows(
      sql`SELECT place, MAX(made_ms, lapses_ms) AS last_ms FROM ${KEY_PLACE} p WHERE NOT EXISTS (SELECT 1 FROM ${ACCOUNT} a WHERE a.removed_at IS NULL AND (a.place = p.place OR a.key_due = p.place)) ORDER BY made_ms, place`,
    )
    .map((row) => ({ place: row.place as C.KeyPlace, due: Number(row.last_ms) + PLACE_GRACE }));

/** Whether no key made for an account of a plan is left at the gateway, nor may still come by a form: a place is
 *  forgotten only once it was emptied after its form lapsed. One recorded with no plan may be of any, unless an account
 *  has it, whose plan is then known. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export const isEmptied = (state: AiState, plan: Catalog.AiPlanId): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${KEY_PLACE} p WHERE COALESCE(p.plan, (SELECT a.plan FROM ${ACCOUNT} a WHERE a.place = p.place OR a.key_due = p.place), ${plan}) = ${plan} LIMIT 1`,
  ) === null;

/** Empties a place no account has any more, and answers whether it is empty. One that cannot be now is found again, and
 *  so is one whose form may still bring a key. */
export async function emptyPlace(state: AiState, place: C.KeyPlace | null): Promise<boolean> {
  if (place === null) return true;
  const removed = await (state.given.reach.keys?.remove(place) ?? Promise.resolve(refuse("key_store_unavailable")));
  if (removed.ok)
    state.write(MACHINE, (put) =>
      put(sql`DELETE FROM ${KEY_PLACE} WHERE place = ${place} AND lapses_ms + ${PLACE_GRACE} <= ${state.nowMs()}`),
    );
  return removed.ok;
}
