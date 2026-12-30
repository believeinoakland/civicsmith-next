// Watches: asking that a document's address be watched, changing how, until when and how often, and reading them.

import { type DocumentUnknown, documentFacts, type InformationId } from "@civicsmith/intake-capture";
import { type ArchiveSaveChoice, keepBrowser } from "@civicsmith/intake-fetch";
import { type PageAs } from "@civicsmith/intake-gathering";
import { type HeldDocument, heldDocuments } from "@civicsmith/intake-review";
import type { NotAnOwner, NotASession, NotJoined } from "@civicsmith/kernel-authority";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type ActId,
  type ActMovedOn,
  type ActUnknown,
  type ActUptake,
  type AddressClosed,
  actRunning,
  actsInOrder,
  addressKey,
  type Frequency,
  type FrequencyReason,
  type FrequencySet,
  makeAct,
  type NamedRequestId,
  noteOn,
  type OperationsPage,
  type PositionMalformed,
  type ProjectUnknown,
  projectJoined,
  type ReasonMalformed,
  reviseAct,
  reviseActUnseen,
  type StandingAct,
  setGoing,
  type WatchId,
} from "@civicsmith/slice-standing-acts";
import type {
  AddressUnwatchable,
  DayRefused,
  DocumentLimited,
  NoProject,
  NoPublicAddress,
  VersionUnknown,
  Watch,
  WatchBasis,
  WatchUnseen,
} from "../contract.ts";
import { isClosed, isPublic } from "./address.ts";
import { keepAsking } from "./asking.ts";
import { judgeAgainst } from "./judging.ts";
import type { WatchFields } from "./looking.ts";
import { lastLook, reachOf } from "./looks.ts";
import { accept, must, refuse } from "./outcome.ts";
import { unfitReason } from "./refusals.ts";
import { isProposed } from "./resting.ts";
import { endOf, hasEnded, isDayToCome, scheduleOf } from "./schedule.ts";
import {
  type Asking,
  fieldsOf,
  heldAsking,
  isLimitedFrom,
  isOwner,
  seenAsking,
  seesDocument,
  stands,
} from "./sight.ts";
import { type OperationsState, plan, runIn } from "./state.ts";
import { ADDRESS, LOOK, SOURCE } from "./tables.ts";
import { idOf, written } from "./values.ts";

/** A watch but for who relies on it. */
type Kept = Omit<Watch, "reliedOn">;

/** A watch as the call is told it, which sees it, the document it is judged against included, but for who relies on it
 *  (`told`). */
// canon:8z4wzz — See every watched address, including unscheduled ones
function watchOf(state: OperationsState, ctx: CallContext, { act, row }: Asking): Kept {
  const { address, page, archiveSave, basis } = fieldsOf<WatchFields>(act);
  const { version, project, behind, from, over } = act;
  return {
    watch: act.act as WatchId,
    version,
    address,
    against: over,
    project,
    basis,
    from,
    behind,
    page,
    archiveSave,
    schedule: scheduleOf(row),
    running: actRunning(state.given.acts, act),
    until:
      row.ended_day === null
        ? null
        : {
            day: String(row.ended_day),
            by: String(row.ended_by) as Actor,
            at: String(row.ended_at) as Instant,
          },
    last: lastLook(state, ctx, act.act),
    ...reachOf(state, act.act),
  };
}

/** The watches with whether other work that the call may see relies on each, asked of all at once. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
async function told(state: OperationsState, ctx: CallContext, kept: readonly Kept[]): Promise<readonly Watch[]> {
  const { reliers } = state.slots;
  if (reliers === null || kept.length === 0) return kept.map((one) => ({ ...one, reliedOn: false }));
  try {
    const ids = kept.map(({ watch }) => watch);
    const relied = await reliers(ctx, ids);
    return kept.map((one, i) => ({ ...one, reliedOn: relied[i] === true }));
  } catch {
    return kept.map((one) => ({ ...one, reliedOn: true }));
  }
}
async function toldOne(state: OperationsState, ctx: CallContext, asking: Asking): Promise<Watch> {
  const [one] = await told(state, ctx, [watchOf(state, ctx, asking)]);
  return one as Watch;
}

const watchNow = (state: OperationsState, ctx: CallContext, watch: string): Promise<Watch> =>
  toldOne(state, ctx, heldAsking(state, watch) as Asking);

/** The watch a project has of an address, or the team where it is `null`. */
// canon:j323sj — Frequency is scheduled per address, once in each project that watches it and once for the team, never per captured version
export function watchAt(state: OperationsState, project: string | null, key: string): Asking | null {
  const row = state.row(
    sql`SELECT s.act FROM ${SOURCE} s JOIN ${ADDRESS} d ON d.act = s.act WHERE s.kind = 'watch' AND s.project IS ${project} AND d.address_key = ${key} ORDER BY s.seq LIMIT 1`,
  );
  return row === null ? null : heldAsking(state, String(row.act));
}

