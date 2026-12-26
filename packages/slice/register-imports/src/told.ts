// Imports and their readings as a call is told them, and the rows of one reading.
import { holdersOf, type InformationId } from "@civicsmith/intake-capture";
import { keptFrom } from "@civicsmith/intake-text";
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { registerOf } from "@civicsmith/slice-register-list";
import {
  keptOf,
  REGISTERS_PAGE_MAX,
  type ReadingId,
  type RegisterRow,
  type RegistersPage,
  type RowVersion,
  readRow,
  rowsOfReading,
  type SourceFile,
  sourceFileOf,
} from "@civicsmith/slice-registers";
import { fetchingPause, OPERATIONS_PAGE_MAX, type OperationsPage } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { confirmedFor } from "./imports.ts";
import { DOING } from "./moves.ts";
import { toPlace } from "./reading.ts";
import { lastRunOf, type Run, runOf, summed } from "./runs.ts";
import { besidesOwn } from "./since.ts";
import { importSeen, inSession, type Standing, type State, sees, standingFrom } from "./state.ts";
import { IMPORT, READING, READING_FILE } from "./tables.ts";
import { accept, limitOf, refuse, textOrNull } from "./values.ts";
import { turnOf, watchedNow } from "./watching.ts";

type Answered<T, K extends string> = Promise<Outcome<T, K, OffendingItems>>;

type Words = { readonly document: string; readonly by?: "above" };
/** Which documents the words of a reading's files can come from, and whether one is asked by itself and what it came out
 *  of alone, as one is that has more in it than the file: each that a reading of the same part of the register, or
 *  of the same bytes, was read from or keeps rows in, whichever import it was for, and each that holds the bytes of one of
 *  these. What the package can't know of is told at `ImportReading`. */
function wordsFrom(state: State): (run: Run) => Iterable<Words> {
  const { registers, capturing } = state.given;
  const all = state
    .rows(
      sql`SELECT r.run, r.register, r.document, f.part, CASE WHEN json_extract(f.got, '$.bytes') > 0 THEN json_extract(f.got, '$.sha256') END AS sha256 FROM ${READING} r JOIN ${READING_FILE} f ON f.run = r.run`,
    )
    .map((row) => ({
      run: String(row.run),
      from: textOrNull(row.document),
      part: JSON.stringify([row.register, row.part]),
      sha256: textOrNull(row.sha256),
    }));
  const known = new Map<string, readonly Words[]>();
  const once = (key: string, asks: () => readonly Words[]): readonly Words[] => {
    const found = known.get(key) ?? asks();
    known.set(key, found);
    return found;
  };
  return function* (run) {
    const own = all.filter((one) => one.run === run.run);
    const [parts, bytes] = [new Set(own.map(({ part }) => part)), new Set(own.map(({ sha256 }) => sha256))];
    for (const one of all) {
      const { sha256 } = one;
      if (!parts.has(one.part) && (sha256 === null || !bytes.has(sha256))) continue;
      if (one.from !== null) yield { document: one.from, by: "above" };
      yield* once(one.run, () =>
        keptOf(registers, one.run as ReadingId).files.flatMap(({ document }) =>
          document === null ? [] : [{ document }],
        ),
      );
      if (sha256 !== null)
        yield* once(sha256, () =>
          holdersOf(capturing, sha256 as Sha256Hex).map(({ document }) => ({ document, by: "above" })),
        );
    }
  };
}
/** Tells whether the words that the files of a reading have of themselves are kept from a call, as things stand now. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
type Kept = (run: Run) => boolean;
function keptOfCall(state: State, ctx: CallContext): Kept {
  // Nothing is kept from a member's own session, so no document is looked for.
  if (inSession(ctx)) return () => false;
  const keptIn = keptFrom(state.given.text, ctx);
  let from: ReturnType<typeof wordsFrom> | null = null;
  return (run) => {
    from ??= wordsFrom(state);
    for (const { document, by } of from(run)) if (keptIn(document, by) !== null) return true;
    return false;
  };
}

/** What a file says of its date and its standing, without its words. */
const wordless = ({ dated, standing }: Pick<SourceFile, "dated" | "standing">) => ({
  dated: dated.dated === "stated" ? { ...dated, words: null } : dated,
  standing: { ...standing, words: null, passage: null },
});
/** A cut as it is told where the words of its file are kept: what the file says of its period goes with them. */
const cutWordless = (cut: C.ReadingCut | null): C.ReadingCut | null =>
  cut?.why === "period_unconfirmed" ? { ...cut, said: { covers: null, ...wordless(cut.said) } } : cut;
