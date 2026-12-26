// The weekly seals opened for published editions: their copies, made by the consumer `public-seals`.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { OpeningPosition } from "@civicsmith/slice-network";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type { SealWeek } from "@civicsmith/slice-seal-format";
import type { SealShown } from "../contract.ts";
import { add, type Kernel, keep, kept, text, whole } from "./kernel.ts";
import { must } from "./outcome.ts";
import { OPENINGS } from "./tables.ts";

const PHASE = 61;
const AFTER = "openings_after";
const AT_ONCE = 100;

// ---- the copies ----

const readAfter = (kernel: Kernel, limit: number) =>
  kernel.outside.openingsAfter(kernel.start.network, kept<OpeningPosition>(kernel, AFTER), limit);

// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:18xbfb — An idle instance holds no alarm and spends nothing
export function publicSeals(kernel: Kernel): ConsumerSpec {
  const since = (): Instant | null => readAfter(kernel, 1).items[0]?.at ?? null;
  return {
    name: "public-seals",
    phase: must(parsePhase(PHASE), "the consumer's phase"),
    wake: since,
    due: since,
    run: async () => {
      const { items, next } = readAfter(kernel, AT_ONCE);
      if (items.length === 0 || next === null) return { endedRows: false };
      kernel.write((tx) => {
        for (const { case: of, edition, week, at, text: opening } of items)
          add(tx, OPENINGS, {
            sha256: sha256(opening),
            case_id: of,
            edition,
            week,
            opened_at: at,
            text: opening,
          });
        keep(tx, AFTER, next);
      });
      return { endedRows: true };
    },
    holdsItself: false,
  };
}

// ---- what is held ----

/** An opening as it is held. */
type Opened = {
  readonly at: EditionRef;
  readonly shown: SealShown;
};

const openedOf = (row: Row): Opened => ({
  at: { case: text(row, "case_id") as Id<"CASE">, edition: whole(row, "edition") },
  shown: {
    week: text(row, "week") as SealWeek,
    openedAt: text(row, "opened_at") as Instant,
    sha256: text(row, "sha256") as Sha256Hex,
    text: text(row, "text"),
  },
});

/** The openings of an edition in the order opened, passing over so many. */
export const openingsOf = (kernel: Kernel, at: EditionRef, over: number, limit: number): readonly Opened[] =>
  kernel
    .rows(
      sql`SELECT * FROM ${OPENINGS} WHERE case_id = ${at.case} AND edition = ${at.edition} ORDER BY write_order LIMIT ${limit} OFFSET ${over}`,
    )
    .map(openedOf);

export function openingOf(kernel: Kernel, digest: Sha256Hex): Opened | null {
  const row = kernel.one(sql`SELECT * FROM ${OPENINGS} WHERE sha256 = ${digest}`);
  return row === null ? null : openedOf(row);
}