/** Whether a watch looks, or would once nothing pauses it: it was neither stopped nor has its last day passed. */
export const isLive = (state: OperationsState, watch: Asking): boolean => stands(watch.act) && !hasEnded(state, watch);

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
  const [held = null] = heldDocuments(state.given.reviewing, ctx, [document as Id<string>]);
  if (held === null) return refuse("document_unknown");
  const fit = fitAddress(state, held, document, project);
  return fit.ok ? accept({ address: fit.value, key: addressKey(fit.value), held }) : fit;
}

/** The address a document would be watched at for a project, or why it can have no watch, whoever asks. */
function fitAddress(
  state: OperationsState,
  { address, addressCut }: Pick<HeldDocument, "address" | "addressCut">,
  document: string,
  project: string | null,
): Outcome<string, NoPublicAddress | AddressClosed | DocumentLimited> {
  if (address === null || addressCut || !isPublic(address)) return refuse("no_public_address");
  if (isClosed(state, address)) return refuse("address_closed");
  if (isLimitedFrom(state, document, project)) return refuse("document_limited");
  return accept(address);
}

/** The key of the address a document's watch for a project stands at, whoever may see the document, or `null` where it
 *  can have none. It is told to nobody. */
export function keyWithoutSight(state: OperationsState, document: string, project: string): string | null {
  const [facts = null] = documentFacts(state.given.capturing, [document as Id<string>]);
  if (facts === null) return null;
  const fit = fitAddress(state, facts, document, project);
  return fit.ok ? addressKey(fit.value) : null;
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
  const joined = projectJoined(state.given.acts, ctx, project);
  if (joined !== null && (joining || joined === "project_unknown")) return refuse(joined);
  if (until !== null && !isDayToCome(state, until)) return refuse("day_refused");
  return watched;
}

function writeEnd(state: OperationsState, tx: Transaction, ctx: CallContext, watch: string, day: string | null): void {
  runIn(
    tx,
    sql`UPDATE ${SOURCE} SET ended_day = ${day}, ended_by = ${day === null ? null : ctx.caller}, ended_at = ${day === null ? null : state.instant()}, ended_ms = ${day === null ? null : endOf(state, day)} WHERE act = ${watch}`,
  );
}

/** The refusals of an act's own package that what was judged here leaves possible: none is met, but for a caller who
 *  may not contribute, whom whoever asks refuses before. */
const NONE_LEFT = "a watch judged fit";

/** Stands a watch up of an address judged fit, by a caller who may contribute: a new one, or the project's own set
 *  going again as now asked. */
// canon:raxyqd — A changed watched address is captured anew, and a watch never advances the baseline
export function standUp(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  { address, key, held }: Watchable,
  asked: WatchAsked & { readonly basis: WatchBasis },
  from: ActUptake | null,
): ActId {
  const { page, archiveSave, until, basis } = asked;
  const project = asked.project as Id<string> | null;
  const said: WatchFields = { address, page, archiveSave, basis };
  const fields = said as unknown as JsonValue;
  // A source cited and never captured has nothing to compare with, so the first look gives the first version.
  const against = held.capture === null ? null : held.document;
  const stood = watchAt(state, project, key);
  const hold = state.hold("watch");
  let act: StandingAct;
  if (stood === null) {
    act = must(makeAct(hold, tx, ctx, { project, fields, from }), NONE_LEFT);
    keepAsking(state, tx, act);
  } else act = stood.act;
  const endsAnew = until !== null || (stood !== null && stood.row.ended_day !== null);
  if (endsAnew) writeEnd(state, tx, ctx, act.act, until);
  judgeAgainst(state, tx, ctx, act.act, against, key);
  // The caller may not see what it was judged against before, so it is set going once it is judged against this.
  if (stood !== null) act = must(setGoing(hold, tx, ctx, act.act, { fields, version: null, from }), NONE_LEFT);
  if (endsAnew) noteOn(hold, tx, ctx, act.act, { did: "end_set", day: until });
  plan(state, tx, act);
  return act.act;
}