/** A file told so says it of itself, where it had any words to leave out. */
const fileWordless = (file: SourceFile): SourceFile =>
  (file.dated.dated === "stated" && file.dated.words !== null) || file.standing.words !== null
    ? { ...file, ...wordless(file), membersOnly: true }
    : file;

/** A reading as it is told. Of the files, those that came whole; what `slice/registers` kept, it alone says. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function readingAs(state: State, ctx: CallContext, run: Run, isKeptOf: Kept): C.ImportReading {
  const { registers } = state.given;
  const kept = keptOf(registers, run.run as ReadingId);
  const sum = summed(run);
  const files = run.files.flatMap((file): readonly SourceFile[] => {
    // While it arrives neither its size nor its fingerprint is known, and one that stopped has none.
    if (file.unchanged !== null || file.got === null || file.got.bytes === 0) return [];
    const place = toPlace(file);
    return place === null ? [] : [sourceFileOf(registers, ctx, run.register as never, place)];
  });
  const documents = kept.files.flatMap(({ document }): readonly InformationId[] =>
    document === null ? [] : [document],
  );
  const isKept = isKeptOf(run);
  const cut = run.cut as C.ReadingCut | null;
  const leftOut = new Map(run.files.flatMap((file) => file.leftOut.map((one) => [one.heading, one] as const)));
  const emptied = new Map<string, number>();
  for (const file of run.files) {
    for (const [heading, cells] of Object.entries(file.emptied))
      emptied.set(heading, (emptied.get(heading) ?? 0) + cells);
  }
  return {
    reading: run.run as ReadingId,
    began: run.began,
    ended: run.ended,
    as: run.by,
    because: run.because,
    doing: DOING[run.state],
    cut: isKept ? cutWordless(cut) : cut,
    files: isKept ? files.map(fileWordless) : files,
    documents,
    bytesRead: sum.bytes,
    rowsRead: sum.rows,
    rows: {
      added: kept.added,
      changed: kept.changed,
      behind: kept.behind,
      gone: sum.gone,
      notFound: sum.notFound,
      held: sum.held,
      undetermined: sum.undetermined,
      passedOver: sum.passedOver,
    },
    leftOut: isKept ? [] : [...leftOut.values()],
    // A file that was opened and passed over is taken to hold nothing: one that cut its reading is told by the cut.
    unsaid: [
      ...new Set(
        run.files.flatMap(({ part, said, data }) =>
          run.because === "watched" && said !== null && data === null ? [part] : [],
        ),
      ),
    ],
    emptied: isKept ? [] : [...emptied].map(([heading, cells]) => ({ heading, cells })),
    ...(isKept ? { membersOnly: true as const } : {}),
  };
}
/** An import as it is told to a call that sees it. */
export function importAs(
  state: State,
  ctx: CallContext,
  held: Standing,
  isKeptOf: Kept = keptOfCall(state, ctx),
): C.RegisterImport {
  const last = lastRunOf(state, "reading", held.import);
  if (last === null) throw new TypeError("register imports: an import was never read");
  const why = watchedNow(state, ctx, held);
  return {
    import: held.import,
    register: held.register,
    parts: held.parts,
    filter: held.filter,
    covers: [...confirmedFor(state, ctx, held)].map(([part, { covers }]) => ({ part, covers })),
    for: held.project === null ? "team" : { project: held.project },
    behind: { member: held.behind, since: held.since, active: state.given.activeMember(held.behind) },
    watched: why === null ? { watched: true, turn: turnOf(state, held) } : { watched: false, why },
    until: held.until,
    last: readingAs(state, ctx, last, isKeptOf),
  };
}

/** A page's place is that of the last thing it told, which the caller has seen: one that names what the call may not see
 *  is none. */
