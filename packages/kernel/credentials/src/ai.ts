// AI credentials and their runs: minting and revoking a credential for a member or the team, listing them, and opening,
// reading and closing a run under one.
import { projectStanding } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  AiCredential,
  AiCredentialId,
  AiSecret,
  ContextAbsent,
  ForTeam,
  NotJoinedParticipant,
  ProjectContext,
  Run,
  RunAbsent,
  RunContext,
  RunId,
} from "../contract.ts";
import * as args from "./args.ts";
import { type Credentials, DAY, exec } from "./credentials.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { aiCredentialOf } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { digestOf, drawHex } from "./secrets.ts";
import { AI_CREDENTIALS, RUNS } from "./tables.ts";

const TEAM: ForTeam = "team";

/** The principal a row names: its member, or the team where it names none. */
const principalOf = (value: unknown): Actor | ForTeam => (value === null ? TEAM : (value as Actor));

// The record names the credential and its principal, never its secret or the secret's digest.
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

function runOfRow(row: Row): Run {
  const context = { kind: row.kind, item: row.item } as RunContext;
  return {
    id: row.run as RunId,
    credential: row.credential as AiCredentialId,
    principal: principalOf(row.principal),
    context,
    opened: row.opened_at as Instant,
    closed: (row.closed_at ?? null) as Instant | null,
  };
}

/** Whether a project's run may be opened for the principal the assistant's credential acts for, asked of authority with
 *  the call's own context, whose sight is the principal's. A project the principal cannot see answers as absent. */
// canon:4d7cme — A run names its context, a question or a project
// canon:86wenk — An AI credential sees no more than the one it acts for
async function projectOpen(
  cr: Credentials,
  ctx: CallContext,
  context: ProjectContext,
): Promise<Outcome<true, ContextAbsent | NotJoinedParticipant>> {
  const standing = await call(cr.ops, ctx, projectStanding, { project: context.item });
  if (!standing.ok) {
    if (standing.code === "project_absent") return refuse("context_absent");
    throw new Error(`credentials: a project's standing was refused (${standing.code})`);
  }
  const { position } = standing.value;
  return position === "joined" || position === "owner" ? accept(true) : refuse("not_joined_participant");
}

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
      const secret = `csa_${drawHex(cr.randomness, 32)}` as AiSecret;
      return cr.write(ctx.caller, (tx) => {
        const row = exec(
          tx,
          sql`INSERT INTO ${AI_CREDENTIALS} (credential, digest, principal, minted_by, scope, minted_at, expires_at)
            VALUES (${id}, ${digestOf(secret)}, ${principal === "team" ? null : ctx.caller}, ${ctx.caller}, ${scope},
            ${cr.now()}, ${cr.ahead(days * DAY)}) RETURNING *`,
        )[0] as Row;
        return accept({ credential: credentialOf(row), secret });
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
    // canon:4d7cme — A run names its context, a question or a project
    // canon:388sqf — A run's context kind must match the item it names
    provide(ops, H.openRun, args.contextArg, async (ctx, { context }) => {
      const credential = aiCredentialOf(ctx);
      const minted =
        credential === null
          ? null
          : cr.one(sql`SELECT principal FROM ${AI_CREDENTIALS} WHERE credential = ${credential}`);
      if (credential === null || minted === null)
        throw new Error("credentials: a run was opened under no AI credential");
      if (context.kind === "project") {
        const open = await projectOpen(cr, ctx, context);
        if (!open.ok) return open;
      }
      const run = drawHex(cr.randomness, 8) as RunId;
      return cr.write(ctx.caller, (tx) => {
        const opened = exec(
          tx,
          sql`INSERT INTO ${RUNS} (run, credential, principal, kind, item, opened_at) VALUES (${run}, ${credential},
            ${minted.principal ?? null}, ${context.kind}, ${context.item as Id<string>}, ${cr.now()}) RETURNING *`,
        );
        return accept(runOfRow(opened[0] as Row));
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
