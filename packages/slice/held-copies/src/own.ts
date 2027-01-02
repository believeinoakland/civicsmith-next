// A member's own file: who is told that they can make one, how one stands, and what its member does with it. It is theirs
// alone: every read here is by the caller, and to anybody else its id names nothing.
//
// | It reads | What is so | Moved on by |
// |---|---|---|
// | `offered` | told, and none made, or the last one stopped; the taking beside it is `open` | the member makes one; the taking ends |
// | `waiting` | made, under 24 hours since | time; a stop |
// | `ready` | made, from 24 hours on, for 7 days | time; a stop |
// | `suspended` | as one of the three above, while the taking beside it lacks who asked for it or who agreed to it | that is so no more; time |
// | `over` | the taking was stopped, or its hold released; the time ran out; or the taking is open no more and none was made | nothing |
//
// One that was made has a time of its own, and outlives the taking's, and another asking of the same hold.
import { partLocks } from "@civicsmith/found-part-locks";
import { type Instant, instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ArgsOf, TAKING_ID } from "./declare.ts";
import { Sight, whoMayHave } from "./for-member.ts";
import { factsAnew, holdSeen } from "./sight.ts";
import { drawnAct, runIn, type State, sessionRefused } from "./state.ts";
import { areBothThere, type Facts, type Held, OPEN_FOR, standsNow, takingsHeld, WAITS } from "./states.ts";
import { OWN, OWN_DEED } from "./tables.ts";
import { accept, must, refuse, textOf } from "./values.ts";

/** What its member did with it. */
export type OwnDid = "made" | "downloaded" | "stopped";
export type OwnDeed = { readonly act: string; readonly did: OwnDid; readonly at: Instant };
/** A member's own file as its rows have it. */
export type Own = {
  readonly file: C.TakingId;
  readonly member: Actor;
  readonly toldAt: Instant;
  readonly lock: string | null;
  readonly deeds: readonly OwnDeed[];
  readonly downloads: readonly C.Download[];
  /** The last that was made, where it wasn't stopped since. */
  readonly made: OwnDeed | null;
  readonly held: Held;
};

/** A member's own files, the newest first, or the one of an id. */
export function ownOf(state: State, member: Actor, file: string | null = null): readonly Own[] {
  const rows = state.rows(
    sql`SELECT * FROM ${OWN} WHERE member = ${member} AND (${file} IS NULL OR file = ${file}) ORDER BY told_at DESC, file`,
  );
  return rows.flatMap((row): readonly Own[] => {
    const [held] = takingsHeld(state, { taking: String(row.taking) });
    if (held === undefined) return [];
    const done = state.rows(sql`SELECT * FROM ${OWN_DEED} WHERE file = ${String(row.file)} ORDER BY n`);
    const deedOf = ({ act, did, at }: Row): OwnDeed => ({
      act: String(act),
      did: String(did) as OwnDid,
      at: String(at) as Instant,
    });
    const deeds = done.map(deedOf);
    const last = deeds.filter(({ did }) => did !== "downloaded").at(-1);
    return [
      {
        file: String(row.file) as C.TakingId,
        member,
        toldAt: String(row.told_at) as Instant,
        lock: textOf(row.lock),
        deeds,
        downloads: done
          .filter(({ did }) => did === "downloaded")
          .map((one) => ({
            ...{ by: member, at: String(one.at) as Instant, part: Number(one.part) },
            fingerprint: textOf(one.digest) as Sha256Hex | null,
          })),
        made: last?.did === "made" ? last : null,
        held,
      },
    ];
  });
}
/** The one way to a member's own file for a call, by an id from outside. */
export function ownFor(state: State, ctx: CallContext, file: string): Own | null {
  return sessionRefused(ctx) === null ? (ownOf(state, ctx.caller, file)[0] ?? null) : null;
}

/** How it stands now, and when that ends by itself. `facts` are those of the taking beside it, asked anew. */
export function ownStands(
  state: State,
  { made, lock, held }: Own,
  facts: Facts,
): { readonly stands: C.OwnFileStands; readonly until: Instant | null } {
  const OVER = { stands: "over", until: null } as const;
  const SUSPENDED = { stands: "suspended", until: null } as const;
  if (held.stopped !== null || facts.isReleased) return OVER;
  if (made === null) {
    const beside = standsNow(state, held, facts);
    if (beside.stands === "suspended") return SUSPENDED;
    return beside.stands === "open" ? { stands: "offered", until: beside.until } : OVER;
  }
  const now = state.given.clock.now();
  const ready = Date.parse(made.at) + WAITS;
  if (lock === null || now >= ready + OPEN_FOR) return OVER;
  if (!facts.askerSeesIt || !areBothThere(state, held)) return SUSPENDED;
  return now < ready
    ? { stands: "waiting", until: instantAt(ready, "millisecond") }
    : { stands: "ready", until: instantAt(ready + OPEN_FOR, "millisecond") };
}
/** Whether its member can stop it: one that is suspended too, as with a taking. */
export const mayStopOwn = ({ made }: Own, stands: C.OwnFileStands): boolean => made !== null && stands !== "over";

// ---- who is told ----

