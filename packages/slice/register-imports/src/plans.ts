// What an import would add: a filter begun from a project; a plan, worked out from a small part of each file; its count
// of every row, which goes on by itself as a reading does; and the plan as its maker reads it.

import { keepBrowser } from "@civicsmith/intake-fetch";
import { heldDocuments } from "@civicsmith/intake-review";
import type { Id, Instant, Outcome, Refused, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { openRegisterFile, registerOf, registerRead } from "@civicsmith/slice-register-list";
import {
  FILTER_LIMITS,
  type Figure,
  type FileCovers,
  type FileSaid,
  type FileToPlace,
  filterFor,
  partStands,
  type RegisterRead,
  type RowFilter,
  setAgainstHeld,
} from "@civicsmith/slice-registers";
import { entityOf, identifiersHeld } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { alikeKey, filesFor } from "./asking.ts";
import { cameFrom, documentRefused, hasHeadingsApart, headingsOf, lookAtLeaving, saidOf, takeRows } from "./reading.ts";
import {
  beginRun,
  endedIn,
  type FileToRead,
  hasCome,
  isUnderWay,
  lastRunOf,
  type Run,
  summed,
  workOf,
} from "./runs.ts";
import {
  betterOf,
  coversOf,
  datedBy,
  filesHeld,
  placed,
  placeRefused,
  type Stated,
  settledRefused,
  standingBy,
} from "./settled.ts";
import {
  DocumentBytes,
  type FileBytes,
  limitsOf,
  SAFETY,
  type SizeTold,
  SourceBytes,
  Stopped,
  WHOLE_BYTES_MOST,
} from "./source.ts";
import { inSession, isMaker, mayAct, runIn, type State, sees, standingFrom } from "./state.ts";
import { COUNT, COUNT_FILE, IMPORT, PLAN, PLAN_MAKER, READING, READING_FILE } from "./tables.ts";
import { accept, orNothing, parsed, refuse, refuseWith, textOrNull, written } from "./values.ts";
import { forbids, watchedNow } from "./watching.ts";

type Answered<T, K extends string> = Promise<Outcome<T, K, OffendingItems>>;

// ---- a filter begun from a project ----

export async function prefillRun(
  state: State,
  ctx: CallContext,
  asked: { readonly register: string; readonly project: string },
): Answered<
  {
    filter: RowFilter;
    filled: readonly (keyof RowFilter)[];
    without: readonly C.ProjectFacts["about"][number]["entity"][];
    unread: boolean;
  },
  "arguments_malformed" | "not_a_session" | "register_unknown" | "project_unknown"
> {
  if (!inSession(ctx)) return refuse("not_a_session");
  const register = registerOf(state.given.list, ctx, asked.register);
  if (register === null) return refuse("register_unknown");
  if (state.given.position(ctx, asked.project as Id<string>) === null) return refuse("project_unknown");
  const empty: RowFilter = {
    names: null,
    organizations: null,
    identifiers: null,
    amount: null,
    days: null,
    places: null,
    entryKinds: null,
  };
  const facts = state.facts?.(ctx, asked.project as Id<string>) ?? null;
  if (facts === null) return accept({ filter: empty, filled: [], without: [], unread: true });
  const roles = register.columns.flatMap((column) => (column.keeps ? [column.role] : []));
  const spaces = new Map(
    roles.flatMap((role) =>
      role.holds === "identifier" && role.space !== null ? [[role.space, role.is] as const] : [],
    ),
  );
  const known = facts.about.map(({ entity }) => {
    const held = entityOf(state.given.entities, ctx, entity);
    const numbers = (identifiersHeld(state.given.entities, entity) ?? []).filter(({ space }) => spaces.has(space));
    return { entity, held: held.ok ? held.value : null, numbers };
  });
  const byNumber = known.filter(({ numbers }) => numbers.length > 0);
  // A row must meet every field, so whoever is known by a name alone can't be asked for beside a number.
  const byName =
    byNumber.length > 0
      ? []
      : known.filter(
          ({ held }) =>
            held !== null &&
            roles.some(({ holds }) => holds === "name" || (holds === "organization" && held.kind !== "person")),
        );
  const asOrganizations =
    byName.length > 0 &&
    roles.some(({ holds }) => holds === "organization") &&
    byName.every(({ held }) => held?.kind !== "person");
  const taken = new Set<string>();
  const identifiers: NonNullable<RowFilter["identifiers"]>[number][] = [];
  for (const { entity, numbers } of byNumber) {
    if (identifiers.length + numbers.length > FILTER_LIMITS.entries) continue;
    taken.add(entity);
    for (const { space, value } of numbers) identifiers.push({ is: spaces.get(space) as "filer", space, value });
  }
  const names: string[] = [];
  for (const { entity, held } of byName) {
    const label = held?.label ?? "";
    if (
      names.length >= FILTER_LIMITS.entries ||
      label.length > FILTER_LIMITS.entryChars ||
      (!asOrganizations && !roles.some(({ holds }) => holds === "name"))
    )
      continue;
    taken.add(entity);
    names.push(label);
  }
  const hasPlace = roles.some(({ holds }) => holds === "place" || holds === "address");
  const places = facts.places
    .filter((one) => one.trim() !== "" && one.length <= FILTER_LIMITS.entryChars)
    .slice(0, FILTER_LIMITS.entries);
  const hasDays = facts.days !== null && (facts.days.from !== null || facts.days.to !== null);
  const filter: RowFilter = {
    ...empty,
    identifiers: identifiers.length > 0 ? identifiers : null,
    names: names.length > 0 && !asOrganizations ? names : null,
    organizations: names.length > 0 && asOrganizations ? names : null,
    days: hasDays && roles.some(({ holds }) => holds === "day") ? facts.days : null,
    places: hasPlace && places.length > 0 ? places : null,
  };
  return accept({
    filter,
    filled: (Object.keys(filter) as (keyof RowFilter)[]).filter((name) => filter[name] !== null),
    without: facts.about.map(({ entity }) => entity).filter((entity) => !taken.has(entity)),
    unread: false,
  });
}

// ---- a plan ----

/** A file of a plan as the plan was shown it: `shown` is what the member confirms by it. */
type FilePlanned = {
  readonly part: string;
  readonly said: FileSaid;
  readonly opened: boolean;
  readonly servedAt: Instant | null;
};
/** What a small part of the register, or the whole of a small one, came to, as it was worked out once. */
type Worked = {
  readonly asks: Figure;
  readonly keeps: Figure;
  readonly adds: Figure;
  readonly changes: Figure;
  readonly behind: Figure;
  readonly holds: Figure;
  readonly inStretches: boolean | null;
  readonly isWholeAndLarge: boolean;
  readonly leftOut: C.ImportPlan["leftOut"];
};
/** How many files a plan opens, and how much of each it reads. */
const SAMPLED_FILES = 3;
const SAMPLE_BYTES = 256 * 1024;

type PlanAsked = {
  readonly read: RegisterRead;
  readonly parts: readonly string[] | null;
  readonly filter: RowFilter;
  readonly from: C.ImportFrom;
  readonly project: string | null;
  readonly stated: readonly C.PartSettled[];
};
/** Whether an act may go on, by what it would ask: nothing, or the register's site, for the rows or, where its headings
 *  stand at an address of their own, for those. It is asked before anything else is, and again in the transaction that
 *  begins a run; the run goes by the register as it was read there, and ends where the register is another by then. */
export type Stays<K extends string> = (from: C.ImportFrom, read: RegisterRead) => Refused<K> | null;
/** Of an act whose weight says that it goes out. */
export const mayAsk: Stays<never> = () => null;
/** Of an act whose weight says that nothing leaves. */
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const hereAlone: Stays<C.SiteNeeded> = (from, read) =>
  from.at === "source" || hasHeadingsApart(read) ? refuse("site_needed") : null;

/** Why a register can't be planned, brought in or read again as asked; or what is asked, in its one form. It asks no
 *  source anything. */
export function askedFor<K extends string>(
  state: State,
  ctx: CallContext,
  asked: {
    readonly register: string;
    readonly parts: readonly string[] | null;
    readonly filter: RowFilter;
    readonly from: C.ImportFrom;
    readonly project: string | null;
    readonly stated: readonly C.PartSettled[];
  },
  stays: Stays<K>,
) {
  const read = registerRead(state.given.list, asked.register);
  if (!read.ok) return read;
  const goesOut = stays(asked.from, read.value);
  if (goesOut !== null) return goesOut;
  const all = new Set(read.value.files.map(({ part }) => part));
  // All parts named are not every part: one added later would tell them apart.
  const parts = asked.parts === null ? null : [...new Set(asked.parts)].sort();
  const unknown = [...(parts ?? []), ...asked.stated.map(({ part }) => part)].find((part) => !all.has(part));
  if (unknown !== undefined || parts?.length === 0)
    return refuseWith("part_unknown", [{ name: "part", value: unknown ?? null }]);
  if (asked.from.at === "source") {
    if (read.value.access !== "open") return refuse("act_required");
  } else {
    if (heldDocuments(state.given.reviewing, ctx, [asked.from.document as Id<string>])[0] === null)
      return refuse("document_unknown");
    const refused = documentRefused(state, ctx, asked.from.document);
    if (refused !== null) return refuse(refused);
  }
  // A document that isn't an archive is the file of one part, which has to be named.
  const chosen = read.value.files.filter(({ part }) => parts === null || parts.includes(part));
  if (asked.from.at === "document" && chosen.length > 1 && chosen.some(({ inside }) => inside === null))
    return refuseWith("part_unknown", [{ name: "part", value: null }]);
  const filter = filterFor(state.given.registers, read.value, asked.filter);
  if (!filter.ok) return filter;
  for (const one of asked.stated) {
    const refused = settledRefused(state, ctx, one);
    if (refused !== null) return refused;
  }
  return accept<PlanAsked>({
    read: read.value,
    parts,
    filter: filter.value,
    from: asked.from,
    project: asked.project,
    stated: asked.stated,
  });
}

type PlanRefused = C.ImportRefused | "not_a_session" | "capability_missing" | "source_unread" | "arguments_malformed";
export const planRun = (state: State, ctx: CallContext, args: PlanArgs): Answered<C.ImportPlan, PlanRefused> =>
  plannedBy(state, ctx, args, mayAsk);
export const planHeldRun = (
  state: State,
  ctx: CallContext,
  { document, ...args }: Omit<PlanArgs, "from"> & { readonly document: string },
): Answered<C.ImportPlan, PlanRefused | C.SiteNeeded> =>
  plannedBy(state, ctx, { ...args, from: { at: "document", document } }, hereAlone);
async function plannedBy<K extends string>(
  state: State,
  ctx: CallContext,
  { stated: given, ...rest }: PlanArgs,
  stays: Stays<K>,
): Answered<C.ImportPlan, PlanRefused | K> {
  const asked = { ...rest, stated: placed(given) };
  const project = asked.for === "team" ? null : asked.for.project;
  const may = mayAct(state, ctx, project);
  if (!may.ok) return may;
  const wanted = askedFor(state, ctx, { ...asked, project }, stays);
  if (!wanted.ok) return wanted;
  const misplaced = await placeRefused(state, ctx, asked.stated);
  if (misplaced !== null) return misplaced;
  const { read, parts, filter, from, stated } = wanted.value;
  // What goes on without the member presents as them all the same, so their browser is kept while they are here.
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  if (asked.by === "count") keepBrowser(state.given.fetching, ctx);
  const at = state.instant();
  const files: readonly FileToRead[] = filesFor(read, parts, filter, from).map((file) => ({
    ...file,
    confirmed: null,
    stated: null,
    reason: null,
  }));
  let sampled: Awaited<ReturnType<typeof samples>>;
  try {
    sampled = await samples(state, ctx, wanted.value, files);
  } catch (thrown) {
    if (thrown instanceof Stopped) return unreadBy(thrown);
    throw thrown;
  }
  if (!sampled.ok) return sampled;
  // All may have changed while the source was asked: the member's place in the project, the register, the document.
  const still = mayAct(state, ctx, project);
  if (!still.ok) return still;
  const again = askedFor(state, ctx, { ...asked, project }, stays);
  if (!again.ok) return again;
  // Of a register that is described otherwise by now, the plan says so as it is begun (`plan_stale`).
  const plan = `RPLAN-${state.drawn(32)}`;
  const { planned, worked } = sampled.value;
  state.transact(ctx, (tx) => {
    runIn(tx, sql`INSERT INTO ${PLAN_MAKER} (plan, maker) VALUES (${plan}, ${ctx.caller})`);
    runIn(
      tx,
      sql`INSERT INTO ${PLAN} (plan, maker, made, register, stamp, parts, filter, source, document, project, files, worked) VALUES (${plan}, ${ctx.caller}, ${at}, ${read.register}, ${read.stamp}, ${written(parts)}, ${JSON.stringify(filter)}, ${JSON.stringify(from)}, ${from.at === "document" ? from.document : null}, ${project}, ${JSON.stringify(planned.map((file) => ({ ...file, stated: stated.find(({ part }) => part === file.part) ?? null })))}, ${JSON.stringify(worked)})`,
    );
    if (asked.by === "count") {
      beginRun(tx, {
        kind: "count",
        run: `RCOUNT-${plan.slice(6)}`,
        owner: plan,
        read,
        filter,
        from,
        project,
        by: ctx.caller,
        because: "member_asked",
        counted: null,
        began: at,
        files: files.map((file) => {
          const said = planned.find(({ part }) => part === file.part)?.said.covers?.covers ?? null;
          const one = stated.find(({ part }) => part === file.part) ?? null;
          const covers = one?.covers ?? said;
          return {
            ...file,
            confirmed: covers === null ? null : { covers, shown: said, by: ctx.caller, at },
            stated: one === null ? null : { date: one.date, standing: one.standing, by: ctx.caller, at },
          };
        }),
      });
    }
    return accept(true);
  });
  if (asked.by === "count") await arm(state.given.scheduler);
  const held = planHeld(state, ctx, plan);
  if (held === null) throw new TypeError("register imports: a plan just made isn't held");
  return accept(await planAs(state, ctx, held));
}
export type PlanArgs = {
  readonly register: string;
  readonly parts: readonly string[] | null;
  readonly filter: RowFilter;
  readonly from: C.ImportFrom;
  readonly for: C.ImportFor;
  readonly stated: readonly C.PartSettled[];
  readonly by: "estimate" | "count";
};
/** What the source not being read is told as: its code, whose it is, and what was told beside it. */
function unreadBy(why: Stopped) {
  const code = why.cut.why === "source" ? why.cut.code : why.cut.why;
  if (why.owner === SAFETY && String(code) !== "files_unavailable")
    return code === "document_unknown" ? refuse("document_unknown") : refuse("document_not_in_use", why.told);
  const facts: RefusalFact[] = [
    { name: "reason", code: String(code), ...(why.cut.why === "source" ? { owner: why.owner } : {}) },
    ...(why.told.facts ?? []),
  ];
  if (why.headings !== null) facts.push({ name: "field", code: "headings_address" });
  return refuse("source_unread", { ...why.told, facts });
}

/** Reads a small part of the first files and sets it against what is held, as a reading would, keeping nothing. */
async function samples(state: State, ctx: CallContext, asked: PlanAsked, files: readonly FileToRead[]) {
  const { read, from, filter } = asked;
  const run = { from };
  const headings = await headingsOf(state, ctx, null, read);
  const at = state.instant();
  const listed = registerOf(state.given.list, ctx, read.register);
  const planned = new Map<string, FilePlanned>();
  const leftOut = new Map<string, C.ImportPlan["leftOut"][number]>();
  const sums = { asked: 0, read: 0, rows: 0, wanted: 0, wantedBytes: 0, added: 0, changed: 0, behind: 0, held: 0 };
  let isWhole = files.length <= SAMPLED_FILES;
  let isCompared = true;
  let inStretches = (from.at === "document" ? true : null) as boolean | null;
  let sizeKnown = 0;
  let sizeUnknown = false;
  let isWholeAndLarge = false;
  let scale = 0;
  for (const [n, file] of files.entries()) {
    const stated = asked.stated.find(({ part }) => part === file.part) ?? null;
    if (n >= SAMPLED_FILES) {
      if (!planned.has(file.part)) {
        planned.set(file.part, {
          part: file.part,
          said: saidOf(state, ctx, run, read, file, null, null),
          opened: false,
          servedAt: from.at === "source" ? at : null,
        });
      }
      const size = listed?.parts.find(({ part }) => part === file.part)?.bytes;
      if (file.number === null && size !== undefined && size.figure !== null) sizeKnown += size.figure;
      else sizeUnknown = true;
      continue;
    }
    let bytes: FileBytes | null = null;
    try {
      if (from.at === "document") bytes = await DocumentBytes.of(state, ctx, from.document);
      else {
        const source = new SourceBytes(state, ctx, file.address ?? "", { directed: "none" }, null);
        bytes = source;
        await source.open(0);
      }
      const of = file.number === null ? "file" : "answer";
      const opened = await openRegisterFile(state.given.list, read, file.part, bytes, headings.names, null, of);
      if (!opened.ok) return refuseWith(opened.code, limitsOf(opened as SizeTold));
      const { told } = opened.value;
      const got = await opened.value.stretch(null, SAMPLE_BYTES);
      if (!got.ok) return refuseWith(got.code, limitsOf(got as SizeTold));
      const camefrom = cameFrom(state, run, read, file, told, bytes);
      const said = saidOf(state, ctx, run, read, file, told, camefrom);
      if (!planned.has(file.part))
        planned.set(file.part, {
          part: file.part,
          said,
          opened: true,
          servedAt: from.at === "source" ? camefrom.at : null,
        });
      for (const heading of told.headings) {
        const column = read.columns.find((one) => one.heading === heading);
        if (column === undefined || !column.keeps)
          leftOut.set(heading, { heading, why: column === undefined ? "not_said" : column.why });
      }
      const taken = await takeRows(state, { filter }, read, file, told, got.value.rows, null);
      const { value } = got;
      const wholeFile = value.next === null ? value.bytes : (told.size ?? bytes.size ?? listedSize(listed, file));
      if (value.next !== null) isWhole = false;
      const { given } = bytes;
      if (given !== null) {
        inStretches = given.inStretches === false || inStretches === false ? false : (given.inStretches ?? inStretches);
        if (given.inStretches === false && (bytes.size ?? 0) > WHOLE_BYTES_MOST) isWholeAndLarge = true;
      }
      if (bytes.size !== null) sizeKnown += bytes.size;
      else if (value.next === null) sizeKnown += value.bytes;
      else sizeUnknown = true;
      // The whole of a file is reckoned from its part by how many bytes there are to the bytes read.
      const times =
        wholeFile === null || value.next === null ? 1 : Math.max(1, wholeFile / Math.max(1, value.bytesRead));
      if (wholeFile === null) sizeUnknown = true;
      scale += 1;
      const add = (name: keyof typeof sums, value: number): void => void (sums[name] += value * times);
      add("wanted", taken.figures.wanted);
      add("wantedBytes", taken.figures.wantedBytes);
      const covers = coversOf(
        said.covers?.covers ?? null,
        stated === null ? null : { covers: stated.covers, shown: said.covers?.covers ?? null },
      ).covers;
      const came = taken.entries.flatMap(({ came }) => (came === undefined ? [] : [came]));
      if (covers === null || came.length === 0) {
        add("added", taken.figures.wanted);
        continue;
      }
      if (partStands(state.given.registers, read, file.part, null) === null) {
        isCompared = false;
        continue;
      }
      const by: Stated | null =
        stated === null ? null : { date: stated.date, standing: stated.standing, by: ctx.caller, at };
      const place: FileToPlace = {
        from: {
          ...camefrom,
          bytes: value.bytesRead,
          sha256: sha256(`${file.part}\n${camefrom.at}\n${value.bytesRead}`) as Sha256Hex,
        },
        data: { part: file.part, covers },
        confirmed: null,
        dated: datedBy(said.dated, by),
        standing: standingBy(said.standing, by),
        reason: null,
        speaks: "answer",
        listed: at,
      };
      const met = new Set(came.map(({ known }) => known));
      const dropped = taken.entries
        .filter((one) => one.came === undefined && met.has(one.known))
        .map(({ known }) => known);
      let after: (typeof came)[number]["known"] | null = null;
      for (let from = 0; from < came.length; ) {
        let end = Math.min(came.length, from + 2000);
        while (end < came.length && came[end]?.known === came[end - 1]?.known) end += 1;
        const upTo = end === came.length ? null : (came[end - 1]?.known ?? null);
        const part = came.slice(from, end);
        const here = new Set(part.map(({ known }) => known));
        const compared = await setAgainstHeld(state.given.registers, ctx, {
          read,
          file: place,
          after,
          upTo,
          came: part,
          dropped: dropped.filter((known) => here.has(known)),
          covered: [],
        });
        add("added", compared.rows.added);
        add("changed", compared.rows.changed);
        add("behind", compared.rows.behind);
        add("held", compared.rows.held);
        after = upTo;
        from = end;
      }
    } finally {
      await bytes?.end();
    }
  }
  // Files that weren't opened are reckoned to be like those that were.
  const times = scale === 0 ? 0 : files.length / scale;
  const how = isWhole ? ("counted" as const) : ("estimated" as const);
  const figure = (value: number): Figure => ({ figure: Math.round(value * times), how, at });
  const unknown: Figure = { figure: null, why: "not_stated" };
  const compared = (value: number): Figure =>
    !isCompared ? { figure: null, why: "not_asked" } : sizeUnknown && !isWhole ? unknown : figure(value);
  const perRow = sums.wanted === 0 ? 0 : sums.wantedBytes / sums.wanted;
  const kept = compared((sums.added + sums.changed + sums.behind) * perRow);
  const worked: Worked = {
    asks: sizeUnknown && !isWhole ? unknown : { figure: sizeKnown, how: isWhole ? "counted" : "stated", at },
    keeps: kept.figure === null ? kept : { ...kept, how: "estimated" },
    adds: compared(sums.added),
    changes: compared(sums.changed),
    behind: compared(sums.behind),
    holds: compared(sums.held),
    inStretches,
    isWholeAndLarge,
    leftOut: [...leftOut.values()],
  };
  return accept({ planned: [...planned.values()], worked });
}
const listedSize = (listed: ReturnType<typeof registerOf>, file: Pick<FileToRead, "part" | "number">): number | null =>
  file.number !== null ? null : (listed?.parts.find(({ part }) => part === file.part)?.bytes.figure ?? null);

// ---- a plan as it is held ----

const WEEK_MS = 7 * 24 * 60 * 60_000;
export type PlanHeld = {
  readonly plan: string;
  readonly made: Instant;
  readonly register: string;
  readonly stamp: string;
  readonly parts: readonly string[] | null;
  readonly filter: RowFilter;
  readonly from: C.ImportFrom;
  readonly project: string | null;
  readonly files: readonly (FilePlanned & { readonly stated: C.PartSettled | null })[];
  readonly worked: Worked;
  readonly count: Run | null;
};
/** The only way to a plan for a call: its maker's, no more than a week old. */
export function planHeld(state: State, ctx: CallContext, asked: string): PlanHeld | null {
  if (!isMaker(state, ctx, asked)) return null;
  const [row] = state.rows(sql`SELECT * FROM ${PLAN} WHERE plan = ${asked} AND made > ${state.instant(-WEEK_MS)}`);
  if (row === undefined) return null;
  const project = textOrNull(row.project);
  // One for a project its maker sees no more would tell them of it still.
  if (!sees(ctx, project)) return null;
  return {
    plan: asked,
    made: String(row.made) as Instant,
    register: String(row.register),
    stamp: String(row.stamp),
    parts: orNothing(row.parts),
    filter: parsed(row.filter),
    from: parsed(row.source),
    project,
    files: parsed(row.files),
    worked: parsed(row.worked),
    count: lastRunOf(state, "count", asked),
  };
}
/** What each file of a plan says and is taken to cover: as a count that opened it found it, else as the plan did. */
export const filesOf = (plan: PlanHeld) =>
  plan.files.map((file) => {
    const met = plan.count?.files.find(({ part, said }) => part === file.part && said !== null) ?? null;
    const said = met?.said ?? file.said;
    const taken = met === null || met.data === null ? null : met.data.covers;
    const covers: FileCovers | null = taken ?? file.stated?.covers ?? file.said.covers?.covers ?? null;
    return {
      part: file.part,
      said,
      covers,
      opened: file.opened || met !== null,
      servedAt: file.servedAt,
      stated: file.stated,
    };
  });
export async function planAs(state: State, ctx: CallContext, plan: PlanHeld): Promise<C.ImportPlan> {
  const { count, worked, project } = plan;
  const files: C.PlanFile[] = [];
  for (const { stated, servedAt, ...file } of filesOf(plan)) {
    const by: Stated | null =
      stated === null ? null : { date: stated.date, standing: stated.standing, by: ctx.caller, at: plan.made };
    const held = file.covers === null ? [] : await filesHeld(state, ctx, plan.register, file.part);
    const better = betterOf(held, {
      part: file.part,
      covers: file.covers,
      said: { dated: datedBy(file.said.dated, by), standing: standingBy(file.said.standing, by) },
      servedAt,
    });
    files.push({ ...file, better });
  }
  const isDone = count?.state === "done";
  const sum = count === null ? null : summed(count);
  const counted = (value: number): Figure => ({ figure: value, how: "counted", at: count?.ended ?? plan.made });
  const perRow = sum === null || sum.wanted === 0 ? 0 : sum.wantedBytes / sum.wanted;
  const figures =
    isDone && sum !== null
      ? {
          asks: counted(sum.bytes),
          // What the files kept come to is reckoned from their rows' cells.
          keeps: { ...counted(Math.round((sum.added + sum.changed + sum.behind) * perRow)), how: "estimated" as const },
          adds: counted(sum.added),
          changes: counted(sum.changed),
          behind: counted(sum.behind),
          holds: counted(sum.held),
        }
      : {
          asks: worked.asks,
          keeps: worked.keeps,
          adds: worked.adds,
          changes: worked.changes,
          behind: worked.behind,
          holds: worked.holds,
        };
  const read = registerRead(state.given.list, plan.register);
  // An import that stands already is told as it is.
  const [row] = state.rows(sql`SELECT * FROM ${IMPORT} WHERE alike = ${alikeKey(plan)}`);
  const why =
    row !== undefined
      ? watchedNow(state, ctx, standingFrom(row))
      : forbids(state, ctx, {
          read: read.ok ? read.value : null,
          filter: plan.filter,
          project,
          isFromDocument: plan.from.at === "document",
          isWholeAndLarge: worked.isWholeAndLarge,
        });
  return {
    plan: plan.plan as C.PlanId,
    register: plan.register as C.ImportPlan["register"],
    parts: plan.parts,
    filter: plan.filter,
    from: plan.from,
    for: project === null ? "team" : { project },
    files,
    ...figures,
    minutes: figures.asks.figure === null ? null : minutesFor(state, ctx, figures.asks.figure),
    inStretches: worked.inStretches,
    leftOut: worked.leftOut,
    watched: why === null ? { watched: true, every: "weekly", asks: figures.asks } : { watched: false, why },
    counted: countOf(count),
  };
}
function countOf(count: Run | null): C.PlanCount {
  if (count === null) return { count: "not_asked" };
  if (isUnderWay(count)) {
    const { bytes, rows } = summed(count);
    return { count: "going_on", since: count.began, bytesRead: bytes, rowsRead: rows };
  }
  const at = count.ended as Instant;
  return count.cut === null ? { count: "done", at } : { count: "ended", at, cut: count.cut };
}
/** About how long so many bytes take, by the pace of the last readings that ended whole and that the call may see: by
 *  any other, a hidden project's reading would show. `null` where there is none. */
// canon:m3nb22 — A count is a disclosure
function minutesFor(state: State, ctx: CallContext, bytes: number): number | null {
  const paced = state
    .rows(
      sql`SELECT r.project, r.began, r.ended, SUM(f.bytes) AS bytes FROM ${READING} r JOIN ${READING_FILE} f ON f.run = r.run WHERE r.state = 'done' GROUP BY r.run HAVING SUM(f.bytes) > 0 ORDER BY r.ended DESC LIMIT 200`,
    )
    .filter((row) => sees(ctx, textOrNull(row.project)))
    .slice(0, 10);
  const read = paced.reduce((all, row) => all + Number(row.bytes), 0);
  const took = paced.reduce((all, row) => all + Date.parse(String(row.ended)) - Date.parse(String(row.began)), 0);
  return read === 0 ? null : Math.max(1, Math.ceil((bytes * took) / read / 60_000));
}

export async function readPlanRun(
  state: State,
  ctx: CallContext,
  asked: { readonly plan: string },
): Answered<C.ImportPlan, "not_a_session" | "plan_unknown" | "arguments_malformed"> {
  if (!inSession(ctx)) return refuse("not_a_session");
  const plan = planHeld(state, ctx, asked.plan);
  return plan === null ? refuse("plan_unknown") : accept(await planAs(state, ctx, plan));
}
export async function stopCountingRun(
  state: State,
  ctx: CallContext,
  asked: { readonly plan: string },
): Answered<C.ImportPlan, "not_a_session" | "plan_unknown" | "arguments_malformed" | "nothing_under_way"> {
  if (!inSession(ctx)) return refuse("not_a_session");
  const plan = planHeld(state, ctx, asked.plan);
  if (plan === null) return refuse("plan_unknown");
  const { count } = plan;
  if (count === null || !isUnderWay(count)) return refuse("nothing_under_way");
  state.transact(ctx, (tx) => {
    countEndedIn(state, tx, ctx, count);
    return accept(true);
  });
  return accept(await planAs(state, ctx, planHeld(state, ctx, asked.plan) ?? plan));
}
/** Stops a count; the file it was reading is a look too, in part. */
function countEndedIn(state: State, tx: Transaction, ctx: CallContext, count: Run): void {
  const came = hasCome(count, workOf(state, count.run));
  endedIn(state, tx, count, { why: "stopped", by: ctx.caller }, (joined) =>
    lookAtLeaving(state, joined, ctx, count, came),
  );
}
/** Forgets the plans over a week old, a count still under way with them, since its maker can read and stop it no more;
 *  whose act each was stays. */
export function forgetPlans(state: State, ctx: CallContext, most: number): number {
  const old = state.rows(
    sql`SELECT plan FROM ${PLAN} WHERE made <= ${state.instant(-WEEK_MS)} ORDER BY made LIMIT ${most}`,
  );
  let forgotten = 0;
  for (const { plan } of old) {
    const count = lastRunOf(state, "count", String(plan));
    state.transact(ctx, (tx) => {
      if (count !== null) {
        if (isUnderWay(count)) countEndedIn(state, tx, ctx, count);
        runIn(tx, sql`DELETE FROM ${COUNT_FILE} WHERE run = ${count.run}`);
        runIn(tx, sql`DELETE FROM ${COUNT} WHERE run = ${count.run}`);
      }
      runIn(tx, sql`DELETE FROM ${PLAN} WHERE plan = ${String(plan)}`);
      return accept(true);
    });
    forgotten += 1;
  }
  return forgotten;
}
/** When the oldest plan held is to be forgotten, `null` for none. */
export function nextToForget(state: State): Instant | null {
  const [row] = state.rows(sql`SELECT MIN(made) AS made FROM ${PLAN}`);
  return row === undefined || row.made === null
    ? null
    : (new Date(Date.parse(String(row.made)) + WEEK_MS).toISOString() as Instant);
}
