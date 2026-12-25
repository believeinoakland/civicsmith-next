// Imports as members begin, read again, watch and end them, and as they are told.
import { keepBrowser } from "@civicsmith/intake-fetch";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WatchEnd } from "@civicsmith/slice-operations";
import type { Behind } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import type {
  ImportFrom,
  ImportId,
  ImportReading,
  InterestTurn,
  ReadingCut,
  ReadingId,
  RegisterId,
  RegisterImport,
  RegistersPage,
  RowFilter,
  SourceFile,
} from "../contract.ts";
import { alertRow, setAlertEnd, takeOverAlert } from "./alerting.ts";
import { createBundle, moveBundle, reviseBundle } from "./bundles.ts";
import { type Described, toldOf } from "./describing.ts";
import { filterKey } from "./filter.ts";
import { isAlert, isImport } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import { type Asked, countOf, judgeImport, planRow, sameImport } from "./planning.ts";
import { begin, cutReading, type FileDone, isUnderWay, readingRow } from "./reading.ts";
import { hasJoined, seesHeldProject, seesRow } from "./sight.ts";
import { RegistersState, runIn } from "./state.ts";
import { FILE, IMPORT, READING, SEGMENT } from "./tables.ts";
import { json, jsonOrNull, pageOf, textOrNull, written } from "./values.ts";
import {
  behindOf,
  endOf,
  endTold,
  hasEnded,
  isDayToCome,
  notWatched,
  pauseNow,
  turnOf,
  unwatchable,
  watchableOf,
} from "./watching.ts";

export const importRow = (state: RegistersState, id: string): Row | null =>
  isImport(id) ? state.row(sql`SELECT * FROM ${IMPORT} WHERE import = ${id}`) : null;
/** The row of an import the call sees, or `null`. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seenImport = (state: RegistersState, ctx: CallContext, id: string): Row | null => {
  const row = importRow(state, id);
  return row !== null && seesRow(ctx, row) ? row : null;
};

// ---- as they are told ----

export function readingTold(state: RegistersState, row: Row): ImportReading {
  const reading = Number(row.reading);
  const files = state.rows(sql`SELECT * FROM ${FILE} WHERE reading = ${reading} ORDER BY n`);
  const documents = state.rows(sql`SELECT document FROM ${SEGMENT} WHERE reading = ${reading} ORDER BY seg`);
  const { bytesKept: _, ...rows } = json<ImportReading["rows"] & { bytesKept?: number }>(row.counts);
  const leftOut = new Map<string, ImportReading["leftOut"][number]>();
  for (const file of files) {
    const cursor = jsonOrNull<Partial<FileDone> & { columns?: { leftOut: ImportReading["leftOut"] } | null }>(
      file.cursor,
    );
    for (const one of cursor?.leftOut ?? cursor?.columns?.leftOut ?? []) leftOut.set(one.heading, one);
  }
  return {
    reading: String(row.id) as ReadingId,
    began: String(row.began) as Instant,
    ended: textOrNull<Instant>(row.ended),
    as: String(row.as_member) as Actor,
    because: String(row.because) as ImportReading["because"],
    doing: String(row.doing) as ImportReading["doing"],
    cut: jsonOrNull<ReadingCut>(row.cut),
    files: files.flatMap(({ source }) => jsonOrNull<SourceFile>(source) ?? []),
    documents: documents.map(({ document }) => String(document) as Id<"INFO">),
    bytesRead: Number(row.bytes),
    rowsRead: Number(row.rows_read),
    rows,
    leftOut: [...leftOut.values()],
    emptied: Object.entries(json<Record<string, number>>(row.emptied)).map(([heading, cells]) => ({ heading, cells })),
  };
}

/** The turns of a watched import as following keeps them, and what only its reading knows: that it waits because the
 *  browser of the member behind it was never read. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
function turnTold(state: RegistersState, row: Row): InterestTurn {
  const turn = turnOf(state, String(row.import));
  if (!isUnread(state, row)) return turn;
  return { next: turn.next, runs: false, why: turn.runs ? ["browser_unread"] : [...turn.why, "browser_unread"] };
}

export function importTold(state: RegistersState, ctx: CallContext, row: Row): RegisterImport {
  const id = String(row.import) as ImportId;
  const why = notWatched(state, ctx, row);
  const project = textOrNull(row.project);
  const last = readingRow(state, Number(row.last));
  if (last === null) throw new TypeError("registers: an import has no reading");
  return {
    import: id,
    register: String(row.register) as RegisterId,
    parts: jsonOrNull<string[]>(row.parts),
    filter: json<RowFilter>(row.filter),
    for: project === null ? "team" : { project },
    behind: behindOf(state, row),
    watched: why === null ? { watched: true, turn: turnTold(state, row) } : { watched: false, why },
    until: endTold(row),
    last: readingTold(state, last),
  };
}
const toldNow = (state: RegistersState, ctx: CallContext, id: string): RegisterImport =>
  importTold(state, ctx, importRow(state, id) as Row);

// ---- bringing one in ----

/** Has what the caller's own browser presents kept, for what will be fetched in their name when they are not there. */
export const keep = (state: RegistersState, ctx: CallContext): void => keepBrowser(state.given.fetching, ctx);

