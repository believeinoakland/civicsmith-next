// The acts on imports: one brought in, read again, stopped, watched or not, given a last day, or taken over.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { keepBrowser } from "@civicsmith/intake-fetch";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WatchEnd } from "@civicsmith/slice-operations";
import { type FileCovers, filterFor, type RegisterRead, sourceFileOf } from "@civicsmith/slice-registers";
import type { Behind } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { alertSeen } from "./alerts.ts";
import { alikeKey, filesFor } from "./asking.ts";
import { begunIn, changedIn } from "./bundles.ts";
import { IMPORT_BUNDLE } from "./declare.ts";
import { CAN_BEGIN_ANEW } from "./moves.ts";
import { askedFor, filesOf, hereAlone, mayAsk, type PlanHeld, planHeld, type Stays } from "./plans.ts";
import { lookAtLeaving, reasonHere, toTell } from "./reading.ts";
import {
  beginRun,
  begunAnewIn,
  begunAnewWhole,
  endedIn,
  type FileToRead,
  hasCome,
  isUnderWay,
  lastRunOf,
  type ReasonGiven,
  type Run,
  runOf,
  workOf,
} from "./runs.ts";
import {
  besideOf,
  type Confirmed,
  filesHeld,
  placed,
  placeRefused,
  reasonRefused,
  type Stated,
  sameCovers,
  settledRefused,
} from "./settled.ts";
import { importHeld, importSeen, inSession, mayAct, runIn, type Standing, type State, standingFrom } from "./state.ts";
import { ALERT, IMPORT, IMPORT_COVERS, READING, READING_FILE, WORK } from "./tables.ts";
import { importAs } from "./told.ts";
import { accept, orNothing, parsed, refuse, refuseWith, spelled, written } from "./values.ts";
import { forbidden, forbids, isOver, today, unwatchedIn, watchedNow } from "./watching.ts";

type Answered<T, K extends string> = Promise<Outcome<T, K, OffendingItems>>;

// ---- what a part's files are taken to cover ----

/** What a member confirmed for each part of an import: as it was begun or last read again; or, where that is later, as
 *  a member settled a file that it read. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export function confirmedFor(
  state: State,
  ctx: CallContext,
  held: Pick<Standing, "import" | "register">,
): Map<string, Confirmed> {
  const confirmed = new Map<string, Confirmed>(
    state.rows(sql`SELECT * FROM ${IMPORT_COVERS} WHERE import = ${held.import} ORDER BY part`).map((row) => [
      String(row.part),
      {
        covers: parsed(row.covers),
        shown: orNothing(row.shown),
        by: String(row.by_actor) as Actor,
        at: String(row.at) as Instant,
      },
    ]),
  );
  for (const file of filesRead(state, held.import)) {
    const place = toTell(file);
    if (place === null) continue;
    const now = sourceFileOf(state.given.registers, ctx, held.register, place);
    const before = confirmed.get(file.part);
    if (now.confirmed === null || (before !== undefined && now.confirmed.at <= before.at)) continue;
    confirmed.set(file.part, { covers: now.data.covers, shown: file.said?.covers?.covers ?? null, ...now.confirmed });
  }
  return confirmed;
}
const FILES_LOOKED = 100;
/** The files an import read last, each as its reading has it, the latest first. */
function filesRead(state: State, id: string) {
  const rows = state.rows(
    sql`SELECT DISTINCT r.run, r.began FROM ${READING} r JOIN ${READING_FILE} f ON f.run = r.run WHERE r.owner = ${id} AND f.got IS NOT NULL ORDER BY r.began DESC, r.run DESC LIMIT ${FILES_LOOKED}`,
  );
  return rows
    .flatMap(({ run }) => runOf(state, "reading", String(run))?.files ?? [])
    .filter(({ got, gone }) => (got ?? gone) !== null);
}
/** Which period a member had been shown last that the file of a part says of itself. */
function lastShown(state: State, id: string, part: string): FileCovers | null {
  const [row] = state.rows(
    sql`SELECT f.said FROM ${READING} r JOIN ${READING_FILE} f ON f.run = r.run WHERE r.owner = ${id} AND f.part = ${part} AND f.said IS NOT NULL ORDER BY r.began DESC, r.run DESC LIMIT 1`,
  );
  return row === undefined ? null : (parsed<C.PlanFile["said"]>(row.said).covers?.covers ?? null);
}

