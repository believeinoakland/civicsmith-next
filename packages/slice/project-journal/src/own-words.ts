// A member's own words that were checked: kept in rows of their own and given to their writer alone. Nothing here is told
// to the rest of the package, which asks nothing of these tables but whether an act that the caller names is one of
// their own, so that they may have its words removed (`words.ts`).
import type { Id, Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type ActId, PROJECTS_PAGE_MAX, TEXT_MAX } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { actingIn, type Eyes, eyesOf } from "./eyes.ts";
import { runIn, type State } from "./state.ts";
import { OWN, OWN_WORDS } from "./tables.ts";
import { accept, limitOf, refuse, textOf } from "./values.ts";

/** What stands in the row that an expunging takes: the words, their language, and each sentence with its check. */
type Stored = Omit<NonNullable<C.OwnWords["kept"]>, "withheld">;

/** Every id of the record's that a cite holds, whatever else its checker put there. */
function idsIn(cite: JsonValue): readonly Id<string>[] {
  if (typeof cite === "string") return /^[A-Z]{2,}-\d{4}-[a-z0-9-]+$/u.test(cite) ? [cite as Id<string>] : [];
  if (typeof cite !== "object" || cite === null) return [];
  return (Array.isArray(cite) ? cite : Object.values(cite)).flatMap(idsIn);
}
/** The words as their writer reads them now: a cite that names what they may see no longer is left out. */
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
function ownShown(eyes: Eyes, row: Row): C.OwnWords {
  const [act, at] = [String(row.act) as ActId, String(row.at) as Instant];
  if (row.kept === null || row.kept === undefined) return { act, kept: null, at };
  const { words, language, sentences } = JSON.parse(String(row.kept)) as Stored;
  let withheld = false;
  const shown = sentences.map((sentence) => ({
    ...sentence,
    cites: sentence.cites.filter((cite) => {
      const isShown = idsIn(cite).every((id) => eyes.shows(id));
      if (!isShown) withheld = true;
      return isShown;
    }),
  }));
  return { act, kept: { words, language, sentences: shown, withheld }, at };
}

// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export async function keepOwnWordsRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly words: string;
    readonly marks: readonly C.OwnMark[];
    readonly language: string;
  },
) {
  const before = actingIn(state, ctx, args.project);
  if (!before.ok) return before;
  const { project } = before.value;
  const isOwn = () => state.given.ownMatter(project);
  if (!isOwn()) return refuse("not_own_hidden");
  const { checker } = state;
  if (checker === null) return refuse("own_words_unchecked");
  const text = textOf("words", args.words, TEXT_MAX.account);
  if (!text.ok) return text;
  const words = text.value.words ?? "";
  const { marks, language } = args;
  const checked = await checker(ctx, { project: args.project, words, marks, language });
  if (!checked.ok) return checked;
  const kept = JSON.stringify({ words, language, sentences: checked.value } satisfies Stored);
  return state.transact(project, ctx, (tx) => {
    const again = actingIn(state, ctx, args.project);
    if (!again.ok) return again;
    if (!isOwn()) return refuse("not_own_hidden");
    const [act, at] = [state.newAct(), state.instant()];
    const [last] = runIn(
      tx,
      sql`SELECT COALESCE(MAX(n), 0) AS n FROM ${OWN} WHERE project = ${project} AND member = ${ctx.caller}`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${OWN} (project, n, act, member, at) VALUES (${project}, ${Number(last?.n ?? 0) + 1}, ${act}, ${ctx.caller}, ${at})`,
    );
    runIn(tx, sql`INSERT INTO ${OWN_WORDS} (act, project, kept) VALUES (${act}, ${project}, ${kept})`);
    return accept({ own: ownShown(again.value, { act, at, kept }) });
  });
}

/** The one place that asks who may read a member's own words. A position counts the caller's own alone, and is judged
 *  before anything is looked up, so that no refusal says whether there are any. */
export async function ownWordsRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly after: string | null; readonly limit: number },
) {
  if (ctx.session === null || ctx.away) return refuse("not_a_session");
  const opened = eyesOf(state, ctx, args.project);
  if (!opened.ok) return opened;
  if (args.after !== null && !/^[1-9]\d{0,14}$/u.test(args.after)) return refuse("position_malformed");
  const eyes = opened.value;
  if (!eyes.gate.acts.may) return accept({ items: [], next: null });
  const most = limitOf(args.limit, PROJECTS_PAGE_MAX);
  const { project } = eyes;
  const before = args.after === null ? Number.MAX_SAFE_INTEGER : Number(args.after);
  const rows = state.rows(
    project,
    sql`SELECT o.act, o.n, o.at, w.kept FROM ${OWN} AS o LEFT JOIN ${OWN_WORDS} AS w ON w.act = o.act AND w.project = ${project} WHERE o.project = ${project} AND o.member = ${ctx.caller} AND o.n < ${before} ORDER BY o.n DESC LIMIT ${most + 1}`,
  );
  const page = rows.slice(0, most);
  const next = rows.length > page.length ? String(page.at(-1)?.n) : null;
  return accept({ items: page.map((row) => ownShown(eyes, row)), next });
}

/** Whether an act named is one by which the caller kept words of their own, and whether those are held still; `null`
 *  for any other, another member's among them, as for one that names nothing. */
export function ownAct(state: State, ctx: CallContext, project: Id<string>, act: string): "held" | "gone" | null {
  const [row] = state.rows(
    project,
    sql`SELECT w.act AS held FROM ${OWN} AS o LEFT JOIN ${OWN_WORDS} AS w ON w.act = o.act AND w.project = ${project} WHERE o.project = ${project} AND o.member = ${ctx.caller} AND o.act = ${act}`,
  );
  return row === undefined ? null : row.held === null ? "gone" : "held";
}
