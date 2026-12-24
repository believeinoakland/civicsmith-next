// Watches: asking that a document's address be watched, changing how, until when and how often, and reading them.

import { type DocumentUnknown, documentFacts, type InformationId } from "@civicsmith/intake-capture";
import { type ArchiveSaveChoice, keepBrowser } from "@civicsmith/intake-fetch";
import { type PageAs } from "@civicsmith/intake-gathering";
import { type HeldDocument, heldDocuments } from "@civicsmith/intake-review";
import type { NotAnOwner, NotJoined } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { VersionKey } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  ActMovedOn,
  ActUnknown,
  AddressClosed,
  AddressUnwatchable,
  DayRefused,
  DocumentLimited,
  Frequency,
  FrequencyReason,
  FrequencySet,
  NamedRequestId,
  NoProject,
  NoPublicAddress,
  OperationsPage,
  PositionMalformed,
  ProjectUnknown,
  ReasonMalformed,
  TakenUp,
  VersionUnknown,
  Watch,
  WatchBasis,
  WatchId,
} from "../contract.ts";
import { type Began, fieldsOf, hasJoined, isOwner, make, mayJoinIn, revise, setGoing } from "./acting.ts";
import { isClosed, isPublic, keyOf } from "./address.ts";
import { note } from "./history.ts";
import { judgeAgainst } from "./judging.ts";
import { type Listing, listActs } from "./listing.ts";
import type { WatchFields } from "./looking.ts";
import { lastLook, reachOf } from "./looks.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { isProposed } from "./resting.ts";
import { behindOf, endOf, hasEnded, isDayToCome, plan, runningOf, scheduleOf, stands } from "./schedule.ts";
import { actRow, isLimitedFrom, seenAct, seesDocument } from "./sight.ts";
import { type OperationsState, runIn } from "./state.ts";
import { ACT, ADDRESS, LOOK } from "./tables.ts";
import { jsonOrNull, REASON_MAX, said, textOrNull, written } from "./values.ts";

/** A watch as the call is told it, which sees it: the document it is judged against included. */
// canon:8z4wzz — See every watched address, including unscheduled ones
export function watchOf(state: OperationsState, ctx: CallContext, act: Row): Watch {
  const { address, page, archiveSave } = fieldsOf<WatchFields>(act);
  const name = String(act.act);
  return {
    watch: name as WatchId,
    version: String(act.version) as VersionKey,
    address,
    against: textOrNull(act.against) as InformationId | null,
    project: textOrNull<Id<string>>(act.project),
    basis: String(act.basis) as WatchBasis,
    from: jsonOrNull<TakenUp>(act.began),
    behind: behindOf(state, act),
    page,
    archiveSave,
    schedule: scheduleOf(act),
    running: runningOf(state, act),
    until:
      act.ended_day === null
        ? null
        : {
            day: String(act.ended_day),
            by: String(act.ended_by) as Watch["behind"]["member"],
            at: String(act.ended_at) as Instant,
          },
    last: lastLook(state, ctx, name),
    ...reachOf(state, name),
  };
}

const watchNow = (state: OperationsState, ctx: CallContext, watch: string): Watch =>
  watchOf(state, ctx, actRow(state, watch) as Row);

/** The watch a project has of an address, or the team where it is `null`. */
// canon:j323sj — Frequency is scheduled per address, once in each project that watches it and once for the team, never per captured version
export const watchAt = (state: OperationsState, project: string | null, key: string): Row | null =>
  state.row(
    sql`SELECT a.* FROM ${ACT} a JOIN ${ADDRESS} d ON d.act = a.act WHERE a.kind = 'watch' AND a.project IS ${project} AND d.address_key = ${key} ORDER BY a.seq LIMIT 1`,
  );

/** Whether a watch looks, or would once nothing pauses it: it was neither stopped nor has its last day passed. */
export const isLive = (state: OperationsState, watch: Row): boolean => stands(watch) && !hasEnded(state, watch);

// ---- asking for one ----