// ---- a reading begun ----

/** Begins a reading of an import in the caller's transaction, `counted` the turn it is, `null` for a member's own. Where
 *  no part of the register is left that it asks for, or the register no longer keeps a column that the filter asks, it is
 *  cut as it begins, and so says why. */
export function readingIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  held: Standing,
  begun: {
    readonly read: RegisterRead;
    readonly from: C.ImportFrom;
    readonly by: Actor;
    readonly because: Run["because"];
    readonly counted?: Instant;
    readonly confirmed: ReadonlyMap<string, Confirmed>;
    readonly stated: ReadonlyMap<string, Stated>;
    readonly reasons: ReadonlyMap<string, ReasonGiven>;
  },
): string {
  const { read, from } = begun;
  const files = filesFor(read, held.parts, held.filter, from).map(
    (file): FileToRead => ({
      ...file,
      confirmed: begun.confirmed.get(file.part) ?? null,
      stated: begun.stated.get(file.part) ?? null,
      reason: begun.reasons.get(file.part) ?? null,
    }),
  );
  const isLost = files.length === 0 || !filterFor(state.given.registers, read, held.filter).ok;
  const run = `RREAD-${state.drawn(32)}`;
  // Two readings of an import are told in the order they began, so no two begin at one instant.
  const last = lastRunOf(state, "reading", held.import)?.began ?? null;
  const now = state.instant();
  const began = last !== null && now <= last ? instantAt(Date.parse(last) + 1, "millisecond") : now;
  beginRun(tx, {
    kind: "reading",
    run,
    owner: held.import,
    read,
    filter: held.filter,
    from,
    project: held.project,
    by: begun.by,
    because: begun.because,
    began,
    counted: begun.counted ?? null,
    files,
  });
  const lost = isLost ? runOf(state, "reading", run) : null;
  if (lost !== null) endedIn(state, tx, lost, { why: "register_changed" });
  return run;
}
/** A member's reason, with the files of each part that they see now: which file it is given for is known once the file
 *  is opened and says what it is. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
async function reasonsFor(
  state: State,
  ctx: CallContext,
  register: string,
  parts: readonly string[],
  reason: string | null,
): Promise<ReadonlyMap<string, ReasonGiven>> {
  const reasons = new Map<string, ReasonGiven>();
  if (reason === null) return reasons;
  for (const part of new Set(parts)) {
    const beside = (await filesHeld(state, ctx, register, part)).map(besideOf);
    if (beside.length > 0) reasons.set(part, { reason: reason.trim(), by: ctx.caller, at: state.instant(), beside });
  }
  return reasons;
}
const statedBy = (state: State, ctx: CallContext, settled: readonly C.PartSettled[]): ReadonlyMap<string, Stated> =>
  new Map(
    settled.map(({ part, date, standing }) => [part, { date, standing, by: ctx.caller, at: state.instant() }] as const),
  );
const confirmIn = (tx: Transaction, id: string, part: string, { covers, shown, by, at }: Confirmed): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${IMPORT_COVERS} (import, part, covers, shown, by_actor, at) VALUES (${id}, ${part}, ${JSON.stringify(covers)}, ${written(shown)}, ${by}, ${at}) ON CONFLICT (import, part) DO UPDATE SET covers = excluded.covers, shown = excluded.shown, by_actor = excluded.by_actor, at = excluded.at`,
  );

// ---- brought in ----

type ImportArgs = {
  readonly plan: string;
  readonly confirmed: readonly { readonly part: string; readonly covers: FileCovers }[];
  readonly reason: string | null;
};
/** Why a plan can't be begun as it was confirmed; or what is begun. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
function toBegin<K extends string>(state: State, ctx: CallContext, asked: ImportArgs, stays: Stays<K>) {
  if (!inSession(ctx)) return refuse("not_a_session");
  const plan = planHeld(state, ctx, asked.plan);
  if (plan === null) return refuse("plan_unknown");
  const may = mayAct(state, ctx, plan.project);
  if (!may.ok) return may;
  if (plan.count !== null && isUnderWay(plan.count)) return refuse("plan_counting");
  const stated = plan.files.flatMap((file) => (file.stated === null ? [] : [file.stated]));
  const wanted = askedFor(state, ctx, { ...plan, stated }, stays);
  if (!wanted.ok) return wanted;
  const { read } = wanted.value;
  if (read.stamp !== plan.stamp) return refuse("plan_stale");
  const files = filesOf(plan);
  const confirmed = new Map<string, Confirmed>();
  for (const { part, covers } of asked.confirmed) {
    if (!files.some((file) => file.part === part)) return refuseWith("part_unknown", [{ name: "part", value: part }]);
    if (confirmed.has(part)) return refuse("arguments_malformed");
    const refused = settledRefused(state, ctx, { part, covers, date: null, standing: null });
    if (refused !== null) return refused;
    const said = files.find((file) => file.part === part)?.said.covers?.covers ?? null;
    confirmed.set(part, { covers, shown: said, by: ctx.caller, at: state.instant() });
  }
  for (const { part, covers } of files) {
    const by = confirmed.get(part);
    if (by === undefined) return refuseWith("period_unconfirmed", [{ name: "part", value: part }]);
    // Nothing held was set against a file of no known period, nor what is held of another.
    if (covers === null || !sameCovers(covers, by.covers)) return refuse("plan_stale");
  }
  const reason = asked.reason === null ? null : reasonRefused(asked.reason);
  return reason ?? accept({ plan, read, confirmed, stated });
}

type Imported = { readonly import: C.RegisterImport; readonly stood: boolean };
type BeginRefused =
  | "arguments_malformed"
  | "not_a_session"
  | "capability_missing"
  | "plan_unknown"
  | "plan_counting"
  | "plan_stale"
  | "period_unconfirmed"
  | C.ImportRefused;
export const importRun = (state: State, ctx: CallContext, asked: ImportArgs): Answered<Imported, BeginRefused> =>
  importedBy(state, ctx, asked, mayAsk);
export const importHeldRun = (
  state: State,
  ctx: CallContext,
  asked: ImportArgs,
): Answered<Imported, BeginRefused | C.SiteNeeded> => importedBy(state, ctx, asked, hereAlone);
async function importedBy<K extends string>(
  state: State,
  ctx: CallContext,
  asked: ImportArgs,
  stays: Stays<K>,
): Answered<Imported, BeginRefused | K> {
  const first = toBegin(state, ctx, asked, stays);
  if (!first.ok) return first;
  const { register, files } = first.value.plan;
  const reasons = await reasonsFor(
    state,
    ctx,
    register,
    files.map(({ part }) => part),
    asked.reason,
  );
  // What goes on without the member presents as them all the same, so their browser is kept while they are here.
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  keepBrowser(state.given.fetching, ctx);
  const begun = state.transact(ctx, (tx) => {
    const judged = toBegin(state, ctx, asked, stays);
    if (!judged.ok) return judged;
    const { plan, read, confirmed, stated } = judged.value;
    const alike = alikeKey(plan);
    const [row] = state.rows(sql`SELECT * FROM ${IMPORT} WHERE alike = ${alike}`);
    const stood = row !== undefined;
    const held = row === undefined ? madeIn(state, tx, ctx, plan, read, alike) : standingFrom(row);
    const last = stood ? lastRunOf(state, "reading", held.import) : null;
    for (const [part, one] of confirmed) confirmIn(tx, held.import, part, one);
    const says = { confirmed, stated: statedBy(state, ctx, stated), reasons };
    if (last !== null && isUnderWay(last)) saidMeanwhile(state, tx, ctx, last, plan.from, says);
    else {
      readingIn(state, tx, ctx, held, {
        read,
        from: plan.from,
        by: ctx.caller,
        because: "member_asked",
        ...says,
      });
    }
    return accept({ id: held.import, stood });
  });
  if (!begun.ok) return begun;
  await arm(state.given.scheduler);
  return accept({ import: importAs(state, ctx, heldNow(state, begun.value.id)), stood: begun.value.stood });
}
type Says = {
  readonly confirmed: ReadonlyMap<string, Confirmed>;
  readonly stated: ReadonlyMap<string, Stated>;
  readonly reasons: ReadonlyMap<string, ReasonGiven>;
};
/** Has a reading under way go by what a member confirms, says and gives a reason for meanwhile, for each file none of
 *  whose rows is being kept: one in hand begins anew by it. The same said again changes nothing. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
function saidMeanwhile(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  run: Run,
  from: C.ImportFrom,
  says: Says,
): void {
  if (spelled(run.from) !== spelled(from)) return;
  for (const file of run.files.slice(run.file)) {
    const inHand = file.n === run.file;
    if (inHand && !CAN_BEGIN_ANEW.includes(run.state)) continue;
    const confirmed = says.confirmed.get(file.part) ?? null;
    const stated = says.stated.get(file.part) ?? null;
    const given = says.reasons.get(file.part) ?? null;
    // Of a file that was opened it is known whether it is the lesser beside another, for which alone a reason is one.
    const reason =
      given === null || file.data === null || file.dated === null || file.standing === null
        ? given
        : reasonHere(
            { part: file.part, reason: given },
            {
              covers: file.data.covers,
              dated: file.dated,
              standing: file.standing,
              servedAt: run.from.at === "source" ? (file.got?.at ?? null) : null,
            },
          );
    const isNew = {
      confirmed:
        confirmed !== null && (file.confirmed === null || !sameCovers(confirmed.covers, file.confirmed.covers)),
      stated:
        stated !== null &&
        (stated.date !== null || stated.standing !== null) &&
        spelled([stated.date, stated.standing] as never) !==
          spelled([file.stated?.date ?? null, file.stated?.standing ?? null] as never),
      reason: reason !== null && reason.reason !== file.reason?.reason,
    };
    if (!isNew.confirmed && !isNew.stated && !isNew.reason) continue;
    const now = {
      confirmed: isNew.confirmed ? confirmed : file.confirmed,
      stated: isNew.stated ? stated : file.stated,
      reason: given !== null && (isNew.confirmed || isNew.stated) ? given : isNew.reason ? reason : file.reason,
    };
    runIn(
      tx,
      sql`UPDATE ${READING_FILE} SET confirmed = ${written(now.confirmed)}, stated = ${written(now.stated)}, reason = ${written(now.reason)} WHERE run = ${run.run} AND n = ${file.n}`,
    );
    if (!inHand) continue;
    // A turn that has it in hand goes by what was said before, so nothing of that turn is written any more.
    runIn(tx, sql`UPDATE ${WORK} SET claim = NULL, claimed_until = NULL WHERE run = ${run.run}`);
    if (!isNew.confirmed && !isNew.stated) continue;
    const came = hasCome(run, workOf(state, run.run));
    begunAnewIn(state, tx, run, (joined) => lookAtLeaving(state, joined, ctx, run, came));
  }
}
/** An import that didn't stand yet: watched from the start where it can be, as its project's stated interest. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
function madeIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  plan: PlanHeld,
  read: RegisterRead,
  alike: string,
): Standing {
  const why = forbids(state, ctx, {
    read,
    filter: plan.filter,
    project: plan.project,
    isFromDocument: plan.from.at === "document",
    isWholeAndLarge: plan.worked.isWholeAndLarge,
  });
  const at = state.instant();
  const id = begunIn(state, tx, ctx, IMPORT_BUNDLE, {
    to: why === null ? "watched" : "kept",
    project: plan.project,
    says: { behind: ctx.caller, until: null },
  });
  runIn(
    tx,
    sql`INSERT INTO ${IMPORT} (import, register, parts, filter, project, alike, behind, since, watched, why_not, made) VALUES (${id}, ${plan.register}, ${written(plan.parts)}, ${JSON.stringify(plan.filter)}, ${plan.project}, ${alike}, ${ctx.caller}, ${at}, ${why === null ? 1 : 0}, ${why}, ${at})`,
  );
  return heldNow(state, id);
}
function heldNow(state: State, id: string): Standing {
  const held = importHeld(state, id);
  if (held === null) throw new TypeError("register imports: an import just written isn't held");
  return held;
}

// ---- read again, and stopped ----

type AgainArgs = {
  readonly import: string;
  readonly from: C.ImportFrom;
  readonly stated: readonly C.PartSettled[];
  readonly reason: string | null;
};
type AgainRefused = Exclude<C.ImportRefused, "register_unknown" | "project_unknown" | "filter_malformed">;
/** Why an import can't be read again as asked; or by what description it is. */
function toReadAgain<K extends string>(state: State, ctx: CallContext, asked: AgainArgs, stays: Stays<K>) {
  if (!inSession(ctx)) return refuse("not_a_session");
  const held = importSeen(state, ctx, asked.import);
  if (held === null) return refuse("import_unknown");
  const may = mayAct(state, ctx, held.project);
  if (!may.ok) return may.code === "project_unknown" ? refuse("import_unknown") : refuse(may.code);
  const last = lastRunOf(state, "reading", held.import);
  if (last !== null && isUnderWay(last)) return refuse("reading_under_way");
  const wanted = askedFor(
    state,
    ctx,
    {
      register: held.register,
      parts: held.parts,
      filter: held.filter,
      from: asked.from,
      project: held.project,
      stated: asked.stated,
    },
    stays,
  );
  if (!wanted.ok) {
    // What was a register once is one no longer; and a filter that was taken once can only ask what is kept no more.
    if (wanted.code === "register_unknown") return refuse("no_longer_listed");
    if (wanted.code === "filter_malformed") return { ...wanted, code: "filter_unanswerable" as const };
    return wanted as { readonly ok: false; readonly code: AgainRefused | K };
  }
  const reason = asked.reason === null ? null : reasonRefused(asked.reason);
  return reason ?? accept({ held, read: wanted.value.read });
}
type NotReadAgain =
  | "arguments_malformed"
  | "not_a_session"
  | "capability_missing"
  | "import_unknown"
  | "reading_under_way"
  | AgainRefused;
