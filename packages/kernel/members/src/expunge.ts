// Expunging what was written about a member: the reasons for each change of their status and for each vote to remove them as
// an administrator. Only the words go. Each row that held them is removed through the store, which leaves the tombstone,
// and written again without them, so the act, who did it and when stay.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { openVotes } from "./administrators.ts";
import * as args from "./args.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { accept, refuse } from "./outcome.ts";
import { add, exec, Members, type Session } from "./state.ts";
import { MEMBER_EVENTS, REMOVAL_VOTES, UNDER_HOLD } from "./tables.ts";

/** A row whose words are to go: its table, its key, and how it is written again without them. */
type Held = {
  readonly table: TableDeclaration;
  readonly key: Row;
  readonly again: (tx: Transaction) => void;
};

/** An entry of an append-only table, added again at the place it had. */
const entry = (table: TableDeclaration, key: readonly string[], row: Row, without: Row): Held => ({
  table,
  key: Object.fromEntries(key.map((column) => [column, row[column] ?? null])),
  again: (tx) => {
    const { write_order: order = null, ...kept } = row;
    add(tx, table, { ...kept, ...without, place: row.place ?? order });
  },
});

/** A vote to remove an administrator, its reason kept empty, since the table takes no other sign that it is gone. */
const removalVoteHeld = (row: Row): Held => ({
  table: REMOVAL_VOTES,
  key: { vote: row.vote ?? null },
  again: (tx) =>
    void exec(
      tx,
      sql`INSERT INTO ${REMOVAL_VOTES} (vote, target, voter, reason, at, open, seq) VALUES (${row.vote ?? null},
        ${row.target ?? null}, ${row.voter ?? null}, '', ${row.at ?? null}, ${row.open ?? null}, ${row.seq ?? null})`,
    ),
});

/** What an expunging found: the rows to empty, and whether the reasons of an open vote stay beside them. */
type Found = { readonly held: readonly Held[]; readonly waiting: boolean };

/** The rows that hold the words written about a member, or why the caller may not have them removed. The reasons of a vote
 *  on them that is open are none of these, whoever asks, that of a voter who administers no more among them. */
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
function find(
  auth: Members,
  { member: caller }: Session,
  member: Actor,
): Outcome<Found, C.NotAnAdministrator | C.MemberAbsent | C.RemovalVoteOpen | C.NothingToExpunge> {
  if (!caller.administrator) return refuse("not_an_administrator");
  if (auth.member(member) === null) return refuse("member_absent");
  // What was set for a member is kept where the other events keep a reason, and is no member's words.
  const events = auth.rows(
    sql`SELECT * FROM ${MEMBER_EVENTS} WHERE member = ${member} AND reason IS NOT NULL
      AND event <> 'capabilities_set'`,
  );
  const votes = auth.rows(sql`SELECT * FROM ${REMOVAL_VOTES} WHERE target = ${member} AND reason <> ''`);
  const isOpen = openVotes(auth, member).length > 0;
  const over = votes.filter((row) => !isOpen || Number(row.open) === 0);
  const waiting = over.length < votes.length;
  const held = [
    ...events.map((row) => entry(MEMBER_EVENTS, ["entry"], row, { reason: null })),
    ...over.map(removalVoteHeld),
  ];
  return held.length === 0 ? refuse(waiting ? "removal_vote_open" : "nothing_to_expunge") : accept({ held, waiting });
}

const says = (text: string): boolean => text.trim() !== "";

/** Whether the ground names the order or the demand it rests on, of a kind an active profile lists. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function groundRefused(auth: Members, ground: ExpungeGround): "ground_incomplete" | C.DemandKindUnlisted | null {
  if (ground.ground === "court_order") return says(ground.order) ? null : "ground_incomplete";
  if (ground.ground !== "lawful_demand") return null;
  if (!says(ground.demandKind) || !says(ground.demand)) return "ground_incomplete";
  return auth.demandKnown?.(ground.demandKind) === true ? null : "demand_kind_unlisted";
}

/** Keeps that an act went on under a hold, for the feed below. */
function noteHold(
  auth: Members,
  tx: Transaction,
  {
    ground,
    by,
    stands,
  }: {
    readonly ground: ExpungeGround;
    readonly by: Actor;
    readonly stands: true | null;
  },
): void {
  const last = auth.one(sql`SELECT max(position) AS position FROM ${UNDER_HOLD}`);
  add(tx, UNDER_HOLD, {
    position: Math.max(Number(last?.position ?? 0) + 1, auth.clock.now()),
    ground: ground.ground,
    by,
    at: auth.now(),
    hold: stands === null ? "unknown" : "in_place",
  });
}

// canon:2fvj3r — Expunging
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const provideExpunging = (auth: Members, pkg: PackageOps): Unprovided | null =>
  provide(pkg, H.expungeMemberWords, args.expungeArgs, (ctx, { member, ground }) =>
    askHold(auth.store, { form: "whole" }, (hold) => {
      // Everything is judged in the turn that writes, since asking for the hold waits.
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const holds = auth.holds(session.value, "contribute");
      if (!holds.ok) return holds;
      const found = find(auth, session.value, member);
      if (!found.ok) return found;
      const refused = groundRefused(auth, ground);
      if (refused !== null) return refuse(refused);
      const { stands } = hold;
      if (ground.ground === "confidential" && stands !== false)
        return refuse(stands === null ? "hold_unknown" : "hold_in_place");
      const by = session.value.member.member;
      return auth.write(by, (tx) => {
        for (const { table, key, again } of found.value.held) {
          const gone = expunge(tx, table, key, ground, by, hold);
          if (!gone.ok) throw new Error(`members: an expunging judged allowed was refused (${gone.code})`);
          again(tx);
        }
        if (stands !== false) noteHold(auth, tx, { ground, by, stands });
        return accept({ expunged: true as const, waiting: found.value.waiting });
      });
    }),
  );

// The most entries one page of the feed holds.
const PAGE_MAX = 200;

export const memberWordsExpungedUnderHold: typeof C.memberWordsExpungedUnderHold = (root, after, limit) => {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError("members: a page holds one entry at least");
  const expunged = Members.of(root)
    .rows(
      sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${Math.min(limit, PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.MemberWordsExpungedPosition,
      ground: String(row.ground) as ExpungeGround["ground"],
      by: row.by as Actor,
      at: row.at as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
