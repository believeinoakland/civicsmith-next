// How a taking stands: one table, read off its rows at every look.
//
// | It reads | Its acts | What else has to be so | Moved on by |
// |---|---|---|---|
// | `asked` | `asked` | under 14 days since | `agreed`; `stopped`; time |
// | `agreed` | and `agreed` | under 24 hours since that; its lock is held | `stopped`; time |
// | `open` | and `agreed` | from 24 hours on, for 7 days; its lock is held | `stopped`; time |
// | `suspended` | as one of the three above | who asked is no active member or doesn't see the hold (`Facts`), or who agreed is no active administrator | `stopped`; time; either of them being so again |
// | `stopped` | `stopped` among them | nothing | nothing |
// | `over` | any other; or as `agreed` or `open`, where a member was deactivated in those 24 hours (`endedAt`) | | nothing |
//
// The first four are besides the newest of their hold, which isn't released. `downloaded` changes nothing.
import { type Instant, instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { DEED, FINGERPRINT, LOCK, REASON, TAKING } from "./tables.ts";
import { textOf } from "./values.ts";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
/** How long an asking waits for an administrator. */
const ASKED_FOR = 14 * DAY;
/** How long lies between the agreement and the first download, for whoever is told to look and to stop it. */
// canon:yeq2a5 — `slice/held-copies`: a litigation hold's locked copies, taken out for a lawyer
export const WAITS = 24 * HOUR;
export const OPEN_FOR = 7 * DAY;
/** How long before an asking somebody must have begun to be one who is told, for it to count that they are. */
const KNOWN_FOR = 30 * DAY;

/** What a member did with a taking. */
export type Did = "asked" | "agreed" | "downloaded" | "stopped";
export type Deed = C.DoneBy & { readonly act: string; readonly did: Did; readonly forTeam: boolean };
/** A taking as its rows have it, whoever asks. */
export type Held = {
  readonly taking: C.TakingId;
  /** Its place among all, in the order asked for. */
  readonly n: number;
  readonly hold: string;
  readonly placedBy: Actor;
  readonly placedAt: Instant;
  readonly reason: string | null;
  readonly lock: string | null;
  readonly deeds: readonly Deed[];
  readonly downloads: readonly C.Download[];
  readonly asked: C.DoneBy;
  readonly agreed: (C.DoneBy & { readonly from: Instant }) | null;
  readonly stopped: C.DoneBy | null;
  /** Whether another was asked for of the same hold since. */
  readonly isNewest: boolean;
};

const doneOf = (row: Row): C.DoneBy => ({ by: String(row.by_actor) as Actor, at: String(row.at) as Instant });
/** Takings, the newest first: every one, one by its id, or those of one hold. */
export function takingsHeld(state: State, { taking, hold }: { taking?: string; hold?: string } = {}): readonly Held[] {
  const rows = state.rows(
    sql`SELECT t.*, t.write_order AS n, r.words, l.lock AS its_lock, (SELECT max(o.write_order) FROM ${TAKING} o WHERE o.hold = t.hold) AS newest FROM ${TAKING} t LEFT JOIN ${REASON} r ON r.taking = t.taking LEFT JOIN ${LOCK} l ON l.taking = t.taking WHERE (${taking ?? null} IS NULL OR t.taking = ${taking ?? null}) AND (${hold ?? null} IS NULL OR t.hold = ${hold ?? null}) ORDER BY t.write_order DESC`,
  );
  return rows.map((row) => {
    const deeds = state.rows(
      sql`SELECT d.*, f.digest FROM ${DEED} d LEFT JOIN ${FINGERPRINT} f ON f.download = d.act WHERE d.taking = ${String(row.taking)} ORDER BY d.write_order`,
    );
    const one = (did: Did) => deeds.find((deed) => deed.did === did);
    const [asked, agreed, stopped] = [one("asked"), one("agreed"), one("stopped")];
    if (asked === undefined) throw new TypeError("held-copies: a taking that nobody asked for");
    return {
      taking: String(row.taking) as C.TakingId,
      n: Number(row.n),
      hold: String(row.hold),
      placedBy: String(row.placed_by) as Actor,
      placedAt: String(row.placed_at) as Instant,
      reason: textOf(row.words),
      lock: textOf(row.its_lock),
      deeds: deeds.map((deed) => ({
        ...{ ...doneOf(deed), act: String(deed.act), did: String(deed.did) as Did },
        forTeam: Number(deed.for_team) === 1,
      })),
      downloads: deeds
        .filter(({ did }) => did === "downloaded")
        .map((one) => ({
          ...doneOf(one),
          part: Number(one.part),
          fingerprint: textOf(one.digest) as Sha256Hex | null,
        })),
      asked: doneOf(asked),
      agreed: agreed === undefined ? null : { ...doneOf(agreed), from: String(agreed.from_at) as Instant },
      stopped: stopped === undefined ? null : doneOf(stopped),
      isNewest: Number(row.n) === Number(row.newest),
    };
  });
}

/** What of a taking lies outside its rows: whether who asked sees the hold, and whether, as they see it, it was released. */
export type Facts = { readonly askerSeesIt: boolean; readonly isReleased: boolean };

const later = (at: Instant, by: number): number => Date.parse(at) + by;
type Standing = { readonly stands: C.TakingStands; readonly until: Instant | null };
/** From when to when a taking can be downloaded, by when it was agreed to. */
export const spanOf = ({ at }: C.DoneBy): { readonly from: Instant; readonly until: Instant } => ({
  from: instantAt(later(at, WAITS), "millisecond"),
  until: instantAt(later(at, WAITS + OPEN_FOR), "millisecond"),
});
/** When a taking ended since somebody was deactivated in the 24 hours in which it could be stopped before any download;
 *  `null` where nobody was, or it was stopped. It is asked of whoever was: only of one who was told it would show whoever
 *  deactivated them who placed the hold. It stays so, back or not, as what was recorded does. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const endedAt = ({ given }: State, { agreed, stopped }: Held): Instant | null =>
  agreed === null || stopped !== null ? null : given.departureWithin(agreed.at, spanOf(agreed).from);
/** How a taking stands by its rows, the clock, and whether a member was deactivated while it waited. */
export function standsByTime(state: State, held: Held): Standing {
  const { asked, agreed, stopped } = held;
  const OVER = { stands: "over", until: null } as const;
  if (stopped !== null) return { stands: "stopped", until: null };
  if (!held.isNewest || (agreed !== null && held.lock === null) || endedAt(state, held) !== null) return OVER;
  const now = state.given.clock.now();
  const while_ = (stands: C.TakingStands, until: number) =>
    now < until ? { stands, until: instantAt(until, "millisecond") } : null;
  const opens = agreed === null ? null : later(agreed.at, WAITS);
  const on =
    opens === null
      ? while_("asked", later(asked.at, ASKED_FOR))
      : (while_("agreed", opens) ?? while_("open", opens + OPEN_FOR));
  return on ?? OVER;
}
/** How a taking stands now, and when that ends by itself, `null` for what has ended. */
export function standsNow(state: State, held: Held, { askerSeesIt, isReleased }: Facts): Standing {
  const on = standsByTime(state, held);
  if (!goesOn(on.stands)) return on;
  if (isReleased) return { stands: "over", until: null };
  return askerSeesIt && areBothThere(state, held) ? on : { stands: "suspended", until: null };
}
/** Whether who asked is an active member still, and who agreed an administrator. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const areBothThere = ({ given }: State, { asked, agreed }: Held): boolean =>
  given.activeMember(asked.by) && (agreed === null || given.custody().administrators.includes(agreed.by));
/** Whether a taking goes on now. */
export const goesOn = (stands: C.TakingStands): boolean =>
  stands === "asked" || stands === "agreed" || stands === "open";
/** Whether it can be stopped: one that is suspended too, since its time runs on meanwhile, and it might else be open at the
 *  very instant at which the one that it lacked is back. */
export const mayStop = (stands: C.TakingStands): boolean => goesOn(stands) || stands === "suspended";

/** Whether every member is told of a taking, since no administrator of long standing is left but who asked and who agrees:
 *  the contract's rule "when every member is told". It is asked anew at each look, by who administers now and did long
 *  before the asking: so nobody who is made one turns it, and one who goes does. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export function isTeamTold({ given }: State, { asked }: Held, agreedBy: Actor): boolean {
  const by = Date.parse(asked.at) - KNOWN_FOR;
  // Whoever placed the hold isn't among them by that: a link for a new password, made by one administrator, puts a plain
  // member's account in that one's hands, and keeps the member out of it.
  const known = given.custody().administrators.filter((one) => {
    const since = given.administratorSince(one);
    return since !== null && Date.parse(since) < by;
  });
  // Where neither of the two is among them, one alone may be behind both.
  return known.length < 2 || known.every((one) => one === asked.by || one === agreedBy);
}
