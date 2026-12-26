// What an import asks: whether by a person's name, whether it could be watched, and which files of a register it reads.

import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { RegisterRead, RowFilter } from "@civicsmith/slice-registers";
import { entitiesNamed } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { FileToRead } from "./runs.ts";
import { type State, sees, standingFrom } from "./state.ts";
import { IMPORT } from "./tables.ts";
import { spelled } from "./values.ts";

/** Whether a filter asks by a name that may be a person's, by the registry as it stands: asked again each time, and
 *  never kept from an earlier judgment. */
// canon:008bcy — There is never an unattended crawl of, or search for, a person
export function asksByName(
  state: State,
  ctx: CallContext,
  filter: RowFilter,
  read: Pick<RegisterRead, "listed">,
): boolean {
  if (filter.names !== null) return true;
  const { organizations } = filter;
  const words = [...(organizations ?? []), ...(filter.places ?? []), ...(filter.entryKinds ?? [])];
  if (words.length === 0) return false;
  const named = entitiesNamed(state.given.entities, ctx, words);
  if (named.some(({ kind }) => kind === "person")) return true;
  // A member's word alone says that a column holds organizations: one the registry doesn't hold may be a person.
  return (
    read.listed === "member" &&
    (organizations ?? []).some((one) => entitiesNamed(state.given.entities, ctx, [one]).length === 0)
  );
}

/** By which two imports are one: the register, its parts, the filter in its one form, and for whom. */
export const alikeKey = (asked: {
  readonly register: string;
  readonly parts: readonly string[] | null;
  readonly filter: RowFilter;
  readonly project: string | null;
}): string => sha256(spelled([asked.register, asked.parts, asked.filter as never, asked.project]));

/** Why what is asked would not be watched, `null` where it would be: an import that stands already is told as it is. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
export function notWatched(
  state: State,
  ctx: CallContext,
  asked: {
    readonly read: RegisterRead;
    readonly parts: readonly string[] | null;
    readonly filter: RowFilter;
    readonly from: C.ImportFrom;
    readonly project: string | null;
    readonly isWholeAndLarge: boolean;
  },
): C.NotWatched | null {
  if (asked.project === null) return "no_project";
  const alike = alikeKey({ ...asked, register: asked.read.register });
  const [row] = state.rows(sql`SELECT * FROM ${IMPORT} WHERE alike = ${alike}`);
  const held = row === undefined ? null : standingFrom(row);
  if (held !== null && sees(ctx, held.project) && !held.watched && held.whyNot !== null) return held.whyNot;
  if (asked.read.access !== "open" || asked.from.at === "document") return "act_required";
  if (asksByName(state, ctx, asked.filter, asked.read)) return "asks_by_name";
  return asked.isWholeAndLarge ? "source_whole" : null;
}

/** The files a filter is read from: where the register answers at an address of its own for every number asked, each
 *  answer is a file; else each of its parts whole. A number whose space nobody said is asked at each space's. An answer
 *  doesn't say which part its rows are of, so it is asked for only where the register has one. */
export function filesFor(
  read: RegisterRead,
  parts: readonly string[] | null,
  filter: RowFilter,
  from: C.ImportFrom,
): readonly Pick<FileToRead, "part" | "address" | "number">[] {
  const files = read.files.filter(({ part }) => parts === null || parts.includes(part));
  if (from.at === "document") return files.map(({ part }) => ({ part, address: null, number: null }));
  const [only] = read.files;
  const numbers = filter.identifiers ?? [];
  const answers = numbers.map((number) =>
    read.rowsFor
      .filter(({ is, space }) => is === number.is && (number.space === null || space === number.space))
      .map(({ address, space }) => ({
        part: only?.part ?? "",
        address: address.replaceAll("{value}", encodeURIComponent(number.value)),
        number: { ...number, space },
      })),
  );
  if (read.files.length === 1 && numbers.length > 0 && answers.every((one) => one.length > 0)) return answers.flat();
  return files.map(({ part, address }) => ({ part, address, number: null }));
}