export const againRun = (state: State, ctx: CallContext, args: AgainArgs): Answered<C.RegisterImport, NotReadAgain> =>
  readAgainBy(state, ctx, args, mayAsk);
export const againHeldRun = (
  state: State,
  ctx: CallContext,
  { document, ...args }: Omit<AgainArgs, "from"> & { readonly document: string },
): Answered<C.RegisterImport, NotReadAgain | C.SiteNeeded> =>
  readAgainBy(state, ctx, { ...args, from: { at: "document", document } }, hereAlone);
async function readAgainBy<K extends string>(
  state: State,
  ctx: CallContext,
  { stated: given, ...rest }: AgainArgs,
  stays: Stays<K>,
): Answered<C.RegisterImport, NotReadAgain | K> {
  const asked = { ...rest, stated: placed(given) };
  const first = toReadAgain(state, ctx, asked, stays);
  if (!first.ok) return first;
  const misplaced = await placeRefused(state, ctx, asked.stated);
  if (misplaced !== null) return misplaced;
  const { register } = first.value.held;
  const parts = first.value.read.files.map(({ part }) => part);
  const reasons = await reasonsFor(state, ctx, register, parts, asked.reason);
  keepBrowser(state.given.fetching, ctx);
  const begun = state.transact(ctx, (tx) => {
    const judged = toReadAgain(state, ctx, asked, stays);
    if (!judged.ok) return judged;
    const { held, read } = judged.value;
    const at = state.instant();
    for (const { part, covers } of asked.stated) {
      confirmIn(tx, held.import, part, { covers, shown: lastShown(state, held.import, part), by: ctx.caller, at });
    }
    readingIn(state, tx, ctx, held, {
      read,
      from: asked.from,
      by: ctx.caller,
      because: "member_asked",
      confirmed: confirmedFor(state, ctx, held),
      stated: statedBy(state, ctx, asked.stated),
      reasons,
    });
    return accept(held.import);
  });
  if (!begun.ok) return begun;
  await arm(state.given.scheduler);
  return accept(importAs(state, ctx, heldNow(state, begun.value)));
}

