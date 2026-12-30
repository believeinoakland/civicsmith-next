// AI credentials and their runs: minting and revoking a credential for a member or the team, listing them, opening a
// credential's one run in a member's call, or for exploring in none, issuing its bearers, and reading and closing it.
import { projectStanding } from "@civicsmith/kernel-authority";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, type CallContext, call, type PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  AiCredential,
  AiCredentialId,
  BearerIssued,
  ContextAbsent,
  ExploringRuns,
  ForTeam,
  MemberNotActive,
  NotJoinedParticipant,
  QuestionsUnready,
  Run,
  RunAbsent,
  RunBearer,
  RunBearers,
  RunClosed,
  RunContext,
  RunCredentialEnded,
  RunId,
  TermMalformed,
} from "../contract.ts";
import * as args from "./args.ts";
import { awayFor } from "./away.ts";
import { type Credentials, DAY, exec } from "./credentials.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { aiCaller, aiCredentialNamed, aiCredentialOf, CREDENTIALS } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { digestOf, drawHex } from "./secrets.ts";
import { AI_CREDENTIALS, BEARERS, RUNS } from "./tables.ts";

const TEAM: ForTeam = "team";

/** The principal a row names: its member, or the team where it names none. */
const principalOf = (value: unknown): Actor | ForTeam => (value === null ? TEAM : (value as Actor));

// The record names the credential and its principal.
// canon:fpr392 — An AI credential acts for the principal it was minted for: a member or the team
// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
function credentialOf(row: Row): AiCredential {
  return {
    id: row.credential as AiCredentialId,
    principal: principalOf(row.principal),
    mintedBy: row.minted_by as Actor,
    scope: String(row.scope),
    expires: row.expires_at as Instant,
    revoked: row.revoked_at !== null,
  };
}

/** The context a run's row names. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export const contextOfRow = (row: Row): RunContext =>
  row.kind === "record" ? { kind: "record" } : ({ kind: row.kind, item: row.item } as RunContext);

/** The item a run's row keeps for a context: the empty text for the record, which names none. */
const itemOf = (context: RunContext): string => (context.kind === "record" ? "" : context.item);

function runOfRow(row: Row): Run {
  return {
    id: row.run as RunId,
    credential: row.credential as AiCredentialId,
    principal: principalOf(row.principal),
    context: contextOfRow(row),
    opened: row.opened_at as Instant,
    closed: (row.closed_at ?? null) as Instant | null,
  };
}

/** Whether a run over the context may be opened for the caller, a member in their own call, under a credential for the
 *  principal given. A project is asked of authority, a question of the registered check; one the caller cannot see
 *  answers as absent, and so does any project for the team, which sees none. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:388sqf — A run's context kind must match the item it names
async function contextOpen(
  cr: Credentials,
  ctx: CallContext,
  context: RunContext,
  principal: Actor | ForTeam,
): Promise<Outcome<true, ContextAbsent | NotJoinedParticipant | QuestionsUnready>> {
  if (context.kind === "record") return accept(true);
  if (context.kind === "question") {
    if (cr.questions === null) return refuse("questions_unready");
    return (await cr.questions(ctx, context.item)) === true ? accept(true) : refuse("context_absent");
  }
  // canon:m3rm3b — An AI credential minted for the team sees only the team-wide record, never a project's own thinking
  if (principal === TEAM) return refuse("context_absent");
  const standing = await call(cr.ops, ctx, projectStanding, { project: context.item });
  if (!standing.ok) {
    if (standing.code === "project_absent") return refuse("context_absent");
    throw new Error(`credentials: a project's standing was refused (${standing.code})`);
  }
  const { position } = standing.value;
  return position === "joined" || position === "owner" ? accept(true) : refuse("not_joined_participant");
}

/** Whether an AI credential may still be used: not revoked, within its term, and not from before its member's latest
 *  deactivation. Not for use inside a transaction. */
// canon:szpcqh — A member is never deleted
export function live(cr: Credentials, row: Row): boolean {
  if (row.revoked_at !== null || cr.past(row.expires_at)) return false;
  if (row.principal === null) return true;
  const principal = String(row.principal);
  return cr.stillActive(principal) && !cr.issuedBefore(principal, row.minted_at);
}

/** The credential the caller minted that a run may be opened under now, or `null`. Not for use inside a transaction. */
function openable(cr: Credentials, ctx: CallContext, credential: AiCredentialId): Row | null {
  const row = cr.one(
    sql`SELECT * FROM ${AI_CREDENTIALS} WHERE credential = ${credential} AND minted_by = ${ctx.caller}`,
  );
  return row !== null && live(cr, row) ? row : null;
}

/** How long a bearer lasts at most: longer than one segment of a run is worked, and no more. */
const BEARER_TERM = 3_600_000;

