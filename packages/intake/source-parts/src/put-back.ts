// The parts of a copy that is put back, kept closed until their members open them; and how that stands.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { RunOf } from "./runs.ts";
import { State } from "./state.ts";
import { copyKept, partPageKept } from "./states.ts";
import { OPENED, PART_PAGE, PUT_BACK, UNREAD } from "./tables.ts";
import { accept, defect, refuse } from "./values.ts";

export const isPutBack = (state: State, copy: string): boolean =>
  state.row(sql`SELECT 1 AS put_back FROM ${PUT_BACK} WHERE copy = ${copy}`) !== null;

/** Two pages' bytes, the same length and each byte. */
const isSame = (one: Uint8Array, other: Uint8Array): boolean =>
  one.length === other.length && one.every((byte, at) => byte === other[at]);

const isPlace = (value: number, below: number): boolean => Number.isSafeInteger(value) && value >= 0 && value < below;

export const keepPartPage: typeof C.keepPartPage = (handle, copy, made, at, sealed) => {
  const state = State.of(handle);
  // Once the copy is put back its parts stand, and chance may be in the place of one that was opened.
  if (isPutBack(state, copy)) return;
  if (!isPlace(at.part, made.locks.length) || !isPlace(at.page, made.pages)) throw defect("a page has no place");
  if (state.given.locks.lockOf(made.locks[at.part]) === null) throw defect("a part's lock is none");
  const held = state.row(
    sql`SELECT making, parts, pages, lock, sealed FROM ${PART_PAGE} WHERE copy = ${copy} AND part = ${at.part} AND page = ${at.page}`,
  );
  if (held === null) return state.write((tx) => partPageKept(tx, copy, made, at, sealed));
  const isTheSame =
    held.making === made.making &&
    held.parts === made.locks.length &&
    held.pages === made.pages &&
    held.lock === made.locks[at.part] &&
    isSame(held.sealed as Uint8Array, sealed);
  if (!isTheSame) throw defect("another page is kept in that place");
};

/** Whether every page of every part of the copy is kept, all of one making. */
function isWhole(state: State, copy: string): boolean {
  const row = state.row(
    sql`SELECT count(*) AS held, min(parts) AS parts, max(parts) AS most_parts, min(pages) AS pages, max(pages) AS most_pages, min(making) AS making, max(making) AS last FROM ${PART_PAGE} WHERE copy = ${copy}`,
  );
  if (row === null || row.held === 0) return false;
  const isOne = row.parts === row.most_parts && row.pages === row.most_pages && row.making === row.last;
  return isOne && row.held === Number(row.parts) * Number(row.pages);
}

export const copyPutBack: typeof C.copyPutBack = (handle, copy, kind, taken) => {
  const state = State.of(handle);
  if (isPutBack(state, copy)) return;
  if (kind === "complete" && !isWhole(state, copy)) throw defect("a page of a complete copy's parts is wanting");
  state.write((tx) => copyKept(tx, copy, kind, taken, state.instant()));
};

const standingOf = ({
  copy,
  kind,
  taken,
  put_back,
  kept,
  opened,
  unread,
}: Row): C.SourcePartStanding["copies"][number] =>
  ({
    copy,
    kind,
    taken,
    putBack: put_back,
    kept: kept === 1,
    opened,
    ...(unread === null ? {} : { unread }),
  }) as unknown as C.SourcePartStanding["copies"][number];

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const sourcePartStandingRun: RunOf<typeof C.sourcePartStanding> = async (state, ctx) => {
  if (!state.isSession(ctx)) return refuse("not_a_session");
  const copies = state
    .rows(
      sql`SELECT p.copy, p.kind, p.taken, p.put_back, EXISTS (SELECT 1 FROM ${PART_PAGE} g WHERE g.copy = p.copy) AS kept, o.at AS opened, u.unread FROM ${PUT_BACK} p LEFT JOIN ${OPENED} o ON o.copy = p.copy AND o.member = ${ctx.caller} LEFT JOIN ${UNREAD} u ON u.copy = p.copy AND u.member = ${ctx.caller} ORDER BY p.seq DESC`,
    )
    .map(standingOf);
  return accept({ copies });
};

/** When the member's part of a copy was opened whole, or `null` while it wasn't. */
export function openedBy(state: State, copy: string, member: string): Instant | null {
  const row = state.row(sql`SELECT at FROM ${OPENED} WHERE copy = ${copy} AND member = ${member}`);
  return row === null ? null : (String(row.at) as Instant);
}