export async function stopRun(
  state: State,
  ctx: CallContext,
  asked: { readonly import: string },
): Answered<C.RegisterImport, "arguments_malformed" | "not_a_session" | "import_unknown" | "nothing_under_way"> {
  if (!inSession(ctx)) return refuse("not_a_session");
  const held = importSeen(state, ctx, asked.import);
  if (held === null) return refuse("import_unknown");
  const run = lastRunOf(state, "reading", held.import);
  if (run === null || !isUnderWay(run)) return refuse("nothing_under_way");
  state.transact(ctx, (tx) => {
    stoppedIn(state, tx, ctx, run);
    return accept(true);
  });
  return accept(importAs(state, ctx, held));
}
const stoppedIn = (state: State, tx: Transaction, ctx: CallContext, run: Run): void => {
  const came = hasCome(run, workOf(state, run.run));
  endedIn(state, tx, run, { why: "stopped", by: ctx.caller }, (joined) => lookAtLeaving(state, joined, ctx, run, came));
};

// ---- watched or not ----

export async function setWatchedRun(
  state: State,
  ctx: CallContext,
  asked: { readonly import: string; readonly watched: boolean },
): Answered<
  C.RegisterImport,
  "arguments_malformed" | "not_a_session" | "capability_missing" | "import_unknown" | "not_joined" | "unwatchable"