const sameRead = (one: Described, other: Described): boolean => {
  const read = ({ files, form, columns, keyed, access, rowsFor }: Described) =>
    written([files, form, columns, keyed, access, rowsFor]);
  return read(one) === read(other);
};

const saidOf = (row: Row, more: object = {}) => ({
  register: String(row.register),
  parts: jsonOrNull(row.parts),
  filter: json(row.filter),
  project: textOrNull(row.project),
  behind: String(row.behind),
  until: textOrNull(row.ended_day),
  ...more,
});

// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export async function importRegister(
  state: RegistersState,
  ctx: CallContext,
  { plan }: { readonly plan: string },
): Promise<
  Outcome<
    { readonly import: RegisterImport; readonly stood: boolean },
    "plan_unknown" | "plan_counting" | "plan_stale" | C.ImportRefused
  >
> {
  const row = planRow(state, ctx, plan);
  if (row === null) return refuse("plan_unknown");
  if (countOf(state, row).count === "going_on") return refuse("plan_counting");
  const given = json<Asked>(row.asked);
  const judged = judgeImport(state, ctx, given);
  if (!judged.ok) return judged;
  const { described, files } = judged.value;
  if (!sameRead(described, json<Described>(row.described))) return refuse("plan_stale");
  const stands = sameImport(state, given);
  keep(state, ctx);
  const project = given.for === "team" ? null : given.for.project;
  const beginning = { described, filter: given.filter, because: "member_asked", member: ctx.caller, files } as const;
  if (stands !== null) {
    const id = String(stands.import);
    const last = readingRow(state, Number(stands.last));
    if (last === null || !isUnderWay(String(last.doing)))
      state.write(ctx.caller, (tx) => {
        begin(state, tx, { ...beginning, import: id });
        noteFrom(tx, id, given.from);
      });
    await state.arm();
    return accept({ import: toldNow(state, ctx, id), stood: true });
  }
  const isWatched =
    unwatchable(state, ctx, {
      described,
      filter: given.filter,
      project,
      fromDocument: given.from.at === "document",
      wholeOnly: false,
    }) === null;
  const parts = given.parts === null ? null : [...given.parts].sort();
  const id = state.write(ctx.caller, (tx) => {
    const said = { register: given.register, parts, filter: given.filter, project, behind: ctx.caller, until: null };
    const made = createBundle(state, tx, ctx, "import", { state: isWatched ? "watched" : "kept", project, said });
    runIn(
      tx,
      sql`INSERT INTO ${IMPORT} (seq, import, register, parts, filter, filter_key, project, behind, behind_at, from_document, watched, last) VALUES (${RegistersState.next(tx, IMPORT, "seq")}, ${made}, ${given.register}, ${parts === null ? null : written(parts)}, ${written(given.filter)}, ${filterKey(given.filter)}, ${project}, ${ctx.caller}, ${state.instant()}, ${given.from.at === "document" ? 1 : 0}, 1, 0)`,
    );
    begin(state, tx, { ...beginning, import: made });
    return made;
  });
  await state.arm();
  return accept({ import: toldNow(state, ctx, id), stood: false });
}

/** Notes whether an import's rows come from a document now, by which nothing reads it again by itself. */
const noteFrom = (tx: Transaction, id: string, from: ImportFrom): void =>
  void runIn(
    tx,
    sql`UPDATE ${IMPORT} SET from_document = ${from.at === "document" ? 1 : 0}, whole_only = 0 WHERE import = ${id}`,
  );

// ---- reading and stopping ----

// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export async function imports(
  state: RegistersState,
  ctx: CallContext,
  {
    register,
    project,
    watched,
    after,
    limit,
  }: {
    readonly register: string | null;
    readonly project: string | null;
    readonly watched: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
) {
  if (register !== null && toldOf(state, ctx, register) === null) return refuse("register_unknown");
  if (project !== null && !seesHeldProject(state, ctx, project)) return refuse("project_unknown");
  const place = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
  if (place === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${IMPORT} WHERE last < ${place} AND (${register} IS NULL OR register = ${register}) AND (${project} IS NULL OR project = ${project}) ORDER BY last DESC`,
  );
  const read = (row: Row): RegisterImport | null => {
    if (!seesRow(ctx, row)) return null;
    const told = importTold(state, ctx, row);
    return watched && !told.watched.watched ? null : told;
  };
  return accept({ ...pageOf(rows, limit, read, (row) => state.shown(Number(row.last))), paused: pauseNow(state) });
}

export async function importReadings(
  state: RegistersState,
  ctx: CallContext,
  { import: id, after, limit }: { readonly import: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<RegistersPage<ImportReading>, "import_unknown" | "position_malformed">> {
  if (seenImport(state, ctx, id) === null) return refuse("import_unknown");
  const place = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
  if (place === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${READING} WHERE import = ${id} AND reading < ${place} ORDER BY reading DESC LIMIT 201`,
  );
  return accept(
    pageOf(
      rows,
      limit,
      (row) => readingTold(state, row),
      (row) => state.shown(Number(row.reading)),
    ),
  );
}

type AgainCode =
  | "import_unknown"
  | "reading_under_way"
  | Exclude<C.ImportRefused, "register_unknown" | "project_unknown" | "filter_malformed">;
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export async function readImportAgain(
  state: RegistersState,
  ctx: CallContext,
  { import: id, from }: { readonly import: string; readonly from: ImportFrom },
): Promise<Outcome<RegisterImport, AgainCode>> {
  const row = seenImport(state, ctx, id);
  if (row === null) return refuse("import_unknown");
  const joined = hasJoined(state, ctx, row);
  if (joined !== null) return refuse(joined);
  const last = readingRow(state, Number(row.last));
  if (last !== null && isUnderWay(String(last.doing))) return refuse("reading_under_way");
  const project = textOrNull(row.project);
  const judged = judgeImport(state, ctx, {
    register: String(row.register),
    parts: jsonOrNull<string[]>(row.parts),
    filter: json<RowFilter>(row.filter),
    from,
    for: project === null ? "team" : { project },
  });
  if (!judged.ok) return judged as Outcome<never, AgainCode>;
  keep(state, ctx);
  state.write(ctx.caller, (tx) => {
    begin(state, tx, {
      ...judged.value,
      import: id,
      filter: json<RowFilter>(row.filter),
      because: "member_asked",
      member: ctx.caller,
    });
    noteFrom(tx, id, from);
  });
  await state.arm();
  return accept(toldNow(state, ctx, id));
}

export async function stopReading(
  state: RegistersState,
  ctx: CallContext,
  { import: id }: { readonly import: string },
): Promise<Outcome<RegisterImport, "import_unknown" | "nothing_under_way">> {
  const row = seenImport(state, ctx, id);
  if (row === null) return refuse("import_unknown");
  const last = readingRow(state, Number(row.last));
  if (last === null || !isUnderWay(String(last.doing))) return refuse("nothing_under_way");
  state.write(ctx.caller, (tx) => cutReading(state, tx, ctx, Number(row.last), { why: "stopped", by: ctx.caller }));
  return accept(toldNow(state, ctx, id));
}

// ---- watching ----

// canon:6w0wxd — Public registers
// canon:97q32s — A member authors every transition that binds
export async function setWatched(
  state: RegistersState,
  ctx: CallContext,
  { import: id, watched }: { readonly import: string; readonly watched: boolean },
): Promise<
  Outcome<
    RegisterImport,
    "capability_missing" | "import_unknown" | "not_joined" | "unwatchable",
    { readonly why?: string }
  >
> {
  const row = seenImport(state, ctx, id);
  if (row === null) return refuse("import_unknown");
  if (watched) {
    if (!state.given.contribute(ctx)) return refuse("capability_missing");
    if (hasJoined(state, ctx, row) !== null) return refuse("not_joined");
    const why = unwatchable(state, ctx, watchableOf(state, row));
    if (why !== null) return refuse("unwatchable", { why });
    keep(state, ctx);
  }
  state.write(ctx.caller, (tx) => {
    if (watched) {
      const isPast = hasEnded(state, row);
      reviseBundle(
        state,
        tx,
        ctx,
        "import",
        id,
        saidOf(row, { behind: ctx.caller, ...(isPast ? { until: null } : {}) }),
      );
      if (isPast)
        runIn(
          tx,
          sql`UPDATE ${IMPORT} SET ended_day = NULL, ended_by = NULL, ended_at = NULL, ended_ms = NULL WHERE import = ${id}`,
        );
      runIn(
        tx,
        sql`UPDATE ${IMPORT} SET watched = 1, behind = ${ctx.caller}, behind_at = ${state.instant()} WHERE import = ${id}`,
      );
      moveBundle(state, tx, ctx, id, "watched", "Watched by a member.");
    } else {
      runIn(tx, sql`UPDATE ${IMPORT} SET watched = 0 WHERE import = ${id}`);
      moveBundle(state, tx, ctx, id, "kept", "No longer watched.");
    }
  });
  return accept(toldNow(state, ctx, id));
}

