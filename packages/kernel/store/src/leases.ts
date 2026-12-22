// Leases on bundles, kept in each scope beside the bundles leased. A lease is its holder and the moment it ends; it is
// live until then and needs no one to end it.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { Actor, Lease, LeaseHeld, PackageStore, TermMalformed } from "../contract.ts";
import { isActor } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { Handle, leasesOf } from "./state.ts";

// The last moment an instant can be written for.
const LAST_MOMENT = Date.UTC(9999, 11, 31, 23, 59, 59, 999);

/** When a term beginning now ends, or `null` for a term that is not one: not a positive whole number of milliseconds,
 *  or one that ends past every instant that can be written. */
export function endOfTerm(now: number, termMilliseconds: number): number | null {
  if (!Number.isSafeInteger(termMilliseconds) || termMilliseconds <= 0) return null;
  const ends = now + termMilliseconds;
  return ends > LAST_MOMENT ? null : ends;
}

const holderOf = (handle: Handle, bundle: string): { holder: string; expires: number } | null => {
  const [row] = handle.store.exec(`SELECT holder, expires FROM ${leasesOf(handle.scope)} WHERE bundle = ?`, bundle);
  return row === undefined ? null : { holder: String(row.holder), expires: Number(row.expires) };
};

// canon:f0tttn — Lease
// canon:6zg5ny — A lease is held by a named actor and expires by itself
export function acquireLease(
  store: PackageStore,
  bundle: Id<string>,
  actor: Actor,
  termMilliseconds: number,
): Outcome<Lease, LeaseHeld | TermMalformed, { readonly heldBy?: Actor; readonly until?: Instant }> {
  const handle = Handle.of(store);
  if (!isActor(actor)) throw new TypeError("a lease is held by a named actor");
  const state = handle.store;
  const now = state.clock.now();
  const expires = endOfTerm(now, termMilliseconds);
  if (expires === null) return refuse("term_malformed");
  return state.engine.transactionSync(() => {
    const held = holderOf(handle, bundle);
    if (held !== null && held.holder !== actor && held.expires > now) {
      return refuse("lease_held", {
        heldBy: held.holder as Actor,
        until: instantAt(held.expires, "millisecond"),
      });
    }
    state.exec(
      `INSERT INTO ${leasesOf(handle.scope)} (bundle, holder, expires) VALUES (?, ?, ?) ON CONFLICT (bundle) DO UPDATE SET holder = excluded.holder, expires = excluded.expires`,
      bundle,
      actor,
      expires,
    );
    return accept({ holder: actor, expires: instantAt(expires, "millisecond") });
  });
}

// An actor's own lease that has already run out is cleared too, but was ended by its term, not by this call.
// canon:6zg5ny — A lease is held by a named actor and expires by itself
export function releaseLease(store: PackageStore, bundle: Id<string>, actor: Actor): boolean {
  const handle = Handle.of(store);
  const state = handle.store;
  return state.engine.transactionSync(() => {
    const held = holderOf(handle, bundle);
    if (held === null || held.holder !== actor) return false;
    state.exec(`DELETE FROM ${leasesOf(handle.scope)} WHERE bundle = ? AND holder = ?`, bundle, actor);
    return held.expires > state.clock.now();
  });
}