export type WatchAsked = {
  readonly document: string;
  readonly project: string | null;
  readonly page: PageAs;
  readonly archiveSave: ArchiveSaveChoice;
  readonly until: string | null;
};

export type Watchable = { readonly address: string; readonly key: string; readonly held: HeldDocument };

/** What a document's watch would look at, or why it can have none. */
export function watchable(
  state: OperationsState,
  ctx: CallContext,
  document: string,
  project: string | null,
): Outcome<Watchable, DocumentUnknown | NoPublicAddress | AddressClosed | DocumentLimited> {
  const [held = null] = heldDocuments(state.given.capturing, ctx, [document as Id<string>]);
  if (held === null) return refuse("document_unknown");
  const { address } = held;
  if (address === null || held.addressCut || !isPublic(address)) return refuse("no_public_address");
  if (isClosed(state, address)) return refuse("address_closed");
  if (isLimitedFrom(state, document, project)) return refuse("document_limited");
  return accept({ address, key: keyOf(address), held });
}

type AskedCode =
  DocumentUnknown | NoPublicAddress | AddressClosed | DocumentLimited | ProjectUnknown | NotJoined | DayRefused;

/** Judges what is asked of a new watch. `joining` is whether the caller must take part in the project. */
export function judgeAsked(
  state: OperationsState,
  ctx: CallContext,
  { document, project, until }: Pick<WatchAsked, "document" | "project" | "until">,
  joining: boolean,
): Outcome<Watchable, AskedCode> {
  const watched = watchable(state, ctx, document, project);
  if (!watched.ok) return watched;
  const joined = mayJoinIn(state, ctx, project);
  if (joined !== null && (joining || joined === "project_unknown")) return refuse(joined);
  if (until !== null && !isDayToCome(state, until)) return refuse("day_refused");
  return watched;
}

function writeEnd(state: OperationsState, tx: Transaction, ctx: CallContext, watch: string, day: string | null): void {
  runIn(
    tx,
    sql`UPDATE ${ACT} SET ended_day = ${day}, ended_by = ${day === null ? null : ctx.caller}, ended_at = ${day === null ? null : state.instant()}, ended_ms = ${day === null ? null : endOf(state, day)} WHERE act = ${watch}`,
  );
}

/** Stands a watch up of an address judged fit: a new one, or the project's own set going again as now asked. */
// canon:raxyqd — A changed watched address is captured anew, and a watch never advances the baseline
export function standUp(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  { address, key, held }: Watchable,
  asked: WatchAsked & { readonly basis: WatchBasis },
  began: Began | null,
): string {
  const { project, page, archiveSave, until, basis } = asked;
  const fields: WatchFields = { address, page, archiveSave };
  const stood = watchAt(state, project, key);
  let watch: string;
  if (stood === null) {
    watch = make(
      state,
      tx,
      ctx,
      { kind: "watch", enters: "standing", project, fields, basis, addresses: [address] },
      began,
    );
  } else {
    watch = String(stood.act);
    revise(state, tx, ctx, stood, { fields, basis, from: began?.from ?? null });
    const version = setGoing(state, tx, ctx, watch, "standing");
    note(state, tx, watch, ctx.caller, {
      did: "set_going",
      version: version as VersionKey,
      from: began?.from ?? null,
    });
  }
  if (until !== null || (stood !== null && stood.ended_day !== null)) {
    writeEnd(state, tx, ctx, watch, until);
    note(state, tx, watch, ctx.caller, { did: "end_set", day: until });
  }
  // A source cited and never captured has nothing to compare with, so the first look gives the first version.
  judgeAgainst(state, tx, ctx, watch, held.capture === null ? null : held.document, key);
  return watch;
}