export async function importsRun(
  state: State,
  ctx: CallContext,
  asked: {
    readonly register: string | null;
    readonly project: string | null;
    readonly watched: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
): Answered<
  OperationsPage<C.RegisterImport>,
  "arguments_malformed" | "register_unknown" | "project_unknown" | "position_malformed"
> {
  if (asked.register !== null && registerOf(state.given.list, ctx, asked.register) === null)
    return refuse("register_unknown");
  if (asked.project !== null && state.given.position(ctx, asked.project as Id<string>) === null)
    return refuse("project_unknown");
  const all = state
    .rows(
      sql`SELECT i.*, (SELECT MAX(r.began) FROM ${READING} r WHERE r.owner = i.import) AS last FROM ${IMPORT} i ORDER BY last DESC, i.import DESC`,
    )
    .map((row) => ({ held: standingFrom(row), place: `${String(row.last)} ${String(row.import)}` }))
    .filter(({ held }) => sees(ctx, held.project));
  const { after } = asked;
  // Its import may have been read again since, and then stands elsewhere: the page goes on from where it stood.
  if (after !== null && (!PLACE.test(after) || !all.some(({ held }) => held.import === after.split(" ")[1])))
    return refuse("position_malformed");
  const limit = limitOf(asked.limit, OPERATIONS_PAGE_MAX);
  const found: typeof all = [];
  for (const one of all) {
    if (found.length > limit) break;
    const { held, place } = one;
    if (after !== null && place >= after) continue;
    if (asked.register !== null && held.register !== asked.register) continue;
    if (asked.project !== null && held.project !== asked.project) continue;
    if (asked.watched && watchedNow(state, ctx, held) !== null) continue;
    found.push(one);
  }
  const pause = fetchingPause(state.given.acts);
  const isKeptOf = keptOfCall(state, ctx);
  return accept({
    items: found.slice(0, limit).map(({ held }) => importAs(state, ctx, held, isKeptOf)),
    next: found.length > limit ? (found[limit - 1]?.place ?? null) : null,
    paused: pause.ok ? pause.value : pause.code,
  });
}
const PLACE = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z RIMP-[\w-]+$/;

export async function readingsRun(
  state: State,
  ctx: CallContext,
  asked: { readonly import: string; readonly after: string | null; readonly limit: number },
): Answered<RegistersPage<C.ImportReading>, "arguments_malformed" | "import_unknown" | "position_malformed"> {
  const held = importSeen(state, ctx, asked.import);
  if (held === null) return refuse("import_unknown");
  const from = asked.after === null ? null : runOf(state, "reading", asked.after);
  if (asked.after !== null && from?.owner !== held.import) return refuse("position_malformed");
  const limit = limitOf(asked.limit, OPERATIONS_PAGE_MAX);
  const rows = state.rows(
    from === null
      ? sql`SELECT run FROM ${READING} WHERE owner = ${held.import} ORDER BY began DESC, run DESC LIMIT ${limit + 1}`
      : sql`SELECT run FROM ${READING} WHERE owner = ${held.import} AND (began < ${from.began} OR (began = ${from.began} AND run < ${from.run})) ORDER BY began DESC, run DESC LIMIT ${limit + 1}`,
  );
  const found = rows.flatMap(({ run }) => runOf(state, "reading", String(run)) ?? []);
  const isKeptOf = keptOfCall(state, ctx);
  return accept({
    items: found.slice(0, limit).map((run) => readingAs(state, ctx, run, isKeptOf)),
    next: found.length > limit ? (found[limit - 1]?.run ?? null) : null,
  });
}

/** The rows of a reading are the evidence's; that it was read, and for which import, is told only to who sees that. */
// canon:k96jgc — Following watches and captures, and never says what a change means
export async function readingRowsRun(
  state: State,
  ctx: CallContext,
  asked: {
    readonly import: string;
    readonly reading: string;
    readonly which: "added" | "changed" | "behind" | "gone" | "not_found";
    readonly after: string | null;
    readonly limit: number;
  },
): Answered<
  RegistersPage<{ readonly row: RegisterRow; readonly before: RowVersion | null; readonly behind: RowVersion | null }>,
  "arguments_malformed" | "import_unknown" | "reading_unknown" | "position_malformed" | "assisted_waits"
> {
  if (ctx.class !== "interface" && state.assistedWaits) return refuse("assisted_waits");
  const held = importSeen(state, ctx, asked.import);
  if (held === null) return refuse("import_unknown");
  if (runOf(state, "reading", asked.reading)?.owner !== held.import) return refuse("reading_unknown");
  const { reading, which, after } = asked;
  const besides = after === null ? null : (BESIDES.exec(after)?.[1] ?? null);
  if (besides === null) {
    const own = await rowsOfReading(state.given.registers, ctx, reading as ReadingId, which, after, asked.limit);
    if (!own.ok || own.value.next !== null || which === "behind") return own;
    const isMore = besidesOwn(state, reading, which, "", 1).rows.length > 0;
    return isMore ? accept({ ...own.value, next: "besides " }) : own;
  }
  if (which === "behind") return refuse("position_malformed");
  // What others brought in or moved since the turn before, each row as it stands now.
  const { rows, next } = besidesOwn(state, reading, which, besides, limitOf(asked.limit, REGISTERS_PAGE_MAX));
  const items = [];
  for (const row of rows) {
    const held = await call(state.given.ops, ctx, readRow, { row, after: null, limit: 2 });
    // One removed since is told of no more.
    if (!held.ok) continue;
    const before = which === "changed" ? (held.value.items[1] ?? null) : null;
    items.push({ row: held.value.row, before, behind: null });
  }
  return accept({ items, next: next === null ? null : `besides ${next}` });
}
const BESIDES = /^besides (.*)$/;
