// The one way a call reaches the index: a statement over it is made here from the call's sight, which the statement
// itself carries, and one that does not carry it throws and reads nothing.
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, joinedOf, type Sight } from "@civicsmith/kernel-ops";
import { kindsOfOwnWork, limitLetsIn } from "@civicsmith/kernel-record";
import { type Row, type SqlValue, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import type { FindState } from "./state.ts";
import { written } from "./values.ts";

type Part = TableDeclaration | SqlValue;

/** A piece of a statement: its text, which is find's own and never a caller's, around what it binds. */
export class Fragment {
  readonly text: readonly string[];
  readonly parts: readonly Part[];

  constructor(text: readonly string[], parts: readonly Part[]) {
    this.text = text;
    this.parts = parts;
  }
}

function assembled(
  text: readonly string[],
  parts: readonly (Part | Fragment)[],
): { readonly pieces: string[]; readonly bound: Part[] } {
  const pieces: string[] = [text[0] ?? ""];
  const bound: Part[] = [];
  const append = (piece: string): void => {
    pieces[pieces.length - 1] = `${pieces[pieces.length - 1] ?? ""}${piece}`;
  };
  parts.forEach((part, n) => {
    if (part instanceof Fragment) {
      append(part.text[0] ?? "");
      part.parts.forEach((inner, m) => {
        bound.push(inner);
        pieces.push(part.text[m + 1] ?? "");
      });
    } else {
      bound.push(part);
      pieces.push("");
    }
    append(text[n + 1] ?? "");
  });
  return { pieces, bound };
}

export function fragment(text: TemplateStringsArray, ...parts: readonly (Part | Fragment)[]): Fragment {
  const { pieces, bound } = assembled(text, parts);
  return new Fragment(pieces, bound);
}

/** Pieces of a statement joined by a word of it. */
export function joinedBy(fragments: readonly Fragment[], word: " AND " | " OR " | ", "): Fragment {
  const [first, ...rest] = fragments;
  if (first === undefined) return new Fragment(["1 = 1"], []);
  return rest.reduce((made, one) => {
    const { pieces, bound } = assembled(["", word, ""], [made, one]);
    return new Fragment(pieces, bound);
  }, first);
}

const statementOf = ({ text, parts }: Fragment): Statement =>
  sql(Object.assign([...text], { raw: [...text] }) as unknown as TemplateStringsArray, ...parts);

// ---- the sight ----

/** Whether a call's sight holds a bundle that is limited to projects, `null` for none, as the record judges a limit. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export const holdsLimited = (
  state: FindState,
  { sight }: CallContext,
  id: Id<string>,
  limited: readonly Id<string>[] | null,
): boolean => limited === null || limitLetsIn(state.given.record, sight, id, limited);
export const holdsProject = (sight: Sight, project: Id<string> | null): boolean =>
  project === null || sight.projects === "all" || sight.projects.includes(project);

/** What the index holds of what the record has changed since: nothing of `stale` is read from the index as it stands
 *  there, and nothing at all where that is `null`, but that a document among `opened` is seen by the call now, whatever
 *  its row says. */
export type Since = { readonly stale: string | null; readonly opened: string };
export const NOTHING_SINCE: Since = { stale: "[]", opened: "[]" };

/** What a statement over the index carries: the call's sight, as a condition on the rows of a table of documents or of
 *  items. */
export type Gate = {
  readonly documents: (alias: "d") => Fragment;
  readonly items: (alias: "i") => Fragment;
};

/** Reads rows of the index for a call: `build` is given the call's gate and must put it in the statement it makes. */
// canon:2s3313 — Every search statement is compiled through one function that returns the gate, the only gate
// canon:egkbtw — Gate, on a search
// canon:2bgt64 — The store refuses a statement without the gate, and a check asserts no search reaches it another way
// canon:z5vt08 — An unrecognized viewer sees nothing
// canon:m3nb22 — A count is a disclosure
export function gated(
  state: FindState,
  ctx: CallContext,
  since: Since,
  build: (gate: Gate) => Fragment,
): readonly Row[] {
  const { sight } = ctx;
  const every = sight.projects === "all" ? 1 : 0;
  const seen = written(sight.projects === "all" ? [] : sight.projects);
  const kept = written(sight.keptAway ?? []);
  const made = new Set<Fragment>();
  const gate = (one: Fragment): Fragment => {
    made.add(one);
    return one;
  };
  // Whom a limit lets in: of a project's own work, whoever sees the project; of what is confided to it, as every document
  // is, whoever joined it. The two are one for a call that has joined all it sees.
  const joined = joinedOf(sight);
  const confided = written(joined === "all" ? [] : joined);
  const ownWork = (sight.readsOnly ?? []).length === 0 ? null : written(kindsOfOwnWork(state.given.record));
  const letIn = (id: Fragment): Fragment =>
    ownWork === null
      ? fragment`${seen}`
      : fragment`CASE WHEN substr(${id}, 1, instr(${id}, '-') - 1) IN (SELECT value FROM json_each(${ownWork})) THEN ${seen} ELSE ${confided} END`;
  const inSight = (id: Fragment, limited: Fragment): Fragment =>
    fragment`(${every} = 1 OR ${limited} IS NULL OR (EXISTS (SELECT 1 FROM json_each(${limited}) AS l WHERE l.value IN (SELECT value FROM json_each(${letIn(id)}))) AND NOT EXISTS (SELECT 1 FROM json_each(${limited}) AS l WHERE l.value IN (SELECT value FROM json_each(${kept})))))`;
  const isCurrent = (id: Fragment): Fragment =>
    since.stale === null ? fragment`0 = 1` : fragment`${id} NOT IN (SELECT value FROM json_each(${since.stale}))`;
  const statement = build({
    documents: () =>
      gate(
        fragment`(d.judged = 1 AND ((${isCurrent(fragment`d.document`)} AND ${inSight(fragment`d.document`, fragment`d.limited`)}) OR d.document IN (SELECT value FROM json_each(${since.opened}))))`,
      ),
    items: () =>
      gate(
        fragment`(${isCurrent(fragment`i.item`)} AND (i.project IS NULL OR ${every} = 1 OR i.project IN (SELECT value FROM json_each(${seen}))) AND ${inSight(fragment`i.item`, fragment`i.limited`)})`,
      ),
  });
  const text = statement.text.join("?");
  if (made.size === 0 || ![...made].every((one) => text.includes(one.text.join("?"))))
    throw new TypeError("find: a statement over the index carries no sight");
  return state.rows(statementOf(statement));
}