type EndCode = "standing_unknown" | "not_joined" | "act_standing" | "day_refused";
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export async function setStandingEnd(
  state: RegistersState,
  ctx: CallContext,
  { standing, until }: { readonly standing: string; readonly until: string | null },
): Promise<Outcome<{ readonly standing: C.StandingId; readonly until: WatchEnd | null }, EndCode>> {
  const row = isAlert(standing) ? alertRow(state, standing) : importRow(state, standing);
  if (row === null || !seesRow(ctx, row)) return refuse("standing_unknown");
  if (hasJoined(state, ctx, row) !== null) return refuse("not_joined");
  const stands = isAlert(standing)
    ? row.state === "standing" && !hasEnded(state, row)
    : notWatched(state, ctx, row) === null;
  if (!stands) return refuse("act_standing");
  if (until !== null && !isDayToCome(state, until)) return refuse("day_refused");
  state.write(ctx.caller, (tx) => {
    if (isAlert(standing)) return setAlertEnd(state, tx, ctx, row, until);
    const ends = until === null ? null : endOf(state, until);
    const by = until === null ? null : ctx.caller;
    const at = until === null ? null : state.instant();
    runIn(
      tx,
      sql`UPDATE ${IMPORT} SET ended_day = ${until}, ended_by = ${by}, ended_at = ${at}, ended_ms = ${ends} WHERE import = ${standing}`,
    );
    reviseBundle(state, tx, ctx, "import", standing, saidOf(row, { until }));
  });
  await state.arm();
  const now = isAlert(standing) ? alertRow(state, standing) : importRow(state, standing);
  return accept({ standing: standing as C.StandingId, until: endTold(now as Row) });
}

/** The reading of an import that waits because the member it is made for left. */
export const isPausedReading = (state: RegistersState, row: Row): boolean => {
  const last = readingRow(state, Number(row.last));
  return (
    last !== null &&
    isUnderWay(String(last.doing)) &&
    state.given.activeMember(String(last.as_member) as Actor) !== true
  );
};

/** Whether a watched import, or a reading of it under way, waits for somebody to stand behind it. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export function isAbandoned(state: RegistersState, ctx: CallContext, row: Row): boolean {
  if (isPausedReading(state, row)) return true;
  return notWatched(state, ctx, row) === null && behindOf(state, row).active !== true;
}

/** Whether the last reading waits because the browser of the member it presents as was never read. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
const isUnread = (state: RegistersState, row: Row): boolean => {
  const last = readingRow(state, Number(row.last));
  return last !== null && isUnderWay(String(last.doing)) && last.held_by === "browser_unread";
};

export async function takeOverStanding(
  state: RegistersState,
  ctx: CallContext,
  { standing }: { readonly standing: string },
): Promise<
  Outcome<
    { readonly standing: C.StandingId; readonly behind: Behind },
    "standing_unknown" | "not_joined" | "act_standing"
  >
> {
  const row = isAlert(standing) ? alertRow(state, standing) : importRow(state, standing);
  if (row === null || !seesRow(ctx, row)) return refuse("standing_unknown");
  if (hasJoined(state, ctx, row) !== null) return refuse("not_joined");
  if (isAlert(standing)) {
    if (row.state !== "standing" || hasEnded(state, row) || behindOf(state, row).active === true)
      return refuse("act_standing");
    keep(state, ctx);
    state.write(ctx.caller, (tx) => takeOverAlert(state, tx, ctx, row));
  } else {
    if (!isAbandoned(state, ctx, row) && !isUnread(state, row)) return refuse("act_standing");
    keep(state, ctx);
    state.write(ctx.caller, (tx) => {
      reviseBundle(state, tx, ctx, "import", standing, saidOf(row, { behind: ctx.caller }));
      runIn(
        tx,
        sql`UPDATE ${IMPORT} SET behind = ${ctx.caller}, behind_at = ${state.instant()} WHERE import = ${standing}`,
      );
      runIn(
        tx,
        sql`UPDATE ${READING} SET as_member = ${ctx.caller}, due = ${state.now()}, held_by = NULL WHERE reading = ${row.last ?? null} AND doing IN ('waiting', 'reading')`,
      );
    });
  }
  await state.arm();
  const now = isAlert(standing) ? alertRow(state, standing) : importRow(state, standing);
  return accept({ standing: standing as C.StandingId, behind: behindOf(state, now as Row) });
}
