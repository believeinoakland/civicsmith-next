// Flags on another team's work: who sees one, and raising and clearing one. To a call that may not see a flag there is
// none, so everything that tells of flags asks here.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { restingOn } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { type Edition, editionAsked, editionOf } from "./editions.ts";
import { findingHeld } from "./findings.ts";
import { drawn } from "./ids.ts";
import { tellingOf } from "./moves.ts";
import { type Answer, accept, refuse, refuseOf } from "./outcome.ts";
import { actRefused, type ImportState, isSession, runIn } from "./state.ts";
import { FLAG } from "./tables.ts";
import { keepDone, tell } from "./telling.ts";
import { keepWords, wordsOfAct } from "./texts.ts";
import { textOrNull, wordsOf } from "./values.ts";

/** The team's questions with a leg on an edition that counts, as the call may see them. The scheduler's call, which
 *  reaches no op, is told of none by this. */
export async function questionsOn(
  state: ImportState,
  ctx: CallContext,
  edition: string,
  most: number,
): Promise<ReadonlySet<QuestionId>> {
  const found = new Set<QuestionId>();
  for (let after: string | null = null; found.size < most; ) {
    const page = await call(state.given.ops, ctx, restingOn, { on: edition, after, limit: 200 });
    if (!page.ok) break;
    const { items, next } = page.value as C.ImportPage<{ readonly question: QuestionId; readonly live: boolean }>;
    for (const { question, live } of items) if (live && found.size < most) found.add(question);
    if (next === null) break;
    after = next;
  }
  return found;
}

/** What one call may see of flags. Whether it sees work that cites an edition is asked once for each. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
export class Eyes {
  readonly state: ImportState;
  readonly ctx: CallContext;
  readonly #citing = new Map<string, Promise<boolean>>();
  constructor(state: ImportState, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }
  /** Whether the call may see work of the team's that cites an edition, and see there that it does: a leg withdrawn
   *  cites it no longer. The scheduler sees all there is. */
  citing(edition: string): Promise<boolean> {
    if (this.ctx.class === "scheduler") return Promise.resolve(true);
    const held = this.#citing.get(edition);
    if (held !== undefined) return held;
    const asked = questionsOn(this.state, this.ctx, edition, 1).then((found) => found.size > 0);
    this.#citing.set(edition, asked);
    return asked;
  }
  /** The flags on an edition and its findings that the call may see, oldest first. */
  // canon:m3nb22 — A count is a disclosure
  async flags(edition: string): Promise<readonly C.Flag[]> {
    const rows = flagRows(this.state, edition);
    if (rows.length === 0) return [];
    return seenOf(this.state, this.ctx, rows, await this.citing(edition));
  }
}

const flagRows = (state: ImportState, edition: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${FLAG} WHERE edition = ${edition} ORDER BY n`);
const seenOf = (state: ImportState, ctx: CallContext, rows: readonly Row[], isCiting: boolean): readonly C.Flag[] =>
  rows.filter((row) => isCiting || row.by_actor === ctx.caller).map((row) => flagRead(state, row));
/** The flags a call may see that sees work citing the edition, or none, as they stand in an open transaction. */
export const flagsNow = (state: ImportState, ctx: CallContext, edition: string, isCiting: boolean) =>
  seenOf(state, ctx, flagRows(state, edition), isCiting);

export function flagRead(state: ImportState, row: Row): C.Flag {
  const { flag, edition } = { flag: String(row.flag), edition: String(row.edition) };
  return {
    flag: flag as C.FlagId,
    finding: textOrNull<C.ImportedFindingId>(row.finding),
    issue: wordsOfAct(state, edition, flag, "issue"),
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    cleared:
      row.cleared_by == null
        ? null
        : {
            by: String(row.cleared_by) as Actor,
            at: String(row.cleared_at) as Instant,
            reason: wordsOfAct(state, edition, flag, "cleared"),
          },
  };
}
export const flagRow = (state: ImportState, flag: string): Row | null =>
  state.row(sql`SELECT * FROM ${FLAG} WHERE flag = ${flag}`);

// canon:ba6par — The partner team
export async function flagRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly at: C.ImportedAsked; readonly finding: string | null; readonly issue: string },
): Answer<
  C.Flag,
  "not_a_session" | "capability_missing" | C.EditionRefused | C.ImportedFindingUnknown | C.TextMalformed
> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof flagRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const edition = editionAsked(state, args.at);
    if (!edition.ok) return edition;
    const { finding } = args;
    if (finding !== null && findingHeld(state, edition.value.id, finding) === null)
      return refuseOf("imported_finding_unknown", [finding]);
    const issue = wordsOf(args.issue);
    if (issue === null) return refuse("text_malformed");
    const { id } = edition.value;
    const flag = drawn(state.given.randomness);
    const at = state.instant();
    runIn(
      tx,
      sql`INSERT INTO ${FLAG} (flag, edition, finding, by_actor, at) VALUES (${flag}, ${id}, ${finding}, ${ctx.caller}, ${at})`,
    );
    keepWords(tx, id, flag, "issue", issue);
    keepDone(tx, doneOn(edition.value), { did: "flagged", by: ctx.caller, at, flag });
    tell(state, tx, tellingOf(edition.value), "flagged", finding === null ? null : [finding]);
    return accept(flagRead(state, flagRow(state, flag) as Row));
  });
}
/** What the history of a case is told an act on an edition is of. */
export const doneOn = ({ imported, id, number }: Edition) => ({ imported, edition: id, number });

// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
export async function clearRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly flag: string; readonly reason: string },
): Answer<C.Flag, "not_a_session" | "capability_missing" | C.FlagNotOpen | C.TextMalformed> {
  const named = flagRow(state, args.flag);
  const isCiting = named !== null && isSession(ctx) && (await new Eyes(state, ctx).citing(String(named.edition)));
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof clearRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const row = flagRow(state, args.flag);
    const edition = row === null ? null : editionOf(state, String(row.edition));
    if (row === null || edition === null || row.cleared_by !== null || !(isCiting || row.by_actor === ctx.caller))
      return refuse("flag_not_open");
    const reason = wordsOf(args.reason);
    if (reason === null) return refuse("text_malformed");
    const { flag } = args;
    const at = state.instant();
    runIn(tx, sql`UPDATE ${FLAG} SET cleared_by = ${ctx.caller}, cleared_at = ${at} WHERE flag = ${flag}`);
    keepWords(tx, edition.id, flag, "cleared", reason);
    keepDone(tx, doneOn(edition), { did: "flag_cleared", by: ctx.caller, at, flag });
    const finding = textOrNull(row.finding);
    tell(state, tx, tellingOf(edition), "flag_cleared", finding === null ? null : [finding]);
    return accept(flagRead(state, flagRow(state, flag) as Row));
  });
}