/** Issues a bearer of a run's credential, in the place of the one before it. */
// canon:fxhvg0 — A run is resumed only under the credential that opened it
function issueBearer(cr: Credentials, run: RunId): Outcome<BearerIssued, RunAbsent | RunClosed | RunCredentialEnded> {
  const held = cr.one(sql`SELECT credential, closed_at FROM ${RUNS} WHERE run = ${run}`);
  if (held === null) return refuse("run_absent");
  if (held.closed_at !== null) return refuse("run_closed");
  const credential = String(held.credential);
  const row = cr.one(sql`SELECT * FROM ${AI_CREDENTIALS} WHERE credential = ${credential}`);
  if (row === null || !live(cr, row)) return refuse("run_credential_ended");
  const bearer = `csa_${drawHex(cr.randomness, 32)}` as RunBearer;
  const hour = cr.ahead(BEARER_TERM);
  const term = row.expires_at as Instant;
  const ends = Date.parse(term) < Date.parse(hour) ? term : hour;
  return cr.write(aiCaller(credential), (tx) => {
    exec(
      tx,
      sql`INSERT INTO ${BEARERS} (credential, digest, ends_at) VALUES (${credential}, ${digestOf(bearer)}, ${ends})
        ON CONFLICT (credential) DO UPDATE SET digest = excluded.digest, ends_at = excluded.ends_at`,
    );
    return accept({ bearer, ends });
  });
}

/** Ends the live bearer of a run's credential, if there is one, in place of waiting for its hour. */
function endBearer(cr: Credentials, run: RunId): Outcome<true, RunAbsent> {
  const held = cr.one(sql`SELECT credential FROM ${RUNS} WHERE run = ${run}`);
  if (held === null) return refuse("run_absent");
  const credential = String(held.credential);
  return cr.write(aiCaller(credential), (tx) => {
    exec(tx, sql`DELETE FROM ${BEARERS} WHERE credential = ${credential}`);
    return accept(true);
  });
}

/** The issuer and ender of runs' bearers. */
export const bearersOf = (cr: Credentials): RunBearers =>
  Object.freeze({ issue: (run) => issueBearer(cr, run), end: (run) => endBearer(cr, run) });

/** The context in which the question of a run that explores is judged: that of the member it is for, away; or, for the
 *  team, the scheduler's. */
async function exploringContext(cr: Credentials, member: Actor | null): Promise<CallContext | null> {
  const admitted = await admitPackageCaller(cr.ops, member === null ? cr.scheduler : awayFor(cr, member));
  if (admitted.ok) return admitted.value;
  if (member !== null && !cr.stillActive(member)) return null;
  throw new Error(`credentials: no context to explore in was made (${admitted.code})`);
}

/** Opens a run that explores, with a credential of its own, for a member or the team, with no member's call. */
// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
async function openExploring(
  cr: Credentials,
  asked: Parameters<ExploringRuns["open"]>[0],
): Promise<Outcome<Run, MemberNotActive | TermMalformed | QuestionsUnready | ContextAbsent>> {
  if (!args.termKept(asked.days)) return refuse("term_malformed");
  const [principal, mintedBy] =
    "member" in asked.for ? [asked.for.member, asked.for.member] : [null, asked.for.switchedOnBy];
  // `mintedBy` is, for a member's own, that member: it covers both.
  if (!cr.stillActive(mintedBy)) return refuse("member_not_active");
  const ctx = await exploringContext(cr, principal);
  if (ctx === null) return refuse("member_not_active");
  if (!args.questionArg(asked.question).ok) return refuse("context_absent");
  if (cr.questions === null) return refuse("questions_unready");
  if ((await cr.questions(ctx, asked.question)) !== true) return refuse("context_absent");
  // The member may have been deactivated while the question was judged.
  if (!cr.stillActive(mintedBy)) return refuse("member_not_active");
  const credential = drawHex(cr.randomness, 8);
  const run = drawHex(cr.randomness, 8);
  return cr.write(CREDENTIALS, (tx) => {
    exec(
      tx,
      sql`INSERT INTO ${AI_CREDENTIALS} (credential, principal, minted_by, scope, minted_at, expires_at)
        VALUES (${credential}, ${principal}, ${mintedBy}, 'exploring', ${cr.now()}, ${cr.ahead(asked.days * DAY)})`,
    );
    const opened = exec(
      tx,
      sql`INSERT INTO ${RUNS} (run, credential, principal, kind, item, opened_at) VALUES (${run}, ${credential},
        ${principal}, 'question', ${asked.question}, ${cr.now()}) RETURNING *`,
    );
    return accept(runOfRow(opened[0] as Row));
  });
}

/** What the one run of the AI credential that acts under a name is over, or `null` where there is none. */
export function subjectOfRun(cr: Credentials, caller: string): RunContext | null {
  const credential = aiCredentialNamed(caller);
  if (credential === null) return null;
  const row = cr.one(sql`SELECT kind, item FROM ${RUNS} WHERE credential = ${credential}`);
  return row === null ? null : contextOfRow(row);
}

/** What opens the runs that explore. */
export const exploringOf = (cr: Credentials): ExploringRuns =>
  Object.freeze({ open: (asked) => openExploring(cr, asked) });

/** A run the caller may read and drive: its principal's own session, or the credential that opened it. A run whose
 *  principal is the team has no member's session for its principal, so only its credential drives it. */
