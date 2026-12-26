// What is held of a register as a whole: what `slice/register-list` asks of it, what a reading proved, what is told of
// the register itself, and the slot by which imports are known.
import type { Instant } from "@civicsmith/kernel-grammar";
import { joinTransaction, sql } from "@civicsmith/kernel-store";
import { describedNow, forgetStatedWords, type RegisterUse } from "@civicsmith/slice-register-list";
import type * as C from "../contract.ts";
import { dateOf, type FileRow, fileAt, fileNamed, filesHeld, isAddressCut, isPlaced, setCutTold } from "./files.ts";
import { noteGiven } from "./given.ts";
import { laterOf } from "./order.ts";
import { isHeld, runIn, State, tell, textOrNull } from "./state.ts";
import { CUT_TOLD, DATA, DESCRIBED, FILE, FILE_ALONE, FOUND, HELD, PASS, PROVED, PROVED_ALONE, ROW } from "./tables.ts";
import { accept, byText, grouped, jsonOf, refuse } from "./values.ts";

function newsOf(state: State, register: string) {
  const now = describedNow(state.given.list, register as C.RegisterId);
  if (now === null) return null;
  const [described, limit] = [jsonOf(now.then), jsonOf(now.useLimit)];
  const row = state.one(sql`SELECT described, use_limit FROM ${HELD} WHERE register = ${register}`);
  const [toldThen, toldLimit] = [textOrNull(row?.described), textOrNull(row?.use_limit)];
  return toldThen === described && toldLimit === limit ? null : { described, limit, toldThen, toldLimit };
}
export const hasNews = (state: State, register: string): boolean => newsOf(state, register) !== null;
/** What is said of a register now, set against what was last told of it, for the profiles tell nobody that they
 *  changed: each difference is told once. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export function noteDescribed(state: State, register: string): void {
  const news = isHeld(state, register) ? newsOf(state, register) : null;
  if (news === null) return;
  const { described, limit, toldThen, toldLimit } = news;
  state.transact(null, (tx) => {
    const at = state.instant();
    if (toldThen !== null && toldThen !== described) tell(tx, register, null, "register_changed", at);
    if (toldLimit !== null && toldLimit !== limit) tell(tx, register, null, "use_limit_changed", at);
    runIn(
      tx,
      sql`INSERT INTO ${HELD} (register, described, use_limit) VALUES (${register}, ${described}, ${limit}) ON CONFLICT (register) DO UPDATE SET described = excluded.described, use_limit = excluded.use_limit`,
    );
    return accept(true);
  });
}

/** The documents that files were read from whose address was cut back, or stands whole again, since that was last told:
 *  capture tells nobody of it. */
export const recut = (state: State): readonly { readonly document: string; readonly isCut: boolean }[] =>
  state
    .rows(
      sql`SELECT d.document, c.document AS told FROM (SELECT document FROM ${FILE} UNION SELECT document FROM ${FILE_ALONE}) d LEFT JOIN ${CUT_TOLD} c ON c.document = d.document WHERE d.document IS NOT NULL`,
    )
    .map(({ document, told }) => {
      const isCut = isAddressCut(state, String(document));
      return { document: String(document), isCut, isNews: isCut !== (textOrNull(told) !== null) };
    })
    .filter(({ isNews }) => isNews);