/** Asks for a watch as judged, by a caller who may contribute, answering it, and whether it stood already. The history of
 *  one that stood keeps how a proposal of it was taken up, though nothing else of it changes. */
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
export function askWatch(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  asked: WatchAsked,
  watched: Watchable,
  from: ActUptake | null,
): { readonly watch: ActId; readonly stood: boolean } {
  const { project } = asked;
  const stood = watchAt(state, project, watched.key);
  if (stood !== null && isLive(state, stood)) {
    const watch = stood.act.act;
    const before = fieldsOf<WatchFields>(stood.act);
    // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
    if (before.basis === "investigation" || from !== null) {
      const said: WatchFields = before.basis === "investigation" ? { ...before, basis: "asked" } : before;
      // The caller may not see what it is judged against, and it is that watch all the same which they asked for.
      const change = { fields: said as unknown as JsonValue, from };
      must(reviseActUnseen(state.hold("watch"), tx, ctx, watch, change), NONE_LEFT);
    }
    return { watch, stood: true };
  }
  const isTheirs = isOwner(state, ctx, project) && isProposed(state, String(project), asked.document);
  const basis: WatchBasis = isTheirs ? "proposed" : "asked";
  return { watch: standUp(state, tx, ctx, watched, { ...asked, basis }, from), stood: false };
}

// canon:n3n7eb — Ask for a document to be monitored
export async function watchDocument(
  state: OperationsState,
  ctx: CallContext,
  asked: WatchAsked,
): Promise<Outcome<{ readonly watch: Watch | WatchUnseen; readonly stood: boolean }, AskedCode>> {
  const watched = judgeAsked(state, ctx, asked, true);
  if (!watched.ok) return watched;
  keepBrowser(state.given.fetching, ctx);
  const done = state.write(ctx.caller, (tx) => askWatch(state, tx, ctx, asked, watched.value, null));
  await state.arm();
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  const seen = seenAsking(state, ctx, done.watch, "watch");
  const unseen: WatchUnseen = { watch: null, address: watched.value.address, against: null };
  return accept({ watch: seen === null ? unseen : await toldOne(state, ctx, seen), stood: done.stood });
}

// ---- changing one ----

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
): Promise<Outcome<Watch, NotASession | ActUnknown | NotJoined | ActMovedOn>> {
  const asking = seenAsking(state, ctx, watch, "watch");
  if (asking === null) return refuse("act_unknown");
  if (asking.act.version !== version) return refuse("act_moved_on");
  keepBrowser(state.given.fetching, ctx);
  const said: WatchFields = { ...fieldsOf<WatchFields>(asking.act), page, archiveSave };
  const change = { fields: said as unknown as JsonValue, version, from: null, behind: "caller" } as const;
  const changed = state.commit(ctx.caller, (tx) => reviseAct(state.hold("watch"), tx, ctx, watch, change));
  if (!changed.ok) return stillRefused(changed);
  await state.arm();
  return accept(await watchNow(state, ctx, watch));
}

/** What a change of a watch may still be refused with, once its caller was let in and its fields come from the watch
 *  itself; any other refusal is a defect and throws. */
function stillRefused(refused: { readonly ok: false; readonly code: string }) {
  const { code } = refused;
  if (code === "act_unknown" || code === "not_joined" || code === "act_moved_on" || code === "not_a_session")
    return refuse(code);
  throw new TypeError(`operations: the change of a watch was refused (${code})`);
}

