// The accounts available to a member's work, in the order they are used: the usual one, or the member's own ranking.
import type { NotASession, ProjectId } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { type Account, liveAccount, ownersList } from "./account.ts";
import { accept, refuse } from "./outcome.ts";
import { isSession, ownerOf, sameOwner, TEAM } from "./owners.ts";
import { putSetting, setting } from "./settings.ts";
import type { AiState } from "./state.ts";
import { LISTED } from "./tables.ts";

type For = { readonly member: Actor | null; readonly project: ProjectId | null };

/** An account and whose AI it makes its own, by the list that it serves a piece of work from. */
export type Served = { readonly held: Account; readonly of: C.AccountOwner["kind"] };
/** Every account that may pay for a piece of work, the first to be used first. An account never turned on counts as
 *  none; the team's own runs are the team's alone to pay. */
// canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
// canon:mpg6yx — A member can rank the AI accounts available to them
export function sequenceFor(state: AiState, { member, project }: For): readonly Served[] {
  const own: C.AccountOwner | null = member === null ? null : { kind: "member", member };
  const levels: readonly C.AccountOwner[] =
    own === null ? [TEAM] : [...(project === null ? [] : [{ kind: "project", project } as const]), own, TEAM];
  const ranking = own === null ? null : (setting(state, own, "ranking")?.value ?? null);
  // One that stands on two lists counts on the first; but in a ranking the team's, added to a member's own list, is the
  // team's still, for whose an account is says who pays.
  const taken = new Set<string>();
  const groups = levels.map((owner) =>
    ownersList(state, owner).accounts.filter(
      (held) =>
        held.wasEverOn &&
        isTheirs(held, owner, member) &&
        (ranking === null || owner.kind !== "member" || held.owner.kind !== "team") &&
        !taken.has(held.account) &&
        taken.add(held.account),
    ),
  );
  const served = (level: number, held: Account): Served => {
    const list = levels[level]?.kind;
    // Another's that a member added to their own list is no AI of the member's: it reads no more than the team's.
    return { held, of: list === "project" || (list === "member" && held.owner.kind === "member") ? list : "team" };
  };
  if (own === null || ranking === null)
    return groups.flatMap((accounts, level) => accounts.map((held) => served(level, held)));

  // The ranking says when each of the member's own is used, and when the turn is a project's or the team's; which of
  // theirs it then is, their owner's order says.
  const team = levels.length - 1;
  const mine = team - 1;
  type Turn = { readonly level: number; readonly held: Account };
  const all = groups.flatMap((accounts, level) => accounts.map((held): Turn => ({ level, held })));
  const turns = ranking.flatMap((account) => all.find(({ held }) => held.account === account) ?? []);
  /** Where the usual order has one left out: before the team's; and, for a project's, before the member's own too, so
   *  after the last of the project's there is or first of all, for ranking their own moves no cost to them unsaid. */
  const placeFor = (level: number): number => {
    const beforeTeam = turns.findIndex((turn) => turn.level === team);
    const end = level === team || beforeTeam === -1 ? turns.length : beforeTeam;
    return level < mine ? Math.min(end, turns.findLastIndex((turn) => turn.level === level) + 1) : end;
  };
  for (const turn of all) {
    if (ranking.includes(turn.held.account)) continue;
    turns.splice(placeFor(turn.level), 0, turn);
  }
  // Taken in the usual order, others' stand after the project's wherever the ranking has a turn of either: the team's,
  // and another project's that the member added to their own list.
  const isMine = ({ held }: Turn): boolean => sameOwner(held.owner, own);
  const others = all.filter((turn) => !isMine(turn))[Symbol.iterator]();
  return turns.map((turn) => {
    const { level, held } = isMine(turn) ? turn : (others.next().value ?? turn);
    return served(level, held);
  });
}

/** Whether an account on an owner's list counts there for a member's work. One lent to a project is still the lender's
 *  own for the lender; and nobody there can turn on one its lender switched off, so it counts only while it is on. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
const isTheirs = (held: Account, on: C.AccountOwner, member: Actor | null): boolean =>
  held.owner.kind !== "member" || on.kind !== "project" || (held.owner.member !== member && held.isOn);

/** Whose an account counts as in a member's ranking, or `null` where it is not available to them. Whose it is decides,
 *  and not the list it stands on, since a member does not pay for one of others' that they added to their own. */
// canon:mpg6yx — A member can rank the AI accounts available to them
function standsAs(state: AiState, member: Actor, account: C.AiAccountId): "own" | "project" | "team" | null {
  const held = liveAccount(state, account);
  if (held === null) return null;
  if (sameOwner(held.owner, { kind: "member", member })) return "own";
  const isOn = (owner: C.AccountOwner) => ownersList(state, owner).accounts.some((one) => one.account === account);
  if (held.owner.kind === "team") return isOn(TEAM) ? "team" : null;
  if (isOn({ kind: "member", member })) return "project";
  const lists = state.rows(sql`SELECT owner FROM ${LISTED} WHERE account = ${account}`);
  const isTheirs = lists.some((row) => {
    const owner = ownerOf(String(row.owner));
    return owner.kind === "project" && state.given.joined(owner.project, member) === true && isOn(owner);
  });
  return isTheirs ? "project" : null;
}

// canon:mpg6yx — A member can rank the AI accounts available to them
export async function rankAccounts(
  state: AiState,
  ctx: CallContext,
  { accounts }: { readonly accounts: readonly C.AiAccountId[] | null },
): Promise<
  Outcome<
    { readonly accounts: readonly C.AiAccountId[] | null },
    Catalog.ArgumentsMalformed | NotASession | C.AccountAbsent | C.TeamBeforeProject
  >
> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const member = ctx.caller;
  const own: C.AccountOwner = { kind: "member", member };
  if (accounts !== null) {
    if (new Set(accounts).size !== accounts.length) return refuse("arguments_malformed");
    const as = accounts.map((account) => standsAs(state, member, account));
    // canon:m8v6tg — A refusal never names a project the caller cannot see
    if (as.includes(null)) return refuse("account_absent");
    if (as.includes("team") && as.lastIndexOf("project") > as.indexOf("team")) return refuse("team_before_project");
  }
  state.write(member, (put) => putSetting(state, put, own, "ranking", accounts, member));
  return accept({ accounts });
}
