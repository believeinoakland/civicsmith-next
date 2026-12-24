// Words a member keeps with their check in a hidden project of their own, for themself alone. They are rows and never a
// bundle, so that the record tells nothing of them, and no other read, feed, item or count here does either.
import { type ProjectId, participants } from "@civicsmith/kernel-authority";
import type { Instant } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TEXT_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { pageOf } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { actsAs, joinedAs, type Reading } from "./sight.ts";
import { runIn, type Shelf } from "./state.ts";
import { OWN, OWN_WORDS } from "./tables.ts";
import { json, keyOf, wordsOf } from "./values.ts";

/** How much of a text one row holds, since a check may be many times as long as the words. */
const PIECE = 500_000;

/** Whether the project is a hidden one of the caller's own, in which nobody else takes part. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
async function isOwnHidden({ state, ctx, project }: Reading): Promise<boolean> {
  if (state.given.hidden(project)?.hidden !== true) return false;
  const read = await call(state.given.ops, ctx, participants, { project: project as ProjectId });
  return read.ok && read.value.length === 1 && read.value[0]?.member === ctx.caller && read.value[0].owner;
}

type Kept = NonNullable<C.OwnWords["kept"]>;
function keptOf(shelf: Shelf, act: string): Kept | null {
  const pieces = shelf.rows(
    sql`SELECT words FROM ${OWN_WORDS} WHERE project = ${shelf.project} AND act = ${act} ORDER BY piece`,
  );
  return pieces.length === 0 ? null : json(pieces.map(({ words }) => String(words)).join(""));
}

export const keepRun: RunOf<typeof C.keepOwnWords> = async (state, ctx, args) => {
  const first = actsAs(state, ctx, args.project);
  if (!first.ok) return first;
  if (!(await isOwnHidden(first.value))) return refuse("not_own_hidden");
  if (state.checker === null) return refuse("own_words_unchecked");
  const words = wordsOf(args.words, TEXT_MAX.account);
  if (words === null) return refuse("text_malformed");
  const { project, marks, language } = args;
  // A check is never taken from the caller.
  const checked = await state.checker(ctx, { project, words, marks, language });
  if (!checked.ok) return refuse(checked.code);
  if (!(await isOwnHidden(first.value))) return refuse("not_own_hidden");
  const now = actsAs(state, ctx, project);
  if (!now.ok) return now;
  const { shelf } = now.value;
  const kept: Kept = { words, language, sentences: checked.value };
  const act = state.newAct();
  const at = state.instant();
  const text = keyOf(kept);
  shelf.write(ctx.caller, (tx) => {
    const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${OWN} WHERE project = ${shelf.project}`);
    runIn(
      tx,
      sql`INSERT INTO ${OWN} (project, act, n, member, at) VALUES (${shelf.project}, ${act}, ${Number(last?.n ?? 0) + 1}, ${ctx.caller}, ${at})`,
    );
    for (const [piece, one] of piecesOf(text).entries())
      runIn(
        tx,
        sql`INSERT INTO ${OWN_WORDS} (project, act, piece, words) VALUES (${shelf.project}, ${act}, ${piece}, ${one})`,
      );
  });
  return accept({ own: { act, kept, at } });
};
/** The pieces of a text, none cut through a pair of surrogates, whose halves would not read back. */
function piecesOf(text: string): readonly string[] {
  const pieces: string[] = [];
  for (let at = 0; at < text.length; ) {
    let end = Math.min(at + PIECE, text.length);
    if (end < text.length && /[\uD800-\uDBFF]/.test(text.charAt(end - 1))) end -= 1;
    pieces.push(text.slice(at, end));
    at = end;
  }
  return pieces;
}

export const ownRun: RunOf<typeof C.ownWords> = async (state, ctx, args) => {
  // Whoever has left the project, the writer too, reads none of them.
  const joined = joinedAs(state, ctx, args.project);
  if (!joined.ok) return joined;
  const { shelf } = joined.value;
  const rows = shelf.rows(
    sql`SELECT act, at FROM ${OWN} WHERE project = ${shelf.project} AND member = ${ctx.caller} ORDER BY n DESC`,
  );
  const page = pageOf(["own", args.project, ctx.caller], rows, ({ act }) => act, args.after, args.limit);
  if (!page.ok) return page;
  const items = page.value.items.map(
    ({ act, at }): C.OwnWords => ({
      act: String(act) as C.ActId,
      kept: keptOf(shelf, String(act)),
      at: String(at) as Instant,
    }),
  );
  return accept({ items, next: page.value.next });
};