/** The members active now who may see something of what stays out of a taking's file, each asked of as if in a session of
 *  theirs: those told already too, so that a download takes as long whether or not anybody was. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function whoIsTold(
  state: State,
  held: Held,
  { from, until }: { readonly from: Instant; readonly until: Instant },
): Promise<readonly Actor[]> {
  const members = state.given.activeMembers();
  const all = await Promise.all(members.map((member) => state.given.asMember(member)));
  const asked = members.flatMap((member, at) => {
    const ctx = all[at];
    return ctx == null ? [] : [{ member, sight: new Sight(state, ctx, held) }];
  });
  const found = whoMayHave(
    state,
    asked.map(({ sight }) => sight),
    from,
    until,
  );
  return asked.filter((_, at) => found.has(at)).map(({ member }) => member);
}
/** Writes that they are told, in the transaction that writes the download. Each is told once for a taking, and what they
 *  were told stays, whatever they may see later: what is in their file is asked at each download of it. */
export function tellThem(state: State, tx: Transaction, { taking, hold }: Held, members: readonly Actor[]): void {
  const at = state.instant();
  const year = new Date(state.given.clock.now()).getUTCFullYear();
  for (const member of members) {
    const [told] = runIn(tx, sql`SELECT 1 FROM ${OWN} WHERE taking = ${taking} AND member = ${member}`);
    if (told !== undefined) continue;
    const file = must(allocateId(tx, TAKING_ID, year, null), "the id of a member's own file");
    runIn(
      tx,
      sql`INSERT INTO ${OWN} (file, taking, hold, member, told_at, lock) VALUES (${file}, ${taking}, ${hold}, ${member}, ${at}, NULL)`,
    );
  }
}

// ---- what its member does ----

/** Writes one act on a member's own file, and answers its id. */
export function ownDeed(
  state: State,
  tx: Transaction,
  { file, held }: Own,
  did: OwnDid,
  part: number | null = null,
): string {
  const act = drawnAct(state);
  runIn(
    tx,
    sql`INSERT INTO ${OWN_DEED} (act, file, hold, did, at, part, digest) VALUES (${act}, ${file}, ${held.hold}, ${did}, ${state.instant()}, ${part}, NULL)`,
  );
  return act;
}

function ownShown(state: State, ctx: CallContext, own: Own, facts: Facts): C.OwnFile {
  const { stands, until } = ownStands(state, own, facts);
  const { file, toldAt, made, downloads, held } = own;
  return {
    file,
    hold: holdSeen(state, ctx, held.hold) === null ? null : held.hold,
    told: toldAt,
    made: made?.at ?? null,
    stands,
    until,
    downloads,
    may: { make: stands === "offered", stop: mayStopOwn(own, stands), download: stands === "ready" },
  };
}
const again = (state: State, ctx: CallContext, { file }: Own): Own =>
  ownFor(state, ctx, file) ?? must({ ok: false, code: "own_file_unknown" }, "a file just written");

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export async function makeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.makeMyLawyersFile>) {
  const judge = () => {
    const none = sessionRefused(ctx);
    if (none !== null) return refuse(none);
    const own = ownFor(state, ctx, args.file);
    return own === null ? refuse("own_file_unknown") : accept(own);
  };
  const first = judge();
  if (!first.ok) return first;
  const facts = await factsAnew(state, first.value.held);
  return state.transact(ctx, (tx) => {
    const one = judge();
    if (!one.ok) return one;
    const own = one.value;
    const { stands } = ownStands(state, own, facts);
    if (stands === "waiting" || stands === "ready") return refuse("own_file_made");
    if (stands !== "offered") return refuse("own_file_over");
    const lock = partLocks(state.given.randomness).lockOf(args.lock);
    if (lock === null) return refuse("part_lock_malformed");
    runIn(tx, sql`UPDATE ${OWN} SET lock = ${lock} WHERE file = ${own.file}`);
    ownDeed(state, tx, own, "made");
    return accept({ file: ownShown(state, ctx, again(state, ctx, own), facts) });
  });
}

/** What can't be told of the taking beside it hinders no stop. */
export async function stopOwnRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.stopMyLawyersFile>) {
  const none = sessionRefused(ctx);
  if (none !== null) return refuse(none);
  const first = ownFor(state, ctx, args.file);
  if (first === null) return refuse("own_file_unknown");
  const facts = await factsAnew(state, first.held);
  return state.transact(ctx, (tx) => {
    const own = ownFor(state, ctx, args.file);
    if (own === null) return refuse("own_file_unknown");
    if (!mayStopOwn(own, ownStands(state, own, { askerSeesIt: false, isReleased: false }).stands))
      return refuse("own_file_over");
    ownDeed(state, tx, own, "stopped");
    return accept({ file: ownShown(state, ctx, again(state, ctx, own), facts) });
  });
}

export async function myFilesRun(state: State, ctx: CallContext) {
  const none = sessionRefused(ctx);
  if (none !== null) return refuse(none);
  const files = await Promise.all(
    ownOf(state, ctx.caller).map(async (own) => ownShown(state, ctx, own, await factsAnew(state, own.held))),
  );
  return accept({ files });
}
