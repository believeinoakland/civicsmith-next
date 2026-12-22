// The privacy checks in force for some work, and those a team wrote with what its administrators recorded of each AI.
import type { NotAnAdministrator, NotASession, ProjectId } from "@civicsmith/kernel-authority";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { catalogNow } from "./catalog.ts";
import { accept, refuse } from "./outcome.ts";
import { maySet, notAdministrator, TEAM } from "./owners.ts";
import { placeOf, putChange } from "./settings.ts";
import { said } from "./shapes.ts";
import { type AiState, json, type Put } from "./state.ts";
import { MEMBER_SETTING, PROJECT_SETTING, TEAM_CHECK, TEAM_CHECK_ANSWER, TEAM_SETTING } from "./tables.ts";
import { CHECKS, WORDS_MAX } from "./words.ts";

type Answer<T, Code extends string> = Promise<Outcome<T, Code>>;
type Admin = NotASession | NotAnAdministrator;

// ---- what is required ----

/** Whether a level requires a check and, where it does, whether stated exceptions are enough for it: `null` where it
 *  does not. */
function requiredAt(state: AiState, of: C.AccountOwner, check: C.CheckId): boolean | null {
  const { table, owner } = placeOf(of);
  const row = state.row(sql`SELECT value FROM ${table} WHERE owner = ${owner} AND name = ${check}`);
  return row === null ? null : json<{ readonly acceptsExceptions: boolean }>(row.value).acceptsExceptions;
}

function putRequired(
  state: AiState,
  put: Put,
  of: C.AccountOwner,
  check: C.CheckId,
  acceptsExceptions: boolean | null,
  by: Actor,
): void {
  const { table, owner } = placeOf(of);
  put(
    acceptsExceptions === null
      ? sql`DELETE FROM ${table} WHERE owner = ${owner} AND name = ${check}`
      : sql`INSERT INTO ${table} (owner, name, value, set_by, set_at) VALUES (${owner}, ${check}, ${JSON.stringify({ acceptsExceptions })}, ${by}, ${state.now()})
          ON CONFLICT (owner, name) DO UPDATE SET value = excluded.value, set_by = excluded.set_by, set_at = excluded.set_at`,
  );
}

/** The checks as they stand for some work: the team's bind everyone, a project's what is done in it, a member's their
 *  own; and a level that takes no exceptions has none taken. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
// canon:ahzmz7 — For each suggested check, Civicsmith shows what the provider says, and the team judges whether that is enough
export function checksFor(state: AiState, project: ProjectId | null, member: Actor | null): readonly C.CheckStanding[] {
  const levels: readonly C.AccountOwner[] = [
    TEAM,
    ...(project === null ? [] : [{ kind: "project", project } as const]),
    ...(member === null ? [] : [{ kind: "member", member } as const]),
  ];
  const written = state
    .rows(sql`SELECT id FROM ${TEAM_CHECK} ORDER BY made_at, id`)
    .map((row) => row.id as C.TeamCheckId);
  return [...CHECKS, ...written].map((check) => {
    const held = levels.flatMap((level) => {
      const accepts = requiredAt(state, level, check);
      return accepts === null ? [] : [{ by: level.kind, accepts }];
    });
    return {
      check,
      required: held.length > 0,
      by: held.map(({ by }) => by),
      acceptsExceptions: held.length === 0 ? null : held.every(({ accepts }) => accepts),
    };
  });
}

/** The checks as they stand for one owner's own look. */
export const checksOf = (state: AiState, owner: C.AccountOwner): readonly C.CheckStanding[] =>
  checksFor(state, owner.kind === "project" ? owner.project : null, owner.kind === "member" ? owner.member : null);

// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
export async function requireCheck(
  state: AiState,
  ctx: CallContext,
  args: {
    readonly for: C.OwnerGiven;
    readonly check: C.CheckId;
    readonly required: boolean;
    readonly acceptsExceptions: boolean;
  },
): Answer<readonly C.CheckStanding[], C.OwnerCode | C.CheckLocked | C.CheckUnknown> {
  const may = await maySet(state, ctx, args.for);
  if (!may.ok) return may;
  const { check, required, acceptsExceptions } = args;
  if (!(CHECKS as readonly string[]).includes(check) && checkRow(state, check) === null) return refuse("check_unknown");
  // One's own is taken back though the team requires the check too: what the team requires stands.
  const isLocked = may.value.kind !== "team" && requiredAt(state, TEAM, check) !== null;
  if (!required && isLocked && requiredAt(state, may.value, check) === null) return refuse("check_locked");
  state.write(ctx.caller, (put) => {
    putRequired(state, put, may.value, check, required ? acceptsExceptions : null, ctx.caller);
    const set = { check, required, ...(required ? { acceptsExceptions } : {}) };
    putChange(state, put, may.value, ctx.caller, "check_required", null, set);
  });
  return accept(checksOf(state, may.value));
}

// ---- checks the team wrote ----

