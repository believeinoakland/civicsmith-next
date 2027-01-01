// The files of a register as a member reads them, and what a member says of one.
import { compare, isCalendarDate, type When } from "@civicsmith/found-civil-time";
import { readExtent } from "@civicsmith/found-passages";
import { type DocumentUnknown, REASON_MAX } from "@civicsmith/intake-capture";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import { type DocumentNotInUse, readPassage } from "@civicsmith/kernel-passages";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { arm } from "@civicsmith/kernel-scheduler";
import { append, sql } from "@civicsmith/kernel-store";
import { REGISTERS_PAGE_MAX, registerOf } from "@civicsmith/slice-register-list";
import type { ReasonMalformed } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import {
  changeFile,
  dataNoted,
  displaced,
  documentsLimited,
  type FileRow,
  fileAt,
  fileNamed,
  filesHeld,
  filesOf,
  isTold,
  judgeLesser,
  orderIn,
  placedAs,
  placedWith,
  spanOf,
  tellFile,
  worldOf,
  writePlaces,
} from "./files.ts";
import type { World } from "./history.ts";
import { jobStep } from "./jobs.ts";
import { type Job, jobOf, leaveMoves } from "./moving.ts";
import { actRefused, bump, isBeingKept, numberAt, positionAt, runIn, type State } from "./state.ts";
import { DATA, SETTLED } from "./tables.ts";
import { accept, byText, coded, isBlank, jsonOf, limitOf, must, refuse, said, sizeOf, there } from "./values.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T extends JsonValue, infer _C, infer _N> ? A : never;
type Refusals<O> = O extends Op<infer _A, infer _T extends JsonValue, infer K, infer _N> ? K : never;

// ---- the files, listed ----

/** By part and period, the latest first; within a period those in order, the last first, then those out of it, then
 *  those by which nothing goes. */
function listed(files: readonly FileRow[], placesFor: (data: number) => World): readonly FileRow[] {
  const rank = (file: FileRow): number => {
    const place = placesFor(file.data).get(file.n);
    return place === undefined ? 2 : place === null ? 1 : 0;
  };
  return [...files].sort(
    (a, b) =>
      byText(a.part, b.part) ||
      byText(spanOf(b.covers).split("/").reverse().join("/"), spanOf(a.covers).split("/").reverse().join("/")) ||
      rank(a) - rank(b) ||
      (placesFor(b.data).get(b.n) ?? 0) - (placesFor(a.data).get(a.n) ?? 0) ||
      files.indexOf(b) - files.indexOf(a),
  );
}
export async function filesRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.filesOfRegister>,
): Promise<Outcome<C.RegistersPage<C.SourceFile>, Refusals<typeof C.filesOfRegister>, OffendingItems>> {
  if (ctx.class === "assistant") return refuse("assisted_waits");
  const { register, part, after } = args;
  const known = registerOf(state.given.list, ctx, register);
  if (known === null) return refuse("register_unknown");
  const files = filesHeld(state, register, part);
  const places = new Map<number, World>();
  const placesFor = (data: number): World => {
    const held = places.get(data) ?? worldOf(state, data);
    places.set(data, held);
    return held;
  };
  const all = listed(files, placesFor).filter((file) => isTold(state, ctx, file, placesFor(file.data)));
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  if (part !== null && all.length === 0 && !known.parts.some((one) => one.part === part))
    return refuse("part_unknown", { facts: [said("part", part)] });
  const list = jsonOf(["files", register, part]);
  const from = after === null ? accept(null) : numberAt(state, list, after);
  if (!from.ok) return from;
  const begins = from.value === null ? 0 : all.findIndex(({ n }) => n === from.value) + 1;
  const limit = limitOf(args.limit, REGISTERS_PAGE_MAX);
  const told = all.slice(begins);
  const items = told.slice(0, limit);
  const last = items.at(-1);
  return accept({
    items: items.map((file) => tellFile(state, ctx, file, placesFor(file.data))),
    next: told.length > limit && last !== undefined ? positionAt(state, list, last.n) : null,
  });
}

// ---- what a member says of a file ----

const WORDS_MAX = 500;
const misstated = (field: string, ...facts: readonly ReturnType<typeof said>[]) =>
  refuse("file_misstated", { facts: [coded("field", field), ...facts] });