> {
  if (!inSession(ctx)) return refuse("not_a_session");
  const seen = importSeen(state, ctx, asked.import);
  if (seen === null) return refuse("import_unknown");
  if (asked.watched) {
    const may = mayAct(state, ctx, seen.project);
    if (!may.ok) return may.code === "project_unknown" ? refuse("import_unknown") : refuse(may.code);
    keepBrowser(state.given.fetching, ctx);
  }
  const done = state.transact(ctx, (tx) => {
    const held = heldNow(state, seen.import);
    if (!asked.watched) {
      // One that isn't watched stays so, for the reason it has.
      if (!held.watched) return accept(true);
      unwatchedIn(state, tx, ctx, held, "member_chose");
      // What a watch began goes with it: nobody is left whose interest it serves.
      const run = lastRunOf(state, "reading", held.import);
      if (run !== null && isUnderWay(run) && run.because === "watched") stoppedIn(state, tx, ctx, run);
      return accept(true);
    }
    if (watchedNow(state, ctx, held) === null) return accept(true);
    const why = forbidden(state, ctx, held);
    if (why !== null) return refuseWith("unwatchable", [{ name: "reason", code: why }]);
    const until = isOver(state, held) ? null : held.until;
    runIn(
      tx,
      sql`UPDATE ${IMPORT} SET watched = 1, why_not = NULL, behind = ${ctx.caller}, since = ${state.instant()}, until = ${written(until)} WHERE import = ${held.import}`,
    );
    const says = { behind: ctx.caller, until };
    changedIn(state, tx, ctx, held.import, { says, to: "watched", reason: "set_going" });
    return accept(true);
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept(importAs(state, ctx, heldNow(state, seen.import)));
}

// ---- a last day, and who stands behind it ----

type StandingHeld = {
  readonly id: C.StandingId;
  readonly project: string | null;
  readonly behind: Actor;
  readonly until: WatchEnd | null;
  /** Whether it stands now: an import is watched, an alert neither stopped nor ended. */
  readonly stands: boolean;
  readonly of: "import" | "alert";
};
/** What stands under an id, an import or an alert, for a call that may see it; `null` for nothing. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function standingSeen(state: State, ctx: CallContext, id: string): StandingHeld | null {
  const held = importSeen(state, ctx, id);
  if (held !== null) {
    const { project, behind, until } = held;
    return { id: held.import, project, behind, until, stands: watchedNow(state, ctx, held) === null, of: "import" };
  }
  const alert = alertSeen(state, ctx, id);
  if (alert === null) return null;
  const { project, behind, until } = alert;
  return { id: alert.alert, project, behind, until, stands: alert.state === "standing", of: "alert" };
}
type StandingAsked = "not_a_session" | "capability_missing" | "standing_unknown" | "not_joined" | "act_standing";
/** The thing standing that a member may act on, or why not. */
function toActOn(state: State, ctx: CallContext, id: string): Outcome<StandingHeld, StandingAsked> {
  if (!inSession(ctx)) return refuse("not_a_session");
  const held = standingSeen(state, ctx, id);
  if (held === null) return refuse("standing_unknown");
  const may = mayAct(state, ctx, held.project);
  if (may.ok) return accept(held);
  return may.code === "project_unknown" ? refuse("standing_unknown") : refuse(may.code);
}
/** Why a day is no last day, `null` where it is one: a day of the calendar, today or later. */
export const dayRefused = (state: State, day: string): boolean => !isCalendarDate(day) || day < today(state);

// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export async function setEndRun(
  state: State,
  ctx: CallContext,
  asked: { readonly standing: string; readonly until: string | null },
): Answered<
  { readonly standing: C.StandingId; readonly until: WatchEnd | null },
  "arguments_malformed" | StandingAsked | "day_refused"
> {
  return state.transact(ctx, (tx) => {
    const held = toActOn(state, ctx, asked.standing);
    if (!held.ok) return held;
    const { id, behind, stands } = held.value;
    if (!stands) return refuse("act_standing");
    if (asked.until !== null && dayRefused(state, asked.until)) return refuse("day_refused");
    const until = asked.until === null ? null : { day: asked.until, by: ctx.caller, at: state.instant() };
    if (held.value.of === "import") {
      runIn(tx, sql`UPDATE ${IMPORT} SET until = ${written(until)} WHERE import = ${id}`);
    } else runIn(tx, sql`UPDATE ${ALERT} SET until = ${written(until)} WHERE alert = ${id}`);
    changedIn(state, tx, ctx, id, { says: { behind, until }, reason: "last_day" });
    return accept({ standing: id, until });
  });
}

/** Puts the caller behind whichever paused since its member left or their browser was never read: what stands, the
 *  reading under way, or both. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export async function takeOverRun(
  state: State,
  ctx: CallContext,
  asked: { readonly standing: string },
): Answered<{ readonly standing: C.StandingId; readonly behind: Behind }, "arguments_malformed" | StandingAsked> {
  const paused = () => {
    const held = toActOn(state, ctx, asked.standing);
    if (!held.ok) return held;
    const { id, behind, stands, of } = held.value;
    const last = of === "import" ? lastRunOf(state, "reading", id) : null;
    const run = last !== null && isUnderWay(last) ? last : null;
    const isUnread = run !== null && workOf(state, run.run)?.waits === "browser";
    const isGone = (member: Actor): boolean => state.given.activeMember(member) !== true;
    const theReading = run !== null && (isGone(run.by) || isUnread) ? run : null;
    const itself = stands && (isGone(behind) || (isUnread && run?.by === behind));
    if (!itself && theReading === null) return refuse("act_standing");
    return accept({ ...held.value, itself, theReading });
  };
  const first = paused();
  if (!first.ok) return first;
  keepBrowser(state.given.fetching, ctx);
  const since = state.instant();
  const done = state.transact(ctx, (tx) => {
    const held = paused();
    if (!held.ok) return held;
    const { id, of, until, itself, theReading } = held.value;
    if (itself) {
      if (of === "import") {
        runIn(tx, sql`UPDATE ${IMPORT} SET behind = ${ctx.caller}, since = ${since} WHERE import = ${id}`);
      } else runIn(tx, sql`UPDATE ${ALERT} SET behind = ${ctx.caller}, since = ${since} WHERE alert = ${id}`);
      changedIn(state, tx, ctx, id, { says: { behind: ctx.caller, until }, reason: "taken_over" });
    }
    if (theReading !== null) {
      runIn(tx, sql`UPDATE ${READING} SET by_actor = ${ctx.caller}, since = ${since} WHERE run = ${theReading.run}`);
      runIn(
        tx,
        sql`UPDATE ${WORK} SET due = ${since}, waits = NULL, claim = NULL, claimed_until = NULL WHERE run = ${theReading.run}`,
      );
      // What came was asked for as the member before, and is kept as nobody else's: it is asked for again as this one.
      const isKeeping = theReading.state !== "verdict" && theReading.state !== "taking";
      if (theReading.by !== ctx.caller && theReading.from.at === "source" && isKeeping) {
        const came = hasCome(theReading, workOf(state, theReading.run));
        begunAnewWhole(state, tx, theReading, (joined) => lookAtLeaving(state, joined, ctx, theReading, came));
      }
    }
    return accept(id);
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept({ standing: done.value, behind: { member: ctx.caller, since, active: true } });
}