const checkRow = (state: AiState, check: string) => state.row(sql`SELECT * FROM ${TEAM_CHECK} WHERE id = ${check}`);

/** Every check the team wrote, with what is recorded of each AI. */
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export function teamChecks(state: AiState): readonly C.TeamCheck[] {
  const answers = state.rows(sql`SELECT * FROM ${TEAM_CHECK_ANSWER} ORDER BY answered_at, ai`);
  return state.rows(sql`SELECT * FROM ${TEAM_CHECK} ORDER BY made_at, id`).map((row) => ({
    check: row.id as C.TeamCheckId,
    words: String(row.words),
    by: row.made_by as Actor,
    at: row.made_at as Instant,
    answers: answers
      .filter((one) => one.id === row.id)
      .map((one) => ({
        ai: one.ai as C.AiId,
        answer: json<C.CheckAnswer>(one.answer),
        basis: String(one.basis),
        by: one.answered_by as Actor,
        at: one.answered_at as Instant,
      })),
  }));
}

/** What is recorded now of an AI against a check the team wrote, read once for every AI judged. */
export function answersNow(state: AiState): (check: C.CheckId, ai: C.AiId) => C.CheckAnswer | null {
  const held = new Map(
    state
      .rows(sql`SELECT id, ai, answer FROM ${TEAM_CHECK_ANSWER}`)
      .map((row) => [JSON.stringify([row.id, row.ai]), json<C.CheckAnswer>(row.answer)]),
  );
  return (check, ai) => held.get(JSON.stringify([check, ai])) ?? null;
}

function checkNow(state: AiState, check: C.TeamCheckId): C.TeamCheck {
  const held = teamChecks(state).find((one) => one.check === check);
  if (held === undefined) throw new TypeError("ai-accounts: a check just written is not held");
  return held;
}

const wordsIn = (given: string): string | null => said(WORDS_MAX)(given.trim()) ?? null;

// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export async function writeCheck(
  state: AiState,
  ctx: CallContext,
  given: { readonly words: string },
): Answer<C.TeamCheck, Admin | C.WordsMissing> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const words = wordsIn(given.words);
  if (words === null) return refuse("words_missing");
  const check = state.draw("check") as C.TeamCheckId;
  state.write(ctx.caller, (put) => {
    put(
      sql`INSERT INTO ${TEAM_CHECK} (id, words, made_by, made_at) VALUES (${check}, ${words}, ${ctx.caller}, ${state.now()})`,
    );
    putChange(state, put, TEAM, ctx.caller, "check_written", null, { check, words });
  });
  return accept(checkNow(state, check));
}

// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export async function removeCheck(
  state: AiState,
  ctx: CallContext,
  { check }: { readonly check: C.TeamCheckId },
): Answer<{ readonly check: C.TeamCheckId }, Admin | C.CheckUnknown> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const row = checkRow(state, check);
  if (row === null) return refuse("check_unknown");
  state.write(ctx.caller, (put) => {
    put(sql`DELETE FROM ${TEAM_CHECK} WHERE id = ${check}`);
    put(sql`DELETE FROM ${TEAM_CHECK_ANSWER} WHERE id = ${check}`);
    for (const table of [TEAM_SETTING, PROJECT_SETTING, MEMBER_SETTING])
      put(sql`DELETE FROM ${table} WHERE name = ${check}`);
    putChange(state, put, TEAM, ctx.caller, "check_removed", null, { check, words: String(row.words) });
  });
  return accept({ check });
}

// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export async function answerCheck(
  state: AiState,
  ctx: CallContext,
  args: {
    readonly check: C.TeamCheckId;
    readonly ai: C.AiId;
    readonly answer: C.CheckAnswer;
    readonly basis: string;
  },
): Answer<C.TeamCheck, Admin | C.CheckUnknown | C.AiUnknown | C.WordsMissing> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const catalog = await catalogNow(state);
  const { check, ai, answer } = args;
  if (checkRow(state, check) === null) return refuse("check_unknown");
  if (catalog.ai(ai) === null) return refuse("ai_unknown");
  const basis = wordsIn(args.basis);
  if (basis === null) return refuse("words_missing");
  state.write(ctx.caller, (put) => {
    put(
      sql`INSERT INTO ${TEAM_CHECK_ANSWER} (id, ai, answer, basis, answered_by, answered_at) VALUES (${check}, ${ai}, ${JSON.stringify(answer)}, ${basis}, ${ctx.caller}, ${state.now()})
        ON CONFLICT (id, ai) DO UPDATE SET answer = excluded.answer, basis = excluded.basis, answered_by = excluded.answered_by, answered_at = excluded.answered_at`,
    );
    putChange(state, put, TEAM, ctx.caller, "check_answered", null, { check, ai, answer, basis });
  });
  return accept(checkNow(state, check));
}

/** Drops what is recorded of an AI, which is no more what it was. */
export const dropAnswersOf = (put: Put, ai: C.AiId): void =>
  put(sql`DELETE FROM ${TEAM_CHECK_ANSWER} WHERE ai = ${ai}`);