/** Tells of each register that a file of it, by which something goes, says otherwise from where it came. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function noteRecut(state: State): void {
  const news = recut(state);
  if (news.length === 0) return;
  state.transact(null, (tx) => {
    const registers = new Set<string>();
    for (const { document, isCut } of news) {
      setCutTold(tx, document, isCut);
      for (const row of runIn(tx, sql`SELECT DISTINCT register FROM ${FILE} WHERE document = ${document}`))
        registers.add(String(row.register));
    }
    for (const register of registers) tell(tx, register, null, "origin_changed", state.instant());
    return accept(true);
  });
}

/** What the slot `RegisterUse` of `slice/register-list` is filled with. When a register was last read, and how big a
 *  part proved, is told of a reading that changed what is held, or that the call sees; of any other to nobody. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:m3nb22 — A count is a disclosure
export const useOf = (state: State): RegisterUse => ({
  held: (ctx, register) => {
    const seen = state.importsSeen(ctx, register);
    const isSeen = state.readingsSeen(ctx, register);
    const provedIn = (table: typeof PROVED) => state.rows(sql`SELECT * FROM ${table} WHERE register = ${register}`);
    const proved = grouped(
      [...provedIn(PROVED), ...provedIn(PROVED_ALONE).filter(({ reading }) => isSeen(String(reading)))].sort((a, b) =>
        byText(String(a.at), String(b.at)),
      ),
      ({ part }) => String(part),
    );
    const changed = textOrNull(state.one(sql`SELECT changed FROM ${HELD} WHERE register = ${register}`)?.changed);
    const lastRead = [changed, ...seen.map(({ last }) => last?.at ?? null)]
      .filter((at) => at !== null)
      .sort()
      .at(-1);
    const rows = state.one(
      sql`SELECT count(*) AS rows FROM ${ROW} r JOIN ${DATA} d ON d.data = r.data WHERE d.register = ${register} AND r.standing = 'stands' AND r.into_row IS NULL`,
    );
    return {
      held: isHeld(state, register)
        ? { rows: Number(rows?.rows ?? 0), lastRead: (lastRead ?? null) as Instant | null }
        : null,
      proved: [...proved].flatMap(([part, all]) => {
        const last = all.at(-1);
        return last === undefined
          ? []
          : [{ part, bytes: Number(last.bytes), rows: Number(last.rows), at: String(last.at) as Instant }];
      }),
      imported: seen.length > 0,
    };
  },
  inUse: (register) => isHeld(state, register),
  moved: (open, register, did) => {
    if (!isHeld(state, register)) return;
    const tx = joinTransaction(open, state.given.store);
    tell(tx, register, null, did, state.instant());
    // What was told of the register is noted anew at the next look, when the correction stands.
    runIn(
      tx,
      did === "register_changed"
        ? sql`UPDATE ${HELD} SET described = NULL WHERE register = ${register}`
        : sql`UPDATE ${HELD} SET use_limit = NULL WHERE register = ${register}`,
    );
  },
});

export const registerImportsSeen: typeof C.registerImportsSeen = (registers, seen, asked) => {
  const state = State.of(registers);
  if (state.seen !== null) return refuse("slot_filled");
  state.seen = seen;
  state.asked = asked;
  return accept(true);
};

/** Whether the size a file proved to have is its part's: a file its source gave here, or where it never gave one, the
 *  document whose own date is the latest of the part's. It is weighed against the files by which something goes, so that
 *  what only a hidden project read changes nothing told of any other's. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function isPartsSize(state: State, file: FileRow): boolean {
  if (file.from.arrival === null) return true;
  const all = filesHeld(state, file.register, file.part).filter(({ n }) => n === file.n || isPlaced(state, n));
  const on = dateOf(file);
  if (on === null || all.some(({ from }) => from.arrival === null)) return false;
  return all.every((other) => {
    const date = other.n === file.n ? null : dateOf(other);
    return date === null || laterOf(on, date) === "a";
  });
}

export const noteRead: typeof C.noteRead = (registers, open, { reading, register, at, parts, unchanged }) => {
  const state = State.of(registers);
  const tx = joinTransaction(open, state.given.store);
  const hasChanged = state.one(sql`SELECT 1 AS held FROM ${FOUND} WHERE reading = ${reading} LIMIT 1`) !== null;
  const read = state
    .rows(sql`SELECT file FROM ${PASS} WHERE reading = ${reading}`)
    .flatMap((row) => fileAt(state, Number(row.file)) ?? []);
  for (const { part, bytes, rows } of parts) {
    const file = read.findLast((one) => one.part === part);
    if (file === undefined || !isPartsSize(state, file)) continue;
    runIn(
      tx,
      sql`INSERT INTO ${hasChanged ? PROVED : PROVED_ALONE} (register, part, reading, bytes, rows, at) VALUES (${register}, ${part}, ${reading}, ${bytes}, ${rows}, ${at}) ON CONFLICT (register, part, reading) DO NOTHING`,
    );
  }
  for (const given of unchanged) {
    const file = fileNamed(state, given);
    if (file === null) throw new TypeError("registers: the file said to be unchanged was never read");
    noteGiven(state, tx, reading, file, at);
  }
};

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetNamedWords: typeof C.forgetNamedWords = (registers, open, register, ground, by, hold) => {
  const state = State.of(registers);
  const gone = forgetStatedWords(state.given.list, open, register, ground, by, hold);
  if (!gone.ok) return gone;
  if (gone.value === null) return accept(false);
  const tx = joinTransaction(open, state.given.store);
  const now = describedNow(state.given.list, register as C.RegisterId)?.then;
  if (now === undefined) return accept(true);
  const words = new Set(gone.value);
  for (const row of state.rows(sql`SELECT * FROM ${DESCRIBED} WHERE register = ${register}`)) {
    const still = (field: "name" | "source" | "address"): string =>
      words.has(String(row[field])) ? now[field] : String(row[field]);
    runIn(
      tx,
      sql`UPDATE ${DESCRIBED} SET name = ${still("name")}, source = ${still("source")}, address = ${still("address")} WHERE n = ${row.n ?? null}`,
    );
  }
  runIn(tx, sql`UPDATE ${HELD} SET described = ${jsonOf(now)} WHERE register = ${register} AND described IS NOT NULL`);
  return accept(true);
};