/** Whether a reason can stand: nothing cuts it later, so it doesn't begin with a web address. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const isReason = (reason: string): boolean =>
  !isBlank(reason) && sizeOf(reason) <= REASON_MAX && !beginsWithAddress(reason);
const isDate = (on: When): boolean => {
  const itself = compare(on, on);
  return typeof itself === "string" || !("refused" in itself);
};

async function misstatedIn(
  state: State,
  ctx: CallContext,
  { covers, date, standing }: C.FileSettled,
): Promise<
  Outcome<
    true,
    C.FileMisstated | ReasonMalformed | DocumentUnknown | DocumentNotInUse | C.DocumentLimited,
    OffendingItems
  >
> {
  if (covers.covers === "period") {
    const { start, end } = covers.period;
    if (!isCalendarDate(start) || !isCalendarDate(end) || start > end) return misstated("period");
  }
  if (date !== null && date !== "withdrawn") {
    if (!isDate(date.on)) return misstated("date");
    if (!isReason(date.reason)) return refuse("reason_malformed");
  }
  if (standing === null || standing === "withdrawn" || standing.standing === "undetermined") return accept(true);
  if (isBlank(standing.words)) return misstated("words");
  const size = sizeOf(standing.words);
  if (size > WORDS_MAX) return misstated("words", said("size", size), said("bound", WORDS_MAX));
  if (standing.passage.in !== "document") return accept(true);
  const { document, place } = standing.passage;
  if (!readExtent(place).ok) return misstated("place");
  const read = await readPassage(
    state.given.record,
    ctx,
    { document, extent: place } as unknown as Parameters<typeof readPassage>[2],
    null,
  );
  if (!read.ok && read.code === "passage_unknown") return refuse("document_unknown");
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  if (!read.ok) return refuse("document_not_in_use");
  // Every reader of the file is told where its standing stands, so the page is one they all may read.
  if (documentsLimited(state, document) !== false) return refuse("document_limited");
  return read.value.holds === false ? misstated("place") : accept(true);
}

/** What is said of a file, with the place of the passage that states its standing as it was read: the form a person reads
 *  is the place's own, never words of whoever sent it. A place that can't be read stays, to be refused. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
function placed(settled: C.FileSettled): C.FileSettled {
  const { standing } = settled;
  if (typeof standing !== "object" || standing === null || standing.standing === "undetermined") return settled;
  if (standing.passage.in !== "document") return settled;
  const read = readExtent(standing.passage.place);
  if (!read.ok) return settled;
  const passage = { ...standing.passage, place: read.extent as unknown as typeof standing.passage.place };
  return { ...settled, standing: { ...standing, passage } };
}

/** The most steps of moving rows that a member's own act waits for; `register-rows` does the rest. */
const STEPS = 4;

// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
export async function settleRun(
  state: State,
  ctx: CallContext,
  { file: asked, said: given, reason }: ArgsOf<typeof C.settleFile>,
): Promise<Outcome<C.SourceFile, Refusals<typeof C.settleFile>, OffendingItems>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const seen = seenFile(state, ctx, asked);
  if (seen === null) return refuse("source_file_unknown");
  if (reason !== null && !isReason(reason)) return refuse("reason_malformed");
  const settled = placed(given);
  const fault = await misstatedIn(state, ctx, settled);
  if (!fault.ok) return fault;
  const done = state.transact(ctx, (tx) => {
    const refusedNow = actRefused(state, ctx);
    if (refusedNow !== null) return refuse(refusedNow);
    const file = seenFile(state, ctx, asked);
    if (file === null) return refuse("source_file_unknown");
    const { n, register, part } = file;
    if (isBeingKept(state, register, part) || jobOf(state, register, part) !== null) return refuse("file_being_kept");
    const at = state.instant();
    const by = ctx.caller;
    const counts = worldOf(state, file.data).has(n);
    const to = dataNoted(state, tx, register, { part, covers: settled.covers }, counts);
    const { date, standing } = settled;
    const datedBy =
      date === null ? file.datedBy : date === "withdrawn" ? null : ({ dated: "member", ...date, by, at } as const);
    const standingBy =
      standing === null
        ? file.standingBy
        : standing === "withdrawn"
          ? null
          : standing.standing === "undetermined"
            ? { standing: "undetermined", words: null, passage: null, by }
            : { ...standing, by };
    const why = reason === null ? file.why : { reason, by, at };
    const orNull = (value: object | null): string | null => (value === null ? null : jsonOf(value));

    const datas = [...new Set([file.data, to])];
    const before = new Map(datas.map((data) => [data, worldOf(state, data)]));
    const times = state.one(sql`SELECT count(*) AS times FROM ${SETTLED} WHERE file = ${n}`);
    must(
      append(tx, SETTLED, {
        file: n,
        n: Number(times?.times ?? 0) + 1,
        said: jsonOf(settled),
        page:
          typeof standing === "object" && standing !== null && standing.standing !== "undetermined"
            ? standing.passage.in === "document"
              ? standing.passage.document
              : file.from.document
            : null,
        reason,
        by_actor: by,
        at,
      }),
      "what was said of a file",
    );
    changeFile(
      tx,
      (table) =>
        sql`UPDATE ${table} SET data = ${to}, confirmed = ${jsonOf({ by, at })}, dated_by = ${orNull(datedBy)}, standing_by = ${orNull(standingBy)}, why = ${orNull(why)} WHERE n = ${n}`,
    );
    // The same data as another settlement or reading called it keeps its first name; one nobody holds rows of has the key of its part.
    runIn(
      tx,
      sql`UPDATE ${DATA} SET keyed = (SELECT keyed FROM ${DATA} WHERE data = ${file.data}) WHERE data = ${to} AND keyed IS NULL`,
    );
    if (counts) {
      const after = new Map(
        datas.map((data) => {
          const stood = there(before.get(data), "where the files stood");
          // In the order they were brought in, which a file keeps that covers something else now.
          return [data, placedAs(filesOf(state, data).filter((one) => one.n === n || stood.has(one.n)))];
        }),
      );
      for (const data of datas)
        writePlaces(tx, there(before.get(data), "the files"), there(after.get(data), "the files"));
      const others = datas.flatMap((data) =>
        displaced(there(before.get(data), "the files"), there(after.get(data), "the files")),
      );
      const [was, is] = [there(before.get(file.data), "the files"), there(after.get(to), "the files")];
      const isMoved = to !== file.data || others.length > 0 || orderOf(was) !== orderOf(is);
      if (isMoved) {
        const job: Extract<Job, { job: "files" }> = {
          job: "files",
          stood: datas.map((data) => [data, [...there(before.get(data), "the files")]]),
          changed: [...new Set([n, ...others])],
          moved: to === file.data ? null : { file: n, from: file.data, to },
          // Dated as the last, it is a later state of the data that the source has; anything else puts a word right.
          source:
            to === file.data &&
            typeof date === "object" &&
            date !== null &&
            orderIn(is, n) === "last" &&
            orderIn(was, n) !== "last",
          done: [],
        };
        leaveMoves(state, tx, register, part, job);
      }
      if (date !== null || standing !== null || to !== file.data) judgeLesser(state, tx, n, is);
    } else if (date !== null || standing !== null || to !== file.data) {
      judgeLesser(state, tx, n, placedWith(state, to, worldOf(state, to), there(fileAt(state, n), "the file")));
    }
    bump(tx, register, part);
    return accept({ n, register, part });
  });
  if (!done.ok) return done;
  const { n, register, part } = done.value;
  for (let step = 0; step < STEPS; step += 1) if (!(await jobStep(state, ctx, register, part))) break;
  if (jobOf(state, register, part) !== null) await arm(state.given.scheduler);
  const file = there(fileAt(state, n), "the file");
  return accept(tellFile(state, ctx, file, worldOf(state, file.data)));
}
const orderOf = (world: World): string =>
  jsonOf(
    [...world].sort(([a, x], [b, y]) => (x ?? 0) - (y ?? 0) || a - b).map(([file, place]) => [file, place === null]),
  );
export function seenFile(state: State, ctx: CallContext, asked: string): FileRow | null {
  const file = fileNamed(state, asked);
  return file !== null && isTold(state, ctx, file, worldOf(state, file.data)) ? file : null;
}
