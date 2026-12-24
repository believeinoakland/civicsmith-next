// Expunging what members wrote beside their acts: the reasons and comments. Only the words go. Each row that held them is
// removed through the store, which leaves the tombstone, and written again without them, so the act, who did it and when
// stay.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type OneBundle,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
  type WholeStore,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import * as args from "./args.ts";
import { Authority, add, exec, type Session } from "./authority.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { tellStake } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import { everAsked } from "./participation.ts";
import { historyRead } from "./projects.ts";
import { inFull, seenBy } from "./seen.ts";
import {
  HISTORY,
  MARKS,
  MEMBER_EVENTS,
  OWNER_VOTES,
  PARTICIPANTS,
  REMOVAL_VOTES,
  REQUESTS,
  UNDER_HOLD,
} from "./tables.ts";
import { placeOf } from "./words.ts";

/** A row whose words are to go: its table, its key, and how it is written again without them. */
type Held = {
  readonly table: TableDeclaration;
  readonly key: Row;
  readonly again: (tx: Transaction) => void;
};

/** What an expunging found: the rows, and the project whose stake may have changed with them. */
type Found = { readonly held: readonly Held[]; readonly stakeOf: C.ProjectId | null };

/** An entry of an append-only table, added again at the place it had. */
const entry = (table: TableDeclaration, key: readonly string[], row: Row, without: Row): Held => ({
  table,
  key: Object.fromEntries(key.map((column) => [column, row[column] ?? null])),
  again: (tx) => {
    const { write_order: order = null, ...kept } = row;
    add(tx, table, { ...kept, ...without, place: row.place ?? order });
  },
});

/** A request to join, without its comment or without its answer's. */
const requestHeld = (row: Row, place: "request" | "answer"): Held => {
  const isAnswer = place === "answer";
  return {
    table: REQUESTS,
    key: { request: row.request ?? null },
    again: (tx) =>
      void exec(
        tx,
        sql`INSERT INTO ${REQUESTS} (request, project, member, comment, at, state, answered_by, answer_comment, closed_at,
          seq, comment_gone, answer_gone) VALUES (${row.request ?? null}, ${row.project ?? null}, ${row.member ?? null},
          ${isAnswer ? (row.comment ?? null) : null}, ${row.at ?? null}, ${row.state ?? null}, ${row.answered_by ?? null},
          ${isAnswer ? null : (row.answer_comment ?? null)}, ${row.closed_at ?? null}, ${row.seq ?? null},
          ${isAnswer ? (row.comment_gone ?? null) : 1}, ${isAnswer ? 1 : (row.answer_gone ?? null)})`,
      ),
  };
};

/** A participant, without the comment on their request to leave, which stands. */
const leavingHeld = (row: Row): Held => ({
  table: PARTICIPANTS,
  key: { project: row.project ?? null, member: row.member ?? null },
  again: (tx) =>
    void exec(
      tx,
      sql`INSERT INTO ${PARTICIPANTS} (project, member, state, owner, invited_by, at, joined_at, leave_at)
        VALUES (${row.project ?? null}, ${row.member ?? null}, ${row.state ?? null}, ${row.owner ?? null},
        ${row.invited_by ?? null}, ${row.at ?? null}, ${row.joined_at ?? null}, ${row.leave_at ?? null})`,
    ),
});

