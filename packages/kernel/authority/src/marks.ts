// What a project declares of itself: whether it is a counsel matter, its kinds of work, and the team's stake in its
// matter. Each change is one entry, never rewritten, and the latest of its kind governs.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AuthorityRoot,
  KindOfWork,
  ProjectId,
  ProjectMarks,
  Remark,
  Stake,
  StakeCopied,
  StakeCopiedRegistered,
  StakeReader,
  StakeWatcher,
  StakeWatcherRegistered,
} from "../contract.ts";
import * as args from "./args.ts";
import { Authority, add } from "./authority.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { accept, refuse } from "./outcome.ts";
import { inFull, projectRow, seenBy, standingOf } from "./seen.ts";
import { MARKS } from "./tables.ts";
import { kindsOf } from "./values.ts";
import { wordsIn } from "./words.ts";

type Kind = "counsel_matter" | "kinds_of_work" | "stake";

/** The latest value of a mark, as it is kept, or `null` when none was ever set. */
const latest = (auth: Authority, project: string, kind: Kind): Row | null =>
  auth.one(
    sql`SELECT value, at FROM ${MARKS} WHERE project = ${project} AND kind = ${kind}
      ORDER BY coalesce(place, write_order) DESC LIMIT 1`,
  );

/** Whether a project is marked a counsel matter. Any value kept but the one that lifts the mark reads as marked. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export function isCounselMatter(auth: Authority, project: string): boolean {
  const row = latest(auth, project, "counsel_matter");
  return row !== null && row.value !== "no";
}

const kindsIn = (value: unknown): readonly KindOfWork[] =>
  kindsOf(typeof value === "string" ? (JSON.parse(value) as unknown) : []) ?? [];

const kindsNow = (auth: Authority, project: string): readonly KindOfWork[] =>
  kindsIn(latest(auth, project, "kinds_of_work")?.value);

const stakeNow = (auth: Authority, project: string): Stake | null =>
  (latest(auth, project, "stake")?.value ?? null) as Stake | null;

// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export function stakeReader(root: AuthorityRoot): StakeReader {
  const auth = Authority.of(root);
  return (project) => {
    if (projectRow(auth, project) === null) return null;
    const row = latest(auth, project, "stake");
    return { stake: (row?.value ?? null) as Stake | null, since: (row?.at ?? null) as Instant | null };
  };
}

export function registerStakeWatcher(
  root: AuthorityRoot,
  watcher: StakeWatcher,
): Outcome<true, StakeWatcherRegistered> {
  const auth = Authority.of(root);
  if (auth.stakes !== null) return refuse("stake_watcher_registered");
  auth.stakes = watcher;
  return accept(true);
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function registerStakeCopied(
  root: AuthorityRoot,
  name: string,
  empty: StakeCopied,
): Outcome<true, StakeCopiedRegistered> {
  const { stakeCopies } = Authority.of(root);
  if (stakeCopies.has(name)) return refuse("stake_copied_registered");
  stakeCopies.set(name, empty);
  return accept(true);
}

/** Tells the watcher, if one is registered, that a project's stake changed. What it fails at is its own to make
 *  good. */
export async function tellStake(auth: Authority, project: ProjectId): Promise<void> {
  try {
    await auth.stakes?.(project);
  } catch {
    // The stake is declared either way, and the watcher compares it again in its own time.
  }
}

function record(
  auth: Authority,
  tx: Transaction,
  project: string,
  kind: Kind,
  value: string | null,
  by: Actor,
  reason: Remark | null = null,
): void {
  add(tx, MARKS, { project, entry: auth.entry(), kind, value, reason, by, at: auth.now() });
}

/** Marks a project a counsel matter, or lifts the mark. */
export const markCounsel = (
  auth: Authority,
  tx: Transaction,
  project: string,
  counselMatter: boolean,
  by: Actor,
  reason: Remark,
): void => record(auth, tx, project, "counsel_matter", counselMatter ? "yes" : "no", by, reason);

