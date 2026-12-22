// Places in the gateway's key store. Each is recorded before anything is put in it and forgotten only once it is
// emptied, so a key left behind by an act cut short is always found.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { wake } from "./access.ts";
import { accept, refuse } from "./outcome.ts";
import { type AiState, MACHINE } from "./state.ts";
import { ACCOUNT, KEY_PLACE } from "./tables.ts";

/** How long a place no account has yet is left alone: longer than a hand-over to the gateway takes. */
export const PLACE_GRACE = 10 * 60_000;

/** Records a new place, drawn at random and used once, and has the alarm set for emptying it, so that however the
 *  connecting it is for ends, a key put in it goes. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function newPlace(state: AiState, by: Actor): Promise<C.KeyPlace> {
  const place = state.draw("key") as C.KeyPlace;
  state.write(by, (put) => put(sql`INSERT INTO ${KEY_PLACE} (place, made_ms) VALUES (${place}, ${state.nowMs()})`));
  await wake(state);
  return place;
}

/** Has a form made by which a key is put at a new place straight from the browser, and answers the place with it. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export async function keyForm(
  state: AiState,
  by: Actor,
  plan: C.ListedPlan,
): Promise<Outcome<{ readonly place: C.KeyPlace; readonly give: C.SecretForm }, C.KeyStoreUnavailable>> {
  const form = state.given.reach.keys?.form ?? null;
  if (form === null) return refuse("key_store_unavailable");
  const place = await newPlace(state, by);
  const give = await form(place, plan);
  return give.ok ? accept({ place, give: give.value }) : give;
}

/** Whether a place is still recorded: one that took too long may have been emptied meanwhile. */
export const keepPlace = (state: AiState, place: C.KeyPlace): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${KEY_PLACE} WHERE place = ${place}`) !== null;

/** Every place no live account has or waits for a key in, with when it was made. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const strayPlaces = (state: AiState): readonly { readonly place: C.KeyPlace; readonly made: number }[] =>
  state
    .rows(
      sql`SELECT place, made_ms FROM ${KEY_PLACE} p WHERE NOT EXISTS (SELECT 1 FROM ${ACCOUNT} a WHERE a.removed_at IS NULL AND (a.place = p.place OR a.key_due = p.place)) ORDER BY made_ms, place`,
    )
    .map((row) => ({ place: row.place as C.KeyPlace, made: Number(row.made_ms) }));

/** Empties a place no account has any more, and answers whether it is empty; one that cannot be now is found again. */
export async function emptyPlace(state: AiState, place: C.KeyPlace | null): Promise<boolean> {
  if (place === null) return true;
  const removed = await (state.given.reach.keys?.remove(place) ?? Promise.resolve(refuse("key_store_unavailable")));
  if (removed.ok) state.write(MACHINE, (put) => put(sql`DELETE FROM ${KEY_PLACE} WHERE place = ${place}`));
  return removed.ok;
}
