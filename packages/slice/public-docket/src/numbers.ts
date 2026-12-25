// How the numbers of a case stand in a copy put back: compared by an owner with what the public already has, or not yet.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type { NumbersStand } from "../contract.ts";
import { add, Kernel, text, textOrNull, whole } from "./kernel.ts";
import { accept, must, refuse } from "./outcome.ts";
import { ENTRIES, NUMBERS, PUT_BACK, SYSTEM } from "./tables.ts";

/** The last time a copy was put back, or `null`. */
const lastPutBack = (kernel: Kernel): { readonly n: number; readonly at: Instant } | null => {
  const row = kernel.one(sql`SELECT n, at FROM ${PUT_BACK} ORDER BY n DESC LIMIT 1`);
  return row === null ? null : { n: whole(row, "n"), at: text(row, "at") as Instant };
};

export const putBackAt: typeof Contract.putBackAt = (docket) => lastPutBack(Kernel.of(docket))?.at ?? null;

/** Writes that a copy was put back, from which on the numbers of every case are to be compared. */
export const markPutBack = (kernel: Kernel): void => {
  must(
    kernel.write(SYSTEM, (tx) => {
      add(tx, PUT_BACK, { n: (lastPutBack(kernel)?.n ?? 0) + 1, at: kernel.now() });
      return accept(true);
    }),
    "that a copy was put back",
  );
};

/** How the numbers stand, with the digest that an entry after the last lost one chains to. */
export type Stand =
  | Exclude<NumbersStand, { numbers: "later_lost" }>
  | (Extract<NumbersStand, { numbers: "later_lost" }> & { readonly entrySha256: Sha256Hex | null });

// canon:krb8v7 — A published case is revised only as a new edition
export function standOf(kernel: Kernel, of: Id<"CASE">): Stand {
  const last = lastPutBack(kernel);
  const row = kernel.one(
    sql`SELECT numbers, edition, entry, entry_sha256 FROM ${NUMBERS} WHERE case_id = ${of} AND n = ${last?.n ?? 0} ORDER BY said DESC LIMIT 1`,
  );
  if (row === null) return last === null ? { numbers: "sure" } : { numbers: "to_compare", since: last.at };
  return row["numbers"] === "sure"
    ? { numbers: "sure" }
    : {
        numbers: "later_lost",
        edition: whole(row, "edition"),
        entry: whole(row, "entry"),
        entrySha256: textOrNull(row, "entry_sha256") as Sha256Hex | null,
      };
}

export const numbersOf: typeof Contract.numbersOf = (docket, of) => {
  const stand = standOf(Kernel.of(docket), of);
  return stand.numbers === "later_lost"
    ? { numbers: stand.numbers, edition: stand.edition, entry: stand.entry }
    : stand;
};

/** The row that says how the numbers of a case stand from now on. */
const said = (kernel: Kernel, of: Id<"CASE">, stand: Exclude<Stand, { numbers: "to_compare" }>) => {
  const before = kernel.one(sql`SELECT coalesce(max(said), 0) AS said FROM ${NUMBERS} WHERE case_id = ${of}`);
  const lost = stand.numbers === "later_lost" ? stand : null;
  return {
    case_id: of,
    said: (before === null ? 0 : whole(before, "said")) + 1,
    n: lastPutBack(kernel)?.n ?? 0,
    numbers: stand.numbers,
    edition: lost?.edition ?? null,
    entry: lost?.entry ?? null,
    entry_sha256: lost?.entrySha256 ?? null,
    at: kernel.now(),
  };
};

/** Where no copy was ever put back, every number is sure and no row says so: one would tell, in what is published, that
 *  a case is being prepared. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const startNumbers: typeof Contract.startNumbers = (docket, tx, of) => {
  const kernel = Kernel.of(docket);
  if (lastPutBack(kernel) !== null) add(kernel.joined(tx), NUMBERS, said(kernel, of, { numbers: "sure" }));
};

/** The last entry held of a case: its number, 0 where there is none, and its text's digest; and whether one before it is
 *  lost. */
export function lastEntry(
  kernel: Kernel,
  of: Id<"CASE">,
): { readonly entry: number; readonly sha256: Sha256Hex | null; readonly isWhole: boolean } {
  const row = kernel.one(
    sql`SELECT entry, text_sha256, (SELECT count(*) FROM ${ENTRIES} WHERE case_id = ${of}) AS held FROM ${ENTRIES} WHERE case_id = ${of} ORDER BY entry DESC LIMIT 1`,
  );
  if (row === null) return { entry: 0, sha256: null, isWhole: true };
  const entry = whole(row, "entry");
  return { entry, sha256: text(row, "text_sha256") as Sha256Hex, isWhole: whole(row, "held") === entry };
}

type Last = { readonly number: number; readonly sha256: Sha256Hex };

/** Whether what an owner found last can be: not before the last held here, nor another text under its number. */
const isPossible = (found: Last | null, held: { readonly number: number; readonly sha256: Sha256Hex | null }) =>
  (found?.number ?? 0) > held.number ||
  ((found?.number ?? 0) === held.number && (found?.sha256 ?? null) === held.sha256);

// canon:krb8v7 — A published case is revised only as a new edition
export const settleNumbers: typeof Contract.settleNumbers = (docket, { case: of, project }, last, owner) => {
  const kernel = Kernel.of(docket);
  for (const one of [last.edition, last.entry])
    if (one !== null && !(Number.isSafeInteger(one.number) && one.number > 0))
      throw new TypeError("public-docket: a number is counted from one");
  const held = kernel.editions.caseHeld(of);
  if (!kernel.owns(owner, held?.project ?? project)) return refuse("signer_not_owner");
  const edition = { number: held?.publishedAt.length ?? 0, sha256: held?.newest ?? null };
  const { entry, sha256, isWhole } = lastEntry(kernel, of);
  // An entry is of an edition, so where one was published an edition was.
  const hasNoEdition = last.entry !== null && last.edition === null;
  if (hasNoEdition || !isPossible(last.edition, edition) || !isPossible(last.entry, { number: entry, sha256 }))
    return refuse("numbers_unsure");
  const isSure = (last.edition?.number ?? 0) === edition.number && (last.entry?.number ?? 0) === entry && isWhole;
  const stand: Exclude<Stand, { numbers: "to_compare" }> = isSure
    ? { numbers: "sure" }
    : {
        numbers: "later_lost",
        edition: last.edition?.number ?? 0,
        entry: last.entry?.number ?? 0,
        entrySha256: last.entry?.sha256 ?? null,
      };
  must(
    kernel.write(SYSTEM, (tx) => {
      add(tx, NUMBERS, said(kernel, of, stand));
      return accept(true);
    }),
    "how a case's numbers stand",
  );
  return accept(numbersOf(docket, of));
};

/** What the next entry of a case goes on from: the last entry and the newest edition, held here or lost; or `null` where
 *  the numbers are still to be compared. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export function goesOnFrom(
  kernel: Kernel,
  of: Id<"CASE">,
  heldEditions: number,
): {
  readonly entry: number;
  readonly sha256: Sha256Hex | null;
  readonly newest: number;
  readonly isLost: boolean;
} | null {
  const stand = standOf(kernel, of);
  if (stand.numbers === "to_compare") return null;
  const { entry, sha256 } = lastEntry(kernel, of);
  if (stand.numbers === "sure") return { entry, sha256, newest: heldEditions, isLost: false };
  return {
    ...(stand.entry > entry ? { entry: stand.entry, sha256: stand.entrySha256 } : { entry, sha256 }),
    newest: Math.max(heldEditions, stand.edition),
    isLost: true,
  };
}