/** Asks for a watch as judged, answering it, and whether it stood already. */
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
export function askWatch(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  asked: WatchAsked,
  watched: Watchable,
  began: Began | null,
): { readonly watch: string; readonly stood: boolean } {
  const { project } = asked;
  const stood = watchAt(state, project, watched.key);
  if (stood !== null && isLive(state, stood)) {
    const watch = String(stood.act);
    // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
    if (stood.basis === "investigation") {
      const { behind, behind_at } = stood;
      const version = revise(state, tx, ctx, stood, { basis: "asked" });
      runIn(
        tx,
        sql`UPDATE ${ACT} SET behind = ${behind ?? null}, behind_at = ${behind_at ?? null} WHERE act = ${watch}`,
      );
      note(state, tx, watch, ctx.caller, { did: "changed", version: version as VersionKey, from: began?.from ?? null });
    }
    return { watch, stood: true };
  }
  const isTheirs = isOwner(state, ctx, project) && isProposed(state, String(project), asked.document);
  const basis: WatchBasis = isTheirs ? "proposed" : "asked";
  return { watch: standUp(state, tx, ctx, watched, { ...asked, basis }, began), stood: false };
}

// canon:n3n7eb — Ask for a document to be monitored
export async function watchDocument(
  state: OperationsState,
  ctx: CallContext,
  asked: WatchAsked,
): Promise<Outcome<{ readonly watch: Watch; readonly stood: boolean }, AskedCode>> {
  const watched = judgeAsked(state, ctx, asked, true);
  if (!watched.ok) return watched;
  keepBrowser(state.given.fetching, ctx);
  const done = state.write(ctx.caller, (tx) => askWatch(state, tx, ctx, asked, watched.value, null));
  await state.arm();
  return accept({ watch: watchNow(state, ctx, done.watch), stood: done.stood });
}

// ---- changing one ----

type Fit<C extends string> = Outcome<Row, ActUnknown | C>;

/** A watch that the caller sees and takes part in. */
function theirs(state: OperationsState, ctx: CallContext, watch: string): Fit<NotJoined> {
  const row = seenAct(state, ctx, watch, "watch");
  if (row === null) return refuse("act_unknown");
  const joined = hasJoined(state, ctx, row);
  return joined === null ? accept(row) : refuse(joined);
}

export async function changeWatch(
  state: OperationsState,
  ctx: CallContext,
  {
    watch,
    version,
    page,
    archiveSave,
  }: {
    readonly watch: string;
    readonly version: string;
    readonly page: PageAs;
    readonly archiveSave: ArchiveSaveChoice;
  },
): Promise<Outcome<Watch, ActUnknown | NotJoined | ActMovedOn>> {
  const row = theirs(state, ctx, watch);
  if (!row.ok) return row;
  if (row.value.version !== version) return refuse("act_moved_on");
  keepBrowser(state.given.fetching, ctx);
  state.write(ctx.caller, (tx) => {
    const fields = { ...fieldsOf<WatchFields>(row.value), page, archiveSave };
    const written = revise(state, tx, ctx, row.value, { fields });
    note(state, tx, watch, ctx.caller, { did: "changed", version: written as VersionKey, from: null });
    plan(state, tx, watch);
  });
  await state.arm();
  return accept(watchNow(state, ctx, watch));
}

// canon:068rfb — A watched address may be given an end date, after which it is never due
export async function setWatchEnd(
  state: OperationsState,
  ctx: CallContext,
  { watch, until }: { readonly watch: string; readonly until: string | null },
): Promise<Outcome<Watch, ActUnknown | NotJoined | DayRefused>> {
  const row = theirs(state, ctx, watch);
  if (!row.ok) return row;
  if (until !== null && !isDayToCome(state, until)) return refuse("day_refused");
  state.write(ctx.caller, (tx) => {
    writeEnd(state, tx, ctx, watch, until);
    note(state, tx, watch, ctx.caller, { did: "end_set", day: until });
    plan(state, tx, watch);
  });
  await state.arm();
  return accept(watchNow(state, ctx, watch));
}

// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
export async function setFrequency(
  state: OperationsState,
  ctx: CallContext,
  {
    watch,
    frequency,
    why,
  }: { readonly watch: string; readonly frequency: Frequency | null; readonly why: FrequencyReason },
): Promise<Outcome<Watch, ActUnknown | NoProject | NotAnOwner | AddressUnwatchable | ReasonMalformed>> {
  const row = seenAct(state, ctx, watch, "watch");
  if (row === null) return refuse("act_unknown");
  if (row.project === null) return refuse("no_project");
  if (!isOwner(state, ctx, row.project)) return refuse("not_an_owner");
  // canon:fkvkdf — An unmonitorable address has no frequency, and a look at one grades no change and raises no re-evaluation
  if (frequency !== null && row.watching === "unmonitorable") return refuse("address_unwatchable");
  if (why.reason === "own_words" && !said(why.words, REASON_MAX)) return refuse("reason_malformed");
  const set: FrequencySet = { frequency, why, by: ctx.caller, at: state.instant() };
  state.write(ctx.caller, (tx) => {
    runIn(tx, sql`UPDATE ${ACT} SET own = ${written(set)}, quiet = 0 WHERE act = ${watch}`);
    note(state, tx, watch, ctx.caller, { did: "frequency_set", set });
    plan(state, tx, watch);
  });
  await state.arm();
  return accept(watchNow(state, ctx, watch));
}

/** Has later looks judged against a version that a look of the act met. */
// canon:raxyqd — A changed watched address is captured anew, and a watch never advances the baseline
// canon:x9n757 — A shell captured in place of a document is remedied by a fresh capture filed beside it
export async function takeVersion(
  state: OperationsState,
  ctx: CallContext,
  { act, document }: { readonly act: string; readonly document: string },
): Promise<
  Outcome<
    { readonly act: WatchId | NamedRequestId; readonly against: InformationId },
    ActUnknown | NotJoined | VersionUnknown | DocumentLimited
  >
> {
  const row = seenAct(state, ctx, act, "watch", "request");
  if (row === null) return refuse("act_unknown");
  const joined = hasJoined(state, ctx, row);
  if (joined !== null) return refuse(joined);
  const met = state.row(
    sql`SELECT address_key FROM ${LOOK} WHERE act = ${act} AND document = ${document} ORDER BY look DESC LIMIT 1`,
  );
  const [facts = null] = documentFacts(state.given.capturing, [document as Id<string>]);
  if (met === null || facts === null || !seesDocument(state, ctx, document)) return refuse("version_unknown");
  if (isLimitedFrom(state, document, textOrNull(row.project))) return refuse("document_limited");
  state.write(ctx.caller, (tx) => {
    judgeAgainst(state, tx, ctx, act, document, String(met.address_key));
    note(state, tx, act, ctx.caller, { did: "version_taken", document: document as InformationId });
  });
  await state.arm();
  return accept({ act: act as WatchId | NamedRequestId, against: document as InformationId });
}

// ---- reading them ----

export type WatchesAsked = {
  readonly which: "all" | "running" | "due" | "not_running" | "flagged";
  readonly project: string | null;
  readonly address: string | null;
  readonly document: string | null;
  readonly after: string | null;
  readonly limit: number;
};

// canon:8z4wzz — See every watched address, including unscheduled ones
// canon:tk9pk1 — Watched addresses
export async function watches(
  state: OperationsState,
  ctx: CallContext,
  { which, project, address, document, after, limit }: WatchesAsked,
): Promise<Outcome<OperationsPage<Watch>, ProjectUnknown | PositionMalformed>> {
  const keys: string[] = address === null ? [] : [keyOf(address)];
  if (document !== null) {
    const [held = null] = heldDocuments(state.given.capturing, ctx, [document as Id<string>]);
    // One the call may not see is watched nowhere that it may be told of.
    if (held === null || held.address === null) keys.push("");
    else keys.push(keyOf(held.address));
  }
  const listing: Listing = { kinds: ["watch"], project, keys, after, limit };
  const page = listActs(state, ctx, listing, (row) => {
    const watch = watchOf(state, ctx, row);
    const { runs, due } = watch.running;
    const wanted =
      which === "all" ||
      (which === "running" && runs) ||
      (which === "not_running" && !runs) ||
      (which === "due" && due) ||
      (which === "flagged" && watch.last?.flagged === true);
    return wanted ? watch : null;
  });
  return page.ok ? accept({ ...page.value, paused: pauseNow(state) }) : page;
}