function entryOf(row: Row): ProjectMarks["history"][number] {
  const by = row.by as Actor;
  const at = row.at as Instant;
  switch (row.kind) {
    case "counsel_matter":
      return {
        kind: "counsel_matter",
        counselMatter: row.value !== "no",
        by,
        at,
        reason: (row.reason ?? null) as Remark | null,
        words: wordsIn("mark", String(row.entry), row.reason, row.place) ?? "expunged",
      };
    case "kinds_of_work":
      return { kind: "kinds_of_work", kinds: kindsIn(row.value), by, at };
    default:
      return {
        kind: "stake",
        stake: (row.value ?? null) as Stake | null,
        by,
        at,
        words: wordsIn("mark", String(row.entry), row.value, row.place),
      };
  }
}

const marksOf = (auth: Authority, project: ProjectId): ProjectMarks => ({
  project,
  counselMatter: isCounselMatter(auth, project),
  kinds: kindsNow(auth, project),
  stake: stakeNow(auth, project),
  history: auth
    .rows(sql`SELECT * FROM ${MARKS} WHERE project = ${project} ORDER BY coalesce(place, write_order)`)
    .map(entryOf),
});

/** An assistant's look at the marks: only of the project its sight holds. */
// canon:86wenk — An AI credential sees no more than the one it acts for
const inRun = (ctx: CallContext, project: ProjectId): boolean =>
  ctx.sight.projects !== "all" && ctx.sight.projects.includes(project);

export function provideMarks(auth: Authority, pkg: PackageOps): Unprovided | null {
  const joined = standingOf(auth, "joined", null);
  const working = standingOf(auth, "joined", "contribute");
  const owner = standingOf(auth, "owner", null);
  return (
    // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
    // canon:cpep47 — Administrators and the founder see every discoverable project in full
    provide(
      pkg,
      H.setCounselMatter,
      args.counselArgs,
      (ctx, { project, counselMatter, reason }) => {
        const standing = joined.judge(ctx, project);
        if (!standing.ok) return standing;
        // canon:a1sssq — An invited member sees the skeleton; a joined one works
        if (!counselMatter) {
          const held = auth.holds(standing.value.session, "contribute");
          if (!held.ok) return held;
        }
        if (isCounselMatter(auth, project) === counselMatter) return refuse("mark_unchanged");
        if (counselMatter && standing.value.seen.project.sight !== "hidden") return refuse("project_discoverable");
        const by = standing.value.session.member.member;
        return auth.write(by, (tx) => {
          markCounsel(auth, tx, project, counselMatter, by, reason);
          return accept({ project, counselMatter });
        });
      },
      joined.check,
    ) ??
    // canon:6cqbcc — Declare the project's kind of work
    provide(
      pkg,
      H.declareKindsOfWork,
      args.kindsArgs,
      (ctx, { project, kinds }) => {
        const standing = owner.judge(ctx, project);
        if (!standing.ok) return standing;
        const value = JSON.stringify(kinds);
        if (JSON.stringify(kindsNow(auth, project)) === value) return refuse("mark_unchanged");
        const by = standing.value.session.member.member;
        return auth.write(by, (tx) => {
          record(auth, tx, project, "kinds_of_work", value, by);
          return accept({ project, kinds });
        });
      },
      owner.check,
    ) ??
    // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
    provide(
      pkg,
      H.declareStake,
      args.stakeArgs,
      async (ctx, { project, stake }) => {
        const standing = working.judge(ctx, project);
        if (!standing.ok) return standing;
        if (stakeNow(auth, project) === stake) return refuse("mark_unchanged");
        const by = standing.value.session.member.member;
        const declared = auth.write(by, (tx) => {
          record(auth, tx, project, "stake", stake, by);
          return accept({ project, stake });
        });
        if (declared.ok) await tellStake(auth, project);
        return declared;
      },
      working.check,
    ) ??
    // canon:7cvd5p — The skeleton excludes the project's own content and participants
    // canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
    provide(pkg, H.projectMarks, args.projectArg, (ctx, { project }) => {
      if (ctx.class === "assistant")
        return inRun(ctx, project) ? accept(marksOf(auth, project)) : refuse("project_absent");
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const member = session.value.member;
      const seen = seenBy(auth, member, project);
      if (seen === null) return refuse("project_absent");
      if (inFull(member, seen)) return accept(marksOf(auth, project));
      return refuse(seen.position === "invited" ? "not_joined" : "not_a_participant");
    })
  );
}
