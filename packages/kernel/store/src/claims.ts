// Claims on keys, kept in each scope apart from the leases on bundles. A claim is told from every other by a mark drawn
// when it is made, so ending one never ends a later claim on the same key, whoever holds it.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { Actor, Claim, ClaimHeld, ClaimKeyMalformed, PackageStore, TermMalformed } from "../contract.ts";
import { endOfTerm } from "./leases.ts";
import { isActor } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { claimsOf, Handle } from "./state.ts";

const KEY_LIMIT = 512;

// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
export function acquireClaim(
  store: PackageStore,
  key: string,
  actor: Actor,
  termMilliseconds: number,
): Outcome<
  Claim,
  ClaimHeld | ClaimKeyMalformed | TermMalformed,
  { readonly heldBy?: Actor; readonly until?: Instant }
> {
  const handle = Handle.of(store);
  if (!isActor(actor)) throw new TypeError("a claim is held by a named actor");
  if (typeof key !== "string" || key === "" || key.length > KEY_LIMIT) return refuse("claim_key_malformed");
  const state = handle.store;
  const now = state.clock.now();
  const ends = endOfTerm(now, termMilliseconds);
  if (ends === null) return refuse("term_malformed");
  const claims = claimsOf(handle.scope);
  return state.engine.transactionSync(() => {
    // Claims that have run out are cleared here, by whoever claims next, so none is kept long after it ends.
    state.exec(`DELETE FROM ${claims} WHERE expires <= ?`, now);
    const [held] = state.exec(
      `SELECT holder, expires FROM ${claims} WHERE owner = ? AND project = ? AND claimed = ?`,
      handle.owner.name,
      handle.project ?? "",
      key,
    );
    if (held !== undefined) {
      return refuse("claim_held", {
        heldBy: String(held.holder) as Actor,
        until: instantAt(Number(held.expires), "millisecond"),
      });
    }
    const drawn = new Uint8Array(16);
    state.randomness.fill(drawn);
    const mark = [...drawn].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    state.exec(
      `INSERT INTO ${claims} (owner, project, claimed, holder, expires, mark) VALUES (?, ?, ?, ?, ?, ?)`,
      handle.owner.name,
      handle.project ?? "",
      key,
      actor,
      ends,
      mark,
    );
    return accept({ key, holder: actor, expires: instantAt(ends, "millisecond"), mark });
  });
}

// canon:amzw46 — A claim carries its time and expires by itself
export function releaseClaim(store: PackageStore, claim: Claim): boolean {
  const handle = Handle.of(store);
  const state = handle.store;
  const [ended] = state.exec(
    `DELETE FROM ${claimsOf(handle.scope)} WHERE owner = ? AND project = ? AND claimed = ? AND mark = ? RETURNING expires`,
    handle.owner.name,
    handle.project ?? "",
    claim.key,
    claim.mark,
  );
  return ended !== undefined && Number(ended.expires) > state.clock.now();
}