// canon:r5nsz0 — A run is driven and closed only by its principal
// canon:fxhvg0 — A run is resumed only under the credential that opened it
function ownRun(cr: Credentials, ctx: CallContext, run: RunId): Outcome<Row, RunAbsent> {
  const row = cr.one(sql`SELECT * FROM ${RUNS} WHERE run = ${run}`);
  if (row === null) return refuse("run_absent");
  const credential = aiCredentialOf(ctx);
  if (ctx.class === "assistant" && credential !== null && row.credential === credential) return accept(row);
  if (ctx.class === "interface" && ctx.session !== null && row.principal !== null && row.principal === ctx.caller)
    return accept(row);
  return refuse("run_absent");
}

export function provideAi(cr: Credentials, ops: PackageOps): Unprovided | null {
  return (
    // canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
    // canon:2rav70 — Mint an AI credential
    provide(ops, H.mintAiCredential, args.mintArgs, (ctx, { principal, scope, days }) => {
      const session = principal === "team" ? cr.administrator(ctx) : cr.session(ctx);
      if (!session.ok) return session;
      const id = drawHex(cr.randomness, 8) as AiCredentialId;
      return cr.write(ctx.caller, (tx) => {
        const row = exec(
          tx,
          sql`INSERT INTO ${AI_CREDENTIALS} (credential, principal, minted_by, scope, minted_at, expires_at)
            VALUES (${id}, ${principal === "team" ? null : ctx.caller}, ${ctx.caller}, ${scope},
            ${cr.now()}, ${cr.ahead(days * DAY)}) RETURNING *`,
        )[0] as Row;
        return accept(credentialOf(row));
      });
    }) ??
    provide(ops, H.revokeAiCredential, args.credentialArg, (ctx, { credential }) => {
      const session = cr.session(ctx);
      if (!session.ok) return session;
      const row = cr.one(sql`SELECT * FROM ${AI_CREDENTIALS} WHERE credential = ${credential}`);
      const own = row !== null && (row.minted_by === ctx.caller || (row.principal === null && ctx.sight.administers));
      if (row === null || !own) return refuse("ai_credential_absent");
      if (row.revoked_at !== null) return accept(credentialOf(row));
      return cr.write(ctx.caller, (tx) => {
        const revoked = exec(
          tx,
          sql`UPDATE ${AI_CREDENTIALS} SET revoked_by = ${ctx.caller}, revoked_at = ${cr.now()}
            WHERE credential = ${credential} RETURNING *`,
        );
        return accept(credentialOf(revoked[0] as Row));
      });
    }) ??
    provide(ops, H.aiCredentials, args.noArgs, (ctx) => {
      const session = cr.session(ctx);
      if (!session.ok) return session;
      const team = ctx.sight.administers ? 1 : 0;
      const rows = cr.rows(
        sql`SELECT * FROM ${AI_CREDENTIALS} WHERE minted_by = ${ctx.caller} OR (principal IS NULL AND ${team} = 1)
          ORDER BY minted_at, credential`,
      );
      return accept(rows.map(credentialOf));
    }) ??
    // canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
    provide(ops, H.openRun, args.openRunArgs, async (ctx, { credential, context }) => {
      const session = cr.session(ctx);
      if (!session.ok) return session;
      const minted = openable(cr, ctx, credential);
      if (minted === null) return refuse("ai_credential_absent");
      const open = await contextOpen(cr, ctx, context, principalOf(minted.principal));
      if (!open.ok) return open;
      // The credential may have been revoked, or its member deactivated, while the context was judged.
      if (openable(cr, ctx, credential) === null) return refuse("ai_credential_absent");
      const run = drawHex(cr.randomness, 8) as RunId;
      return cr.write(ctx.caller, (tx) => {
        // The credential may have been given its run while the context was judged, so the table, which holds one run
        // to a credential, decides.
        const opened = exec(
          tx,
          sql`INSERT INTO ${RUNS} (run, credential, principal, kind, item, opened_at) VALUES (${run}, ${credential},
            ${minted.principal ?? null}, ${context.kind}, ${itemOf(context)}, ${cr.now()})
            ON CONFLICT (credential) DO NOTHING RETURNING *`,
        )[0];
        return opened === undefined ? refuse("ai_credential_used") : accept(runOfRow(opened));
      });
    }) ??
    // canon:fxhvg0 — A run is resumed only under the credential that opened it
    provide(ops, H.runOf, args.runArg, (ctx, { run }) => {
      const row = ownRun(cr, ctx, run);
      return row.ok ? accept(runOfRow(row.value)) : row;
    }) ??
    // canon:r5nsz0 — A run is driven and closed only by its principal
    provide(ops, H.closeRun, args.runArg, (ctx, { run }) => {
      const row = ownRun(cr, ctx, run);
      if (!row.ok) return row;
      if (row.value.closed_at !== null) return refuse("run_closed");
      return cr.write(ctx.caller, (tx) => {
        const closed = exec(tx, sql`UPDATE ${RUNS} SET closed_at = ${cr.now()} WHERE run = ${run} RETURNING *`);
        return accept(runOfRow(closed[0] as Row));
      });
    })
  );
}
