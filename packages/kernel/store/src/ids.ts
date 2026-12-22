// Id allocation and recording. The ledger is the store's own, kept in the head: every id allocated or recorded is held
// there, so none is issued twice, purge or not. An id's stem (its prefix, year and core, without its slug) is what is
// kept unique, so two ids never differ by their slug alone.
//
// The ledger's tables are named for the head, and are written in the storage object and the commit of the caller's
// transaction, whatever its scope: that is the head only while every scope shares one storage object, as it does
// until the scopes are split (harvest map §6 item 205). A split serves allocation from a block reserved from the head
// ahead of time, so these writes move there and the contract's signatures stand (contracts/g1-grammar-store.md).
// canon:pxc401 — No package, the store included, assumes the whole record is in one database
import {
  composeId,
  type Id,
  type IdKind,
  instantAt,
  type Outcome,
  type Slug,
  type SlugMismatch,
  type YearMalformed,
} from "@civicsmith/kernel-grammar";
import type { IdSpent, IdsExhausted, KindUndeclared, Transaction } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { COUNTERS, IDS, type StoreState, Tx } from "./state.ts";

const TAIL_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
const TAIL_LENGTH = 16;
// The largest multiple of 36 not above 256: a byte at or past it is drawn again, so each character is equally likely.
const FAIR_BYTES = 252;
// Draws of a free opaque id before allocation gives up.
const OPAQUE_TRIES = 64;
// Bytes past the fair range drawn in a row before the randomness given is taken to be broken.
const UNFAIR_LIMIT = 1024;

const stemOf = (id: string): string => id.split("-").slice(0, 3).join("-");

// Whether the package that writes through the transaction declared the kind.
function declares(tx: Tx, kind: IdKind<string>): boolean {
  return tx.handle.owner.idKinds.some(
    (own) =>
      own === kind ||
      (own.prefix === kind.prefix &&
        own.form === kind.form &&
        own.legacyForm === kind.legacyForm &&
        own.slugged === kind.slugged &&
        own.legacySlugged === kind.legacySlugged),
  );
}

const stemHeld = (state: StoreState, stem: string): boolean =>
  state.exec(`SELECT 1 AS held FROM ${IDS} WHERE stem = ? LIMIT 1`, stem).length > 0;

/** Records an id carried from elsewhere, where the ledger does not hold it. */
// canon:bj5zn3 — An id is unique within one instance and never reissued
export function recordCarried(state: StoreState, id: string): void {
  if (state.exec(`SELECT 1 AS held FROM ${IDS} WHERE id = ?`, id).length === 0) recordInLedger(state, id, "recorded");
}

/** Sets the number the ids of a prefix and year are counted on from, never back. */
export function countFrom(state: StoreState, prefix: string, year: number, from: number): void {
  state.exec(
    `INSERT INTO ${COUNTERS} (stem, next) VALUES (?, ?) ON CONFLICT (stem) DO UPDATE SET next = max(next, excluded.next)`,
    `${prefix}-${year}`,
    from,
  );
}

function recordInLedger(state: StoreState, id: string, source: "allocated" | "recorded"): void {
  state.exec(
    `INSERT INTO ${IDS} (id, stem, at, source) VALUES (?, ?, ?, ?)`,
    id,
    stemOf(id),
    instantAt(state.clock.now(), "millisecond"),
    source,
  );
}

// One opaque core: sixteen characters, each drawn fairly from the randomness given.
function drawTail(state: StoreState): string {
  const byte = new Uint8Array(1);
  let tail = "";
  let unfair = 0;
  while (tail.length < TAIL_LENGTH) {
    state.randomness.fill(byte);
    const drawn = byte[0] ?? FAIR_BYTES;
    if (drawn < FAIR_BYTES) {
      tail += TAIL_ALPHABET[drawn % TAIL_ALPHABET.length];
      unfair = 0;
    } else if (++unfair >= UNFAIR_LIMIT) {
      throw new Error("the randomness given draws no fair byte");
    }
  }
  return tail;
}

// canon:y3v11t — A canonical id is assigned at creation and never changes
// canon:bj5zn3 — An id is unique within one instance and never reissued
// canon:d6fmy1 — The id ledger stays in the head, and an id is minted before the commit that uses it
export function allocateId<P extends string>(
  tx: Transaction,
  kind: IdKind<P>,
  year: number,
  slug: Slug | null,
): Outcome<Id<P>, KindUndeclared | IdsExhausted | YearMalformed | SlugMismatch> {
  const held = Tx.of(tx);
  if (!declares(held, kind)) return refuse("kind_undeclared");
  const state = held.handle.store;
  const written = composeId(kind, year, kind.form === "sequential" ? "0001" : "0".repeat(TAIL_LENGTH), slug);
  if (!written.ok) return refuse(written.code === "year_malformed" ? "year_malformed" : "slug_mismatch");
  const id = kind.form === "sequential" ? nextSequential(state, kind, year, slug) : nextOpaque(state, kind, year, slug);
  if (id === null) return refuse("ids_exhausted");
  recordInLedger(state, id, "allocated");
  held.root.minted = true;
  return accept(id);
}

// The counter's next number whose id the ledger does not hold, written with four digits or more and never cut; the
// counter is stepped past it. A number already held, as one recorded from another instance is, is passed over.
function nextSequential<P extends string>(state: StoreState, kind: IdKind<P>, year: number, slug: Slug | null): Id<P> {
  const counter = `${kind.prefix}-${year}`;
  const [row] = state.exec(`SELECT next FROM ${COUNTERS} WHERE stem = ?`, counter);
  let next = row === undefined ? 1 : Number(row.next);
  for (;;) {
    const written = composeId(kind, year, String(next).padStart(4, "0"), slug);
    if (!written.ok) throw new Error("a sequential core was refused");
    next += 1;
    if (stemHeld(state, stemOf(written.value))) continue;
    state.exec(
      `INSERT INTO ${COUNTERS} (stem, next) VALUES (?, ?) ON CONFLICT (stem) DO UPDATE SET next = excluded.next`,
      counter,
      next,
    );
    return written.value;
  }
}

// A fair draw of an opaque core the ledger does not hold, or `null` after repeated draws all held.
function nextOpaque<P extends string>(
  state: StoreState,
  kind: IdKind<P>,
  year: number,
  slug: Slug | null,
): Id<P> | null {
  for (let i = 0; i < OPAQUE_TRIES; i++) {
    const written = composeId(kind, year, drawTail(state), slug);
    if (!written.ok) throw new Error("an opaque core was refused");
    if (!stemHeld(state, stemOf(written.value))) return written.value;
  }
  return null;
}

// canon:bj5zn3 — An id is unique within one instance and never reissued
export function recordId<P extends string>(
  tx: Transaction,
  kind: IdKind<P>,
  id: Id<P>,
): Outcome<Id<P>, KindUndeclared | IdSpent> {
  const held = Tx.of(tx);
  if (!declares(held, kind)) return refuse("kind_undeclared");
  const state = held.handle.store;
  if (state.exec(`SELECT 1 AS held FROM ${IDS} WHERE id = ?`, id).length > 0) return refuse("id_spent");
  recordInLedger(state, id, "recorded");
  held.root.minted = true;
  return accept(id);
}
