// The weekly seals opened for published editions: their copies, made by the consumer `public-seals`, and what may be
// shown of them now.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { OpeningPosition } from "@civicsmith/slice-network";
import { type EditionRef, type EntryRef, type OrderRef, type PublishedPosition } from "@civicsmith/slice-public-docket";
import { editionsNaming, type PublishedEdition, publishedEdition } from "@civicsmith/slice-publication";
import { readOpening, type SealWeek } from "@civicsmith/slice-seal-format";
import type { SealShown } from "../contract.ts";
import { add, type Kernel, keep, kept, text, whole } from "./kernel.ts";
import { must } from "./outcome.ts";
import { placedFirst, wholeWithheldBy } from "./shown.ts";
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
        for (const { case: of, edition, week, at, text: opening } of items) {
          const { work } = must(readOpening(opening), "an opening made here");
          add(tx, OPENINGS, {
            sha256: sha256(opening),
            case_id: of,
            edition,
            week,
            opened_at: at,
            records: JSON.stringify([...new Set(work.map(({ record }) => record))]),
            text: opening,
          });
        }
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
  readonly records: readonly Id<string>[];
};

const openedOf = (row: Row): Opened => ({
  at: { case: text(row, "case_id") as Id<"CASE">, edition: whole(row, "edition") },
  records: JSON.parse(text(row, "records")) as readonly Id<string>[],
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

// ---- what may be shown ----

/** The order that now withholds an edition's naming of a record, or `null`. */
function namingWithheldBy(kernel: Kernel, at: EditionRef, record: Id<string>): OrderRef | null {
  let after: PublishedPosition | null = null;
  do {
    const page = editionsNaming(kernel.start.publication, { id: record }, after, 200);
    const here = page.items.find((one) => one.at.case === at.case && one.at.edition === at.edition);
    if (here !== undefined) return here.withheld;
    after = page.next;
  } while (after !== null);
  return null;
}

/** The order that withholds an opening now, or `null`: one that withholds the whole edition, or the naming in it of a
 *  record the opening has a line for. `edition` is the edition as it may be shown. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function openingWithheldBy(kernel: Kernel, { at, records }: Opened, edition: PublishedEdition): OrderRef | null {
  const by = wholeWithheldBy(edition);
  if (by !== null || edition.document.shown === "whole") return by;
  const orders = records.map((record) => namingWithheldBy(kernel, at, record)).filter((order) => order !== null);
  return placedFirst(edition, orders);
}

/** The docket entry that deleted the edition an opening was made for, or `null` where that stands. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const openingDeletedBy = (kernel: Kernel, { at }: Opened): EntryRef | null => {
  const { document } = must(publishedEdition(kernel.start.publication, at), "an edition opened for");
  return document.shown === "deleted" ? document.by : null;
};

/** The order that withholds an opening asked for by its own digest, whose edition is not deleted. */
export const openingOrder = (kernel: Kernel, opened: Opened): OrderRef | null =>
  openingWithheldBy(
    kernel,
    opened,
    must(publishedEdition(kernel.start.publication, opened.at), "an edition opened for"),
  );