// canon:068rfb — A watched address may be given an end date, after which it is never due
export async function setWatchEnd(
  state: OperationsState,
  ctx: CallContext,
  { watch, until }: { readonly watch: string; readonly until: string | null },
): Promise<Outcome<Watch, ActUnknown | DayRefused>> {
  const asking = seenAsking(state, ctx, watch, "watch");
  if (asking === null) return refuse("act_unknown");
  if (until !== null && !isDayToCome(state, until)) return refuse("day_refused");
  const { act } = asking;
  state.write(ctx.caller, (tx) => {
    writeEnd(state, tx, ctx, watch, until);
    noteOn(state.hold("watch"), tx, ctx, act.act, { did: "end_set", day: until });
    plan(state, tx, act);
  });
  await state.arm();
  return accept(await watchNow(state, ctx, watch));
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
  const asking = seenAsking(state, ctx, watch, "watch");
  if (asking === null) return refuse("act_unknown");
  const { act, row } = asking;
  if (act.project === null) return refuse("no_project");
  if (!isOwner(state, ctx, act.project)) return refuse("not_an_owner");
  // canon:fkvkdf — An unmonitorable address has no frequency, and a look at one grades no change and raises no re-evaluation
  if (frequency !== null && row.watching === "unmonitorable") return refuse("address_unwatchable");
  const wrong = why.reason === "own_words" ? unfitReason(why.words) : null;
  if (wrong !== null) return wrong;
  const set: FrequencySet = { frequency, why, by: ctx.caller, at: state.instant() };
  state.write(ctx.caller, (tx) => {
    runIn(tx, sql`UPDATE ${SOURCE} SET own = ${written(set)}, quiet = 0 WHERE act = ${watch}`);
    noteOn(state.hold("watch"), tx, ctx, act.act, { did: "frequency_set", set });
    plan(state, tx, act);
  });
  await state.arm();
  return accept(await watchNow(state, ctx, watch));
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
    ActUnknown | VersionUnknown | DocumentLimited
  >
> {
  const asking = seenAsking(state, ctx, act);
  if (asking === null) return refuse("act_unknown");
  const met = state.row(
    sql`SELECT address_key FROM ${LOOK} WHERE act = ${act} AND document = ${document} ORDER BY look DESC LIMIT 1`,
  );
  const [facts = null] = documentFacts(state.given.capturing, [document as Id<string>]);
  if (met === null || facts === null || !seesDocument(state, ctx, document)) return refuse("version_unknown");
  if (isLimitedFrom(state, document, asking.act.project)) return refuse("document_limited");
  state.write(ctx.caller, (tx) => {
    judgeAgainst(state, tx, ctx, act, document, String(met.address_key));
    noteOn(state.hold(asking.act.kind), tx, ctx, asking.act.act, {
      did: "version_taken",
      document: document as InformationId,
    });
    plan(state, tx, asking.act);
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
  const keys: string[] = address === null ? [] : [addressKey(address)];
  if (document !== null) {
    const [held = null] = heldDocuments(state.given.reviewing, ctx, [document as Id<string>]);
    // One the call may not see is watched nowhere that it may be told of.
    if (held === null || held.address === null) keys.push("");
    else keys.push(addressKey(held.address));
  }
  const among = keys.length === 0 ? null : askingAll(state, keys);
  const asked = { kinds: ["watch"], project, among, order: "turn", after, limit } as const;
  const listed = actsInOrder(state.given.acts, ctx, asked, (act) => {
    const watch = watchOf(state, ctx, heldAsking(state, act.act) as Asking);
    const { runs, due } = watch.running;
    const wanted =
      which === "all" ||
      (which === "running" && runs) ||
      (which === "not_running" && !runs) ||
      (which === "due" && due) ||
      (which === "flagged" && watch.last?.flagged === true);
    return wanted ? watch : null;
  });
  if (!listed.ok) return listed;
  return accept({ ...listed.value, items: await told(state, ctx, listed.value.items) });
}

/** One watch, one the call may not see answering as one not held. */
// canon:8z4wzz — See every watched address, including unscheduled ones
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function readWatch(
  state: OperationsState,
  ctx: CallContext,
  { watch }: { readonly watch: string },
): Promise<Outcome<Watch, ActUnknown>> {
  const asking = seenAsking(state, ctx, watch, "watch");
  return asking === null ? refuse("act_unknown") : accept(await toldOne(state, ctx, asking));
}

/** The acts that ask every one of some addresses, each given by its key. */
const askingAll = (state: OperationsState, keys: readonly string[]): readonly ActId[] =>
  state
    .rows(
      sql`SELECT act FROM ${ADDRESS} WHERE address_key IN (SELECT value FROM json_each(${written(keys)})) GROUP BY act HAVING count(DISTINCT address_key) = ${new Set(keys).size}`,
    )
    .map(({ act }) => idOf(act) as ActId);
