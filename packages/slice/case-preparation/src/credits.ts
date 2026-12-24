// How a member is credited in a case: what it credits members for, asking them, and their choice. A credit is named by
// what it is for and never by whose it is, and nobody but its member is told that it is theirs.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { gather } from "./carried.ts";
import { type Contribution, Credits, contributionsOf, creditOfKey, type InForce, keyOfCredit } from "./credit-rows.ts";
import { editionKey, isOut } from "./editions.ts";
import type { Gathered } from "./gather.ts";
import { CASE_PREPARATION_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { afterIn, positionIn } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { entered, isSession, OWNERS, type Reached, reach, reasonOf } from "./sight.ts";
import { type PreparingState, putWords, runIn, type Shelf } from "./state.ts";
import { ASK, CREDIT } from "./tables.ts";
import { limitOf } from "./values.ts";

/** One credit as the caller may see it: of another's, neither the name they would appear under nor what they chose
 *  last; and of an edition before, nothing to one who has not joined the project. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
// canon:yw3b6b — A hidden project answers as an id that names nothing
function shownTo(ctx: CallContext, credits: Credits, one: Contribution, hasJoined: boolean): C.CreditShown {
  const isMine = one.member === ctx.caller;
  const inForce = credits.of(one);
  const chosen = inForce === null || (inForce.kept !== null && !hasJoined) ? null : inForce;
  return {
    for: creditOfKey(one.key),
    mine: isMine,
    chosen: chosen === null ? null : asShown(chosen, isMine),
    last: isMine && hasJoined ? credits.last(one) : null,
    asked: credits.asked(one),
  };
}
const asShown = ({ level, name, at, kept }: InForce, isMine: boolean): NonNullable<C.CreditShown["chosen"]> => ({
  level,
  name: isMine ? name : null,
  at,
  kept,
});

/** Whether the case reaches anything the caller may not see. */
const reachesUnseen = (state: PreparingState, ctx: CallContext, { entries, documents }: Gathered): boolean =>
  entries.some(({ stands }) => stands === "unseen" || stands === "unread") ||
  // A document whose giver the caller is not told of is one they may not see.
  contributionsOf(state, ctx, documents.values()).length <
    contributionsOf(state, state.given.whole(), documents.values()).length;

export const creditsRun: RunOf<typeof C.credits> = async (state, ctx, args) => {
  const reached = await reach(state, ctx, args, ["session"]);
  if (!reached.ok) return reached;
  const { shelf, draft, isOwner } = reached.value;
  const list = ["credits", shelf.project, draft.draft];
  const after = afterIn(list, args.after);
  if (!after.ok) return after;
  const gathered = await gather(shelf, ctx, draft);
  const mine: Contribution[] = [
    ...(isOwner ? [{ key: "publishing", member: ctx.caller }] : []),
    { key: "everything_else", member: ctx.caller },
  ];
  const all = [...contributionsOf(state, ctx, gathered.documents.values())].sort((a, b) =>
    a.key < b.key ? -1 : a.key > b.key ? 1 : a.member < b.member ? -1 : 1,
  );
  const every = [...all, ...mine];
  const credits = new Credits(shelf, editionKey(shelf, draft.draft, draft.stands));
  const from = after.value ?? 0;
  const limit = limitOf(args.limit, CASE_PREPARATION_PAGE_MAX);
  const page = every.slice(from, from + limit);
  return accept({
    credits: {
      items: page.map((one) => shownTo(ctx, credits, one, true)),
      next: from + limit < every.length ? positionIn(list, from + limit) : null,
    },
    withheld: gathered.entries.some(({ stands }) => stands === "unseen") || reachesUnseen(state, ctx, gathered),
  });
};

// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:m3nb22 — A count is a disclosure
export const askForCreditsRun: RunOf<typeof C.askForCredits> = async (state, ctx, args) => {
  const reached = await reach(state, ctx, args, OWNERS);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const gathered = await gather(shelf, ctx, draft);
  const key = editionKey(shelf, draft.draft, draft.stands);
  const credits = new Credits(shelf, key);
  const wanting = contributionsOf(state, ctx, gathered.documents.values()).filter((one) => {
    const inForce = credits.of(one);
    return (inForce === null || inForce.kept !== null) && credits.asked(one) === null;
  });
  const at = state.instant();
  const asked = shelf.write(ctx.caller, (tx) => {
    let made = 0;
    for (const { key: of, member } of wanting) {
      const [held] = runIn(
        tx,
        sql`SELECT ask FROM ${ASK} WHERE project = ${shelf.project} AND edition = ${key} AND contribution = ${of} AND member = ${member}`,
      );
      if (held !== undefined) continue;
      runIn(
        tx,
        sql`INSERT INTO ${ASK} (project, ask, draft, edition, contribution, member, asked_by, at) VALUES (${shelf.project}, ${`ask-${state.draw(16)}`}, ${draft.draft}, ${key}, ${of}, ${member}, ${ctx.caller}, ${at})`,
      );
      made += 1;
    }
    return made;
  });
  return accept({ asked, withheld: reachesUnseen(state, ctx, gathered) });
};

/** A request put to the caller, found in whichever project it was made: it names none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function askOf(
  state: PreparingState,
  ctx: CallContext,
  ask: string,
): { readonly shelf: Shelf; readonly row: Row } | null {
  for (const project of state.given.everyProject()) {
    const shelf = state.shelf(project);
    const row = shelf.row(
      sql`SELECT * FROM ${ASK} WHERE project = ${project} AND ask = ${ask} AND member = ${ctx.caller}`,
    );
    if (row !== null) return { shelf, row };
  }
  return null;
}

export const creditAskedRun: RunOf<typeof C.creditAsked> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const found = askOf(state, ctx, args.ask);
  if (found === null) return refuse("ask_unknown");
  const { shelf, row } = found;
  const key = String(row.edition);
  const one = { key: String(row.contribution), member: ctx.caller };
  const shown = shownTo(ctx, new Credits(shelf, key), one, entered(state, ctx, shelf.project) !== null);
  return accept({ for: shown.for, at: String(row.at) as never, chosen: shown.chosen, open: !isOut(shelf, key) });
};

/** What a member's own act on a credit is of: the edition it is for, and the contribution. */
export type Mine = {
  readonly shelf: Shelf;
  readonly key: string;
  readonly one: Contribution;
  readonly hasJoined: boolean;
};
/** Finds the caller's own contribution, by the request put to them or by a draft that would carry it. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export async function mineOf(
  state: PreparingState,
  ctx: CallContext,
  on: C.MyContribution,
): Promise<
  Outcome<
    Mine,
    "not_a_session" | "draft_unknown" | "ask_unknown" | "not_in_the_case" | "not_your_contribution" | "not_an_owner"
  >
> {
  if (!isSession(ctx)) return refuse("not_a_session");
  if ("ask" in on) {
    const found = askOf(state, ctx, on.ask);
    if (found === null) return refuse("ask_unknown");
    const { shelf, row } = found;
    const one = { key: String(row.contribution), member: ctx.caller };
    return accept({ shelf, key: String(row.edition), one, hasJoined: entered(state, ctx, shelf.project) !== null });
  }
  const reached = await reach(state, ctx, on, ["session"]);
  if (!reached.ok) return reached;
  const { shelf, draft, isOwner }: Reached = reached.value;
  const mine: Mine = {
    shelf,
    key: editionKey(shelf, draft.draft, draft.stands),
    one: { key: keyOfCredit(on.for as never), member: ctx.caller },
    hasJoined: true,
  };
  if (on.for === "publishing") return isOwner ? accept(mine) : refuse("not_an_owner");
  if (on.for === "everything_else") return accept(mine);
  const gathered = await gather(shelf, ctx, draft);
  const same = contributionsOf(state, ctx, gathered.documents.values()).filter(({ key }) => key === mine.one.key);
  if (same.length === 0) return refuse("not_in_the_case");
  return same.some(({ member }) => member === ctx.caller) ? accept(mine) : refuse("not_your_contribution");
}

// canon:51xhbz — How a firsthand observation is attributed is the member's choice among four levels
// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
// canon:31kwke — Attribution level
export const chooseCreditRun: RunOf<typeof C.chooseCredit> = async (state, ctx, args) => {
  const found = await mineOf(state, ctx, args.on);
  if (!found.ok) return found;
  const { shelf, key, one, hasJoined } = found.value;
  if (isOut(shelf, key)) return refuse("draft_published");
  const reason = reasonOf(state, args.reason);
  if (reason === null) return refuse("text_malformed");
  const { level } = args.credit;
  // canon:c8qt8r — A cover is a distinguishing label, never a legal name
  const name = level === "cover" ? state.given.cover(ctx.caller) : level === "name" ? ctx.caller : null;
  if (level === "cover" && name === null) return refuse("cover_absent");
  shelf.write(ctx.caller, (tx) => writeCredit(tx, shelf, key, one, { level, name, reason }));
  return accept(shownTo(ctx, new Credits(shelf, key), one, hasJoined));
};

/** Puts a choice in force for an edition; a level of `null` puts none in force, one kept from an edition before
 *  included. */
export function writeCredit(
  tx: Parameters<typeof runIn>[0],
  shelf: Shelf,
  key: string,
  { key: of, member }: Contribution,
  chosen: { readonly level: string | null; readonly name: string | null; readonly reason: string | null },
): void {
  const { state, project } = shelf;
  const credit = `credit:${state.draw(16)}`;
  const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${CREDIT} WHERE project = ${project}`);
  runIn(
    tx,
    sql`INSERT INTO ${CREDIT} (project, credit, n, edition, contribution, member, level, at) VALUES (${project}, ${credit}, ${Number(last?.n ?? 0) + 1}, ${key}, ${of}, ${member}, ${chosen.level}, ${state.instant()})`,
  );
  putWords(tx, shelf, credit, chosen.reason);
  putWords(tx, shelf, `${credit}:name`, chosen.name);
}
