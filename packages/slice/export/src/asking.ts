// A complete copy, signed for: how one stands, by one table of its states; signing for one and withdrawing it, each an
// administrator's own act; and letting go of the parts of those that are over.
import { bounds, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import { copyStatement, keyOfSignature, type SshPublicKey } from "@civicsmith/found-signatures";
import { endParts } from "@civicsmith/intake-source-parts";
import { keyStanding, type SigningKey } from "@civicsmith/kernel-credentials";
import { type Instant, instantAt, type Outcome, type TeamSlug } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { type Actor, append, type Row, sql } from "@civicsmith/kernel-store";
import type {
  AskingAbsent,
  AskingOther,
  AskingOver,
  CopyAsking,
  CopySigned,
  CopyUnderway,
  CopyWithdrawn,
  DayUnsuitable,
  ExportEnded,
  ExportId,
  ExportUnknown,
  LacksCode,
  NotAnAdministrator,
  ReasonMalformed,
  SignatureRefused,
  SourcePageUnknown,
  SourcesUnready,
  TeamCopyKind,
  TeamUnrecorded,
} from "../contract.ts";
import { BEGINNING_DAYS_LEAST, CHOOSING_DAYS_LEAST, CHOOSING_DAYS_MOST, REASON_MAX } from "./constants.ts";
import { COPY_LACKS } from "./lacks.ts";
import { accept, must, refuse, refuseWith } from "./outcome.ts";
import { endRun } from "./run.ts";
import { isSignedBy } from "./signed.ts";
import { daysAfter, type ExportState, type Query, reached, unlockedIn } from "./state.ts";
import { ASKED_HERE, ASKINGS, COMPLETIONS, LOG, RUNS, WITHDRAWALS } from "./tables.ts";

// ---- the states ----

type Stands = CopyAsking["stands"];

/** What an act makes of a complete copy that stands so: the state after it, or why it is refused. */
type Moves = {
  /** Another is signed for. */
  readonly sign: "waits" | CopyUnderway;
  readonly begin: "begun" | AskingAbsent;
  readonly withdraw: "withdrawn" | AskingOther | AskingOver;
  /** A page of its parts is taken. */
  readonly take: "begun" | ExportUnknown | ExportEnded | SourcePageUnknown;
  readonly complete: "completed" | ExportUnknown | ExportEnded;
  /** Whether its parts, if any were asked for, are let go of. */
  readonly letsGo: boolean;
};

const OVER = { sign: "waits", begin: "asking_absent", withdraw: "asking_over", letsGo: true } as const;
const NEVER_BEGUN = { take: "export_unknown", complete: "export_unknown", letsGo: false } as const;
const ENDED = { take: "export_ended", complete: "export_ended" } as const;

/** The states of a complete copy, `none` where none was signed for, and what each act makes of them. Every act goes by
 *  this. While one is `begun`, `intake/source-parts` alone holds whether its parts are chosen for, made or to be
 *  taken. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const COPY_STATES: Readonly<Record<Stands | "none", Moves>> = Object.freeze({
  none: { sign: "waits", begin: "asking_absent", withdraw: "asking_other", ...NEVER_BEGUN },
  waits: { sign: "waits", begin: "begun", withdraw: "withdrawn", ...NEVER_BEGUN },
  lapsed: { sign: "waits", begin: "asking_absent", withdraw: "asking_over", ...NEVER_BEGUN },
  // Begun again, it answers as it did, and begins nothing.
  begun: {
    sign: "copy_underway",
    begin: "begun",
    withdraw: "withdrawn",
    take: "begun",
    complete: "completed",
    letsGo: false,
  },
  completed: { ...OVER, take: "source_page_unknown", complete: "completed" },
  withdrawn: { ...OVER, ...ENDED },
  ended: { ...OVER, ...ENDED },
  // Its parts are those of a copy put back, which are kept.
  elsewhere: { ...OVER, ...ENDED, letsGo: false },
});

// ---- how one stands ----

/** A complete copy signed for, as the record holds it. */
export type Asking = {
  readonly signed: CopySigned;
  readonly withdrawn: CopyWithdrawn | null;
  readonly export: ExportId | null;
  readonly ends: Instant | null;
  /** Whether it was signed for here, and not in the Civicsmith that a copy put back here came from. */
  readonly isHere: boolean;
  readonly stands: Stands;
};

/** What was signed, of a row holding an asking under these names; `null` where it holds none. */
export const signedOf = (row: Row): CopySigned | null =>
  row.signer === null
    ? null
    : {
        asking: Number(row.asking),
        by: row.signer as Actor,
        at: row.signed_at as Instant,
        day: String(row.day),
        until: row.until as Instant,
        reason: String(row.signed_reason),
        key: row.signing_key as SshPublicKey,
        signature: String(row.signature),
      };

/** How it was withdrawn, of a row likewise. */
export const withdrawnOf = (row: Row): CopyWithdrawn | null =>
  row.withdrawn_at === null
    ? null
    : { at: row.withdrawn_at as Instant, by: row.withdrawn_by as Actor, reason: String(row.withdrawn_reason) };

const beginsBy = (signed: CopySigned): Instant => daysAfter(signed.until, -CHOOSING_DAYS_LEAST);

// The one place that works out how a complete copy stands: `completed` and `withdrawn` by their rows; `elsewhere` where
// it wasn't signed for here; else by the log, the working rows, which its end or a purge clears, and the clock.
function standsOf(row: Row, signed: CopySigned, now: Instant): Stands {
  if (row.completed_at !== null) return "completed";
  if (row.withdrawn_at !== null) return "withdrawn";
  if (row.here === null) return "elsewhere";
  if (row.export === null) return reached(beginsBy(signed), now) ? "waits" : "lapsed";
  return row.open === null || reached(now, row.ends as Instant) ? "ended" : "begun";
}

// The askings, the last first, so many, or all for -1.
function askings(state: ExportState, query: Query, limit: number): readonly Asking[] {
  const now = state.now();
  return query(
    sql`SELECT a.asking, a.signer, a.at AS signed_at, a.day, a.until, a.reason AS signed_reason, a.signing_key, a.signature, w.at AS withdrawn_at, w.by_actor AS withdrawn_by, w.reason AS withdrawn_reason, h.asking AS here, l.export, l.ends, r.export AS open, c.at AS completed_at FROM ${ASKINGS} AS a LEFT JOIN ${WITHDRAWALS} AS w ON w.asking = a.asking LEFT JOIN ${ASKED_HERE} AS h ON h.asking = a.asking LEFT JOIN ${LOG} AS l ON l.asking = a.asking LEFT JOIN ${RUNS} AS r ON r.export = l.export LEFT JOIN ${COMPLETIONS} AS c ON c.export = l.export ORDER BY a.asking DESC LIMIT ${limit}`,
  ).map((row) => {
    const signed = signedOf(row) as CopySigned;
    return {
      signed,
      withdrawn: withdrawnOf(row),
      export: row.export as ExportId | null,
      ends: row.ends as Instant | null,
      isHere: row.here !== null,
      stands: standsOf(row, signed, now),
    };
  });
}

/** The complete copy that an export takes, or `null` where it takes none. */
export const askingOf = (state: ExportState, query: Query, id: string): Asking | null =>
  askings(state, query, -1).find((one) => one.export === id) ?? null;

/** The last complete copy signed for, or `null` where none was. No earlier one can be begun or withdrawn. */
export const lastAsking = (state: ExportState, query: Query): Asking | null => askings(state, query, 1)[0] ?? null;

export const movesOf = (asking: Asking | null): Moves => COPY_STATES[asking?.stands ?? "none"];

const administers = (state: ExportState, actor: Actor): boolean => state.start.custody().administrators.includes(actor);

/** Whether whoever signed is accepted now. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const isSignerAccepted = (state: ExportState, { by, key }: CopySigned): boolean =>
  administers(state, by) && state.start.keys.revoked(key) === false;

const told = (state: ExportState, { signed, withdrawn, export: id, stands }: Asking): CopyAsking => ({
  signed,
  accepted: isSignerAccepted(state, signed),
  beginsBy: beginsBy(signed),
  export: id,
  withdrawn,
  stands,
});

/** Lets go of the parts of every complete copy signed for here that is over. Each letting go is a transaction of its
 *  own, so none is open when this is called; of one already let go it changes nothing. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export function letGo(state: ExportState): void {
  for (const one of askings(state, state.query, -1))
    if (one.isHere && movesOf(one).letsGo && one.export !== null) endParts(state.start.sourceParts, one.export);
}

// ---- the day ----

const zoned = (day: string | { readonly refused: string }): string => {
  if (typeof day !== "string") throw new TypeError(`export: a day could not be read (${day.refused})`);
  return day;
};

/** The first day and the last that can be named now: the one ends no sooner, and the other no later, than the days
 *  that are to be left allow. */
function daysNamed(state: ExportState): { readonly first: string; readonly last: string } {
  const now = state.start.clock.now();
  const dayAfter = (from: number, days: number): string =>
    zoned(
      localDay(instantAt(Date.parse(daysAfter(instantAt(from, "millisecond"), days)), "second"), state.start.zone()),
    );
  // A day that ends at the very instant will do, so the first is asked of the one before it.
  const first = dayAfter(now - 1, BEGINNING_DAYS_LEAST + CHOOSING_DAYS_LEAST);
  const unended = `${dayAfter(now, CHOOSING_DAYS_MOST)}T00:00:00.000Z` as Instant;
  return { first, last: daysAfter(unended, -1).slice(0, 10) };
}

/** The instant at which a day ends where the team is. */
function endOf(state: ExportState, day: string): Instant {
  const covered = bounds({ value: day, precision: "day", zone: state.start.zone() });
  if ("refused" in covered) throw new TypeError(`export: a day could not be read (${covered.refused})`);
  return instantAt(Date.parse(String(covered.latest)), "millisecond");
}

// ---- the acts ----

// What shows a reader something: `copyStatement` holds a reason that is signed to the same.
const VISIBLE = /[^\s\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/u;

/** Whether a reason shows something, is no longer than it may be and begins with no web address, since nothing can cut
 *  one here later: of signing, of withdrawing and of beginning. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const isReason = (reason: string): boolean =>
  VISIBLE.test(reason) && reason.length <= REASON_MAX && !beginsWithAddress(reason);

type Asked = {
  readonly asking: number;
  readonly day: string;
  readonly reason: string;
  readonly signature: string;
};
type AskRefused =
  | NotAnAdministrator
  | ReasonMalformed
  | SourcesUnready
  | TeamUnrecorded
  | CopyUnderway
  | AskingOther
  | DayUnsuitable
  | SignatureRefused;

const isAdministrator = (state: ExportState, ctx: CallContext): boolean =>
  ctx.session !== null && administers(state, ctx.caller);

/** The refusal of a complete copy while rows that leave only locked would stay out of it unsaid, or `null`. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function sourcesRefused(state: ExportState) {
  const unready = unlockedIn(state);
  if (unready.length === 0) return null;
  return refuseWith(
    "sources_unready",
    ...unready.flatMap(({ owner, table }) => [
      { name: "package", value: owner },
      { name: "table", value: table },
    ]),
  );
}

const nextOf = (last: Asking | null): number => (last?.signed.asking ?? 0) + 1;

// Everything but the signature, which is judged between two askings of this, since what it rests on may change meanwhile.
function judged(
  state: ExportState,
  ctx: CallContext,
  query: Query,
  { asking, day, reason }: Asked,
): Outcome<string, AskRefused> {
  if (!isAdministrator(state, ctx)) return refuse("not_an_administrator");
  if (!isReason(reason)) return refuse("reason_malformed");
  const unready = sourcesRefused(state);
  if (unready !== null) return unready;
  const team = state.start.team();
  if (team === null) return refuse("team_unrecorded");
  const last = lastAsking(state, query);
  const { sign } = movesOf(last);
  if (sign !== "waits") return refuseWith(sign, { name: "export", value: last?.export ?? null });
  if (asking !== nextOf(last)) return refuseWith("asking_other", { name: "number", value: nextOf(last) });
  const days = daysNamed(state);
  if (!isCalendarDate(day) || day < days.first || day > days.last)
    return refuseWith(
      "day_unsuitable",
      { name: "first_day", value: days.first },
      { name: "last_day", value: days.last },
    );
  const statement = copyStatement({ team, asking, signer: ctx.caller, day, reason });
  if (statement.ok) return accept(statement.text);
  if (statement.field === "reason") return refuse("reason_malformed");
  throw new TypeError(`export: a permission could not be stated (${statement.field})`);
}

// The caller's key that signed exactly that text, or `null` where none of theirs that is approved did.
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
async function keySigning(
  state: ExportState,
  ctx: CallContext,
  text: string,
  signature: string,
): Promise<SshPublicKey | null> {
  const carried = keyOfSignature(signature);
  if (!carried.ok) return null;
  const { key } = carried;
  const isSigned = await isSignedBy(text, signature, key);
  // That says nothing of the signature, so the administrator isn't told that theirs is refused.
  if (isSigned === null) throw new TypeError("export: this runtime can't check a signature by such a key");
  if (!isSigned) return null;
  const signing = key as string as SigningKey;
  const standing = await call(state.start.ops, ctx, keyStanding, { member: ctx.caller, key: signing });
  return standing.ok && standing.value.accepted ? key : null;
}

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export async function askForCompleteCopyRun(
  state: ExportState,
  ctx: CallContext,
  args: Asked,
): Promise<Outcome<CopyAsking, AskRefused>> {
  const first = judged(state, ctx, state.query, args);
  if (!first.ok) return first;
  const key = await keySigning(state, ctx, first.value, args.signature);
  if (key === null) return refuse("signature_refused");
  return state.write<CopyAsking, AskRefused>(ctx, (tx, query) => {
    const still = judged(state, ctx, query, args);
    if (!still.ok) return still;
    const { asking, day, reason, signature } = args;
    const signed = { asking, signer: ctx.caller, at: state.now(), day, until: endOf(state, day), reason };
    // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
    const row = { ...signed, signing_key: key, signature, session: ctx.session };
    must(append(tx, ASKINGS, row), "an asking's row");
    must(append(tx, ASKED_HERE, { asking }), "an asking's row here");
    const asked = told(state, lastAsking(state, query) as Asking);
    return asked.accepted ? accept(asked) : refuse("signature_refused");
  });
}

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export function withdrawCompleteCopyRun(
  state: ExportState,
  ctx: CallContext,
  { asking, reason }: { readonly asking: number; readonly reason: string },
): Outcome<CopyAsking, NotAnAdministrator | ReasonMalformed | AskingOther | AskingOver> {
  if (!isAdministrator(state, ctx)) return refuse("not_an_administrator");
  if (!isReason(reason)) return refuse("reason_malformed");
  const withdrawn = state.write<Asking, AskingOther | AskingOver>(ctx, (tx, query) => {
    const last = lastAsking(state, query);
    if (last === null || last.signed.asking !== asking)
      return refuseWith("asking_other", { name: "number", value: last?.signed.asking ?? null });
    const { withdraw } = movesOf(last);
    if (withdraw !== "withdrawn") return refuse(withdraw);
    must(append(tx, WITHDRAWALS, { asking, at: state.now(), by_actor: ctx.caller, reason }), "a withdrawal's row");
    if (last.export !== null) endRun(query, last.export);
    return accept(lastAsking(state, query) as Asking);
  });
  if (!withdrawn.ok) return withdrawn;
  letGo(state);
  return accept(told(state, withdrawn.value));
}

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export function completeCopyAskedRun(
  state: ExportState,
  ctx: CallContext,
): Outcome<
  {
    readonly last: CopyAsking | null;
    readonly next: number;
    readonly team: TeamSlug | null;
    readonly days: { readonly first: string; readonly last: string };
    readonly lacks: Readonly<Record<TeamCopyKind, readonly LacksCode[]>>;
  },
  NotAnAdministrator
> {
  if (!isAdministrator(state, ctx)) return refuse("not_an_administrator");
  const last = lastAsking(state, state.query);
  return accept({
    last: last === null ? null : told(state, last),
    next: nextOf(last),
    team: state.start.team(),
    days: daysNamed(state),
    lacks: COPY_LACKS,
  });
}