/** A vote on an owner, still open, without its reason. */
const ownerVoteHeld = (row: Row): Held => ({
  table: OWNER_VOTES,
  key: {
    project: row.project ?? null,
    kind: row.kind ?? null,
    target: row.target ?? null,
    voter: row.voter ?? null,
  },
  again: (tx) =>
    void exec(
      tx,
      sql`INSERT INTO ${OWNER_VOTES} (project, kind, target, voter, at, seq) VALUES (${row.project ?? null},
        ${row.kind ?? null}, ${row.target ?? null}, ${row.voter ?? null}, ${row.at ?? null}, ${row.seq ?? null})`,
    ),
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

/** The words of one name, where they are held and the member may read them; else none. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function named(auth: Authority, { member }: Session, project: C.ProjectId, words: string): Found | null {
  const at = placeOf(words);
  const seen = seenBy(auth, member, project);
  if (at === null) return null;
  const only = (held: Held, stakeOf: Found["stakeOf"] = null): Found => ({ held: [held], stakeOf });
  if (at.place === "request" || at.place === "answer") {
    const row = auth.one(sql`SELECT * FROM ${REQUESTS} WHERE request = ${at.entry} AND project = ${project}`);
    const reads =
      row?.member === member.member || seen?.position === "owner" || (seen !== null && member.administrator);
    const held = at.place === "answer" ? row?.answer_comment : row?.comment;
    return row === null || !reads || (held ?? null) === null ? null : only(requestHeld(row, at.place));
  }
  if (seen === null) return null;
  if (at.place === "leave") {
    const row = auth.one(
      sql`SELECT * FROM ${PARTICIPANTS} WHERE project = ${project} AND leave_entry = ${at.entry}
        AND leave_comment IS NOT NULL`,
    );
    return row === null || (seen.position !== "owner" && row.member !== member.member) ? null : only(leavingHeld(row));
  }
  if (at.place === "mark") {
    const row = auth.one(sql`SELECT * FROM ${MARKS} WHERE project = ${project} AND entry = ${at.entry}`);
    if (row === null || !inFull(member, seen)) return null;
    const isStake = row.kind === "stake";
    if ((isStake ? row.value : row.reason) === null) return null;
    const without = isStake ? { value: null } : { reason: null };
    return only(entry(MARKS, ["project", "entry"], row, without), isStake ? project : null);
  }
  const row = auth.one(
    sql`SELECT * FROM ${HISTORY} WHERE project = ${project} AND entry = ${at.entry} AND reason IS NOT NULL`,
  );
  const reads = historyRead(member, seen);
  if (row === null || reads === "none" || (reads === "sight" && row.kind !== "sight_set")) return null;
  return only(entry(HISTORY, ["project", "entry"], row, { reason: null }));
}

/** The rows that hold the words of an item, or why the caller may not have them removed. */
function find(
  auth: Authority,
  session: Session,
  item: C.WordsItem,
): Outcome<Found, C.ProjectAbsent | C.NotAnOwner | C.NotAnAdministrator | C.MemberAbsent | C.NothingToExpunge> {
  const { member } = session;
  let found: Found | null;
  if ("member" in item) {
    if (!member.administrator) return refuse("not_an_administrator");
    if (auth.member(item.member) === null) return refuse("member_absent");
    // What was set for a member is kept where the other events keep a reason, and is no member's words.
    const events = auth.rows(
      sql`SELECT * FROM ${MEMBER_EVENTS} WHERE member = ${item.member} AND reason IS NOT NULL
        AND event <> 'capabilities_set'`,
    );
    const votes = auth.rows(sql`SELECT * FROM ${REMOVAL_VOTES} WHERE target = ${item.member} AND reason <> ''`);
    found = {
      held: [
        ...events.map((row) => entry(MEMBER_EVENTS, ["entry"], row, { reason: null })),
        ...votes.map(removalVoteHeld),
      ],
      stakeOf: null,
    };
  } else {
    const seen = seenBy(auth, member, item.project);
    if (seen === null && !everAsked(auth, item.project, member.member)) return refuse("project_absent");
    if ("words" in item) found = named(auth, session, item.project, item.words);
    else if (seen?.position !== "owner") return refuse("not_an_owner");
    else {
      const votes = auth.rows(
        sql`SELECT * FROM ${OWNER_VOTES} WHERE project = ${item.project} AND target = ${item.votesOn}
          AND reason IS NOT NULL`,
      );
      found = { held: votes.map(ownerVoteHeld), stakeOf: null };
    }
  }
  return found === null || found.held.length === 0 ? refuse("nothing_to_expunge") : accept(found);
}

const says = (text: string): boolean => text.trim() !== "";

/** Whether the ground names the order or the demand it rests on, of a kind an active profile lists. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(auth: Authority, ground: ExpungeGround): "ground_incomplete" | C.DemandKindUnlisted | null {
  if (ground.ground === "court_order") return says(ground.order) ? null : "ground_incomplete";
  if (ground.ground !== "lawful_demand") return null;
  if (!says(ground.demandKind) || !says(ground.demand)) return "ground_incomplete";
  return auth.demandKnown?.(ground.demandKind) === true ? null : "demand_kind_unlisted";
}

/** Keeps that an act went on under a hold, for the feed below. */
function noteHold(
  auth: Authority,
  tx: Transaction,
  {
    project,
    ground,
    by,
    stands,
  }: {
    readonly project: string | null;
    readonly ground: ExpungeGround;
    readonly by: Actor;
    readonly stands: true | null;
  },
): void {
  const last = auth.one(sql`SELECT max(position) AS position FROM ${UNDER_HOLD}`);
  add(tx, UNDER_HOLD, {
    position: Math.max(Number(last?.position ?? 0) + 1, auth.clock.now()),
    project,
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
export const provideExpunging = (auth: Authority, pkg: PackageOps): Unprovided | null =>
  provide(pkg, H.expungeWords, args.expungeArgs, async (ctx, { item, ground }) => {
    const project = "project" in item ? item.project : null;
    const over: WholeStore | OneBundle = project === null ? { form: "whole" } : { form: "bundle", bundle: project };
    const done = await askHold(auth.store, over, (hold) => {
      // Everything is judged in the turn that writes, since asking for the hold waits.
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const holds = auth.holds(session.value, "contribute");
      if (!holds.ok) return holds;
      const found = find(auth, session.value, item);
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
          if (!gone.ok) throw new Error(`authority: an expunging judged allowed was refused (${gone.code})`);
          again(tx);
        }
        if (stands !== false) noteHold(auth, tx, { project, ground, by, stands });
        return accept(found.value.stakeOf);
      });
    });
    if (!done.ok) return done;
    if (done.value !== null) await tellStake(auth, done.value);
    return accept({ expunged: true });
  });

// The most entries one page of the feed holds.
const PAGE_MAX = 200;

export const authorityWordsExpungedUnderHold: typeof C.authorityWordsExpungedUnderHold = (root, after, limit) => {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError("authority: a page holds one entry at least");
  const expunged = Authority.of(root)
    .rows(
      sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${Math.min(limit, PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.WordsExpungedPosition,
      project: row.project as Id<string> | null,
      ground: String(row.ground) as ExpungeGround["ground"],
      by: row.by as Actor,
      at: row.at as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
