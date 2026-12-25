// An archive as it is listed: how its files stand, and why it waits or was refused.
import { CAPTURE_PAGE_MAX, documentFacts } from "@civicsmith/intake-capture";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type AnswerOf, type ArgsOf, ENTRY_STATES } from "./declare.ts";
import { orderAfter, orNull, positionAt, State } from "./state.ts";
import { ARCHIVE, ENTRY } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

type Document = NonNullable<Extract<C.EntryState, { readonly entry: "filed" }>["document"]>;
/** Which of these documents are held, and may be told of. */
type Told = (documents: readonly string[]) => ReadonlySet<string>;

export const sees = (state: State, ctx: CallContext, document: string): boolean =>
  heldAndVisible(state.given.record, ctx, document as Id<string>).ok;

/** What stands for the name of the one file of a compressed file that states none: the archive's own as that is now,
 *  without its ending, or its digest where it has none. It is worked out at each reading, since a name taken from an
 *  address that was cut back is kept nowhere. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
function unnamed(state: State, archive: Row): string {
  const [facts] = documentFacts(state.given.capturing, [String(archive.document) as Id<string>]);
  return withoutEnding(facts?.name ?? null) ?? String(archive.capture);
}
export function withoutEnding(name: string | null): string | null {
  const short = name?.replace(/\.[^./\\\s]+$/, "") ?? "";
  return short.trim() === "" ? null : short;
}

function standing(row: Row, told: ReadonlySet<string>): C.EntryState {
  const entry = String(row.state) as C.EntryState["entry"];
  switch (entry) {
    case "filed":
    case "already_held": {
      const held = String(row.held);
      return { entry, document: told.has(held) ? (held as Document) : null };
    }
    case "not_filed": {
      const limit = row.limit_at === null ? null : Number(row.limit_at);
      return { entry, why: String(row.why) as Extract<C.EntryState, { readonly entry: "not_filed" }>["why"], limit };
    }
    case "no_file":
      return { entry, what: String(row.what) as Extract<C.EntryState, { readonly entry: "no_file" }>["what"] };
    case "waiting":
      return { entry };
  }
}

function listed(
  state: State,
  document: string,
  which: C.EntryState["entry"] | null,
  after: string | null,
  asked: number,
  toldOf: Told,
): Outcome<C.ArchiveListed, C.NotAnArchive | "position_malformed"> {
  const [archive] = state.rows(sql`SELECT * FROM ${ARCHIVE} WHERE document = ${document}`);
  if (archive === undefined) return refuse("not_an_archive");
  const list = `entries\n${document}\n${which ?? ""}`;
  const from = orderAfter(state, list, after, -1);
  if (!from.ok) return from;
  const limit = limitOf(asked, CAPTURE_PAGE_MAX);
  const found = state.rows(
    sql`SELECT * FROM ${ENTRY} WHERE document = ${document} AND place > ${from.value} AND (${which} IS NULL OR state = ${which}) ORDER BY place LIMIT ${limit + 1}`,
  );
  const shown = found.slice(0, limit);
  const told = toldOf(shown.flatMap(({ held }) => orNull(held) ?? []));
  const items = shown.map((row) => ({
    index: Number(row.place),
    name: orNull(row.name) ?? unnamed(state, archive),
    bytes: Number(row.bytes),
    state: standing(row, told),
  }));
  const last = items.at(-1);
  const next = found.length > limit && last !== undefined ? positionAt(state, list, last.index) : null;
  const counted = new Map(
    state
      .rows(sql`SELECT state, count(*) AS count FROM ${ENTRY} WHERE document = ${document} GROUP BY state`)
      .map(({ state: one, count }) => [String(one), Number(count)]),
  );
  const counts = Object.fromEntries(ENTRY_STATES.map((one) => [one, counted.get(one) ?? 0]));
  const limitAt = archive.refused_limit === null ? null : Number(archive.refused_limit);
  return accept({
    counts: counts as C.ArchiveListed["counts"],
    refused: archive.state === "refused" ? { why: String(archive.refused) as C.ArchiveRefused, limit: limitAt } : null,
    waits:
      archive.state === "waiting" ? ({ why: archive.waits, since: archive.since } as unknown as C.ArchiveWaits) : null,
    entries: { items, next },
  });
}

export async function entriesRun(
  state: State,
  ctx: CallContext,
  { document, state: which, after, limit }: ArgsOf<typeof C.archiveEntries>,
): Promise<AnswerOf<typeof C.archiveEntries>> {
  if (!sees(state, ctx, document)) return refuse("document_unknown");
  return listed(
    state,
    document,
    which,
    after,
    limit,
    (documents) => new Set(documents.filter((one) => sees(state, ctx, one))),
  );
}

export const filesInArchive: typeof C.filesInArchive = (handle, document, after, limit) => {
  const state = State.of(handle);
  return listed(state, document, null, after, limit, (documents) => {
    const facts = documentFacts(state.given.capturing, documents as readonly Id<string>[]);
    return new Set(documents.filter((_, at) => facts[at] != null));
  });
};
