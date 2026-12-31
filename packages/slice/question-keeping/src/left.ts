// What a litigation hold alone keeps of an AI's words on a question, once a member who isn't told them removed as
// confidential what they are told: how it is found, which whoever reads the history asks too, and its going for good once
// no hold stands. Nothing is written of it as it is left: the history says by which act it was.
import { type Actor, expunge, sql, transact } from "@civicsmith/kernel-store";
import type { LeftWordsTaker } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./declare.ts";
import { surfacedAs } from "./open.ts";
import { madeIn, type Raised, raisedOf } from "./raised.ts";
import { anyViewOf, runIn, type State } from "./state.ts";
import { ACT, ACT_WORDS, SURFACED } from "./tables.ts";
import { accept, must, orNull } from "./values.ts";

/** A place in the history, and whose act is meant by it. */
type Placed = { readonly place: number; readonly by: Actor };
type Emptying = Placed & { readonly at: string };
/** Each expunging of a question as confidential that empties the reasons of its past acts, oldest first. One of a
 *  suggestion empties those on that suggestion alone. */
const emptyings = (state: State, question: C.QuestionId): readonly Emptying[] =>
  state
    .rows(
      sql`SELECT place, by_actor, at FROM ${ACT} WHERE question = ${question} AND did = 'expunged' AND proposal IS NULL AND json_extract(ground, '$.ground') = 'confidential' ORDER BY place`,
    )
    .map((row) => ({ place: Number(row.place), by: String(row.by_actor) as Actor, at: String(row.at) }));

/** By whose act a line that holds a run's words is left, by its place: with no hold that act would have taken it. `null`
 *  where none came after the line. An act that removed why an AI raised the question too wrote a line of that first, which
 *  the next, of the same act, never emptied; another act of theirs takes it, being their own. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function leftBy(state: State, line: number): Actor | null {
  const [row] = state.rows(sql`SELECT question, did, by_actor, at FROM ${ACT} WHERE place = ${line}`);
  if (row === undefined) return null;
  const isSameAct = ({ by, at }: Emptying) => row.did === "expunged" && row.by_actor === by && row.at === at;
  const after = emptyings(state, String(row.question) as C.QuestionId).filter(({ place }) => place > line);
  return after.find((one) => !isSameAct(one))?.by ?? null;
}

/** Whether such an act left the digest of the words that a question was surfaced in: a member had given it others by
 *  then, whatever words it was given since. It stays while a member's own words in the history are the same. */
function isDigestLeft(state: State, question: C.QuestionId, raised: Raised): boolean {
  const last = emptyings(state, question).at(-1);
  if (raised.isTheirs || last === undefined) return false;
  const [row] = state.rows(sql`SELECT same_as FROM ${SURFACED} WHERE question = ${question} AND same_as IS NOT NULL`);
  if (row === undefined) return false;
  const words = raised.words ?? orNull(anyViewOf(state, state.given.whole(), question)?.fields.title);
  if (words === null || row.same_as === surfacedAs(words)) return false;
  const lines = state.rows(
    sql`SELECT a.*, w.words FROM ${ACT} AS a LEFT JOIN ${ACT_WORDS} AS w ON w.place = a.place WHERE a.question = ${question} AND a.did IN ('reworded', 'taken_up')`,
  );
  const isSaid = (said: string | null) => said !== null && surfacedAs(said) === row.same_as;
  if (lines.some((line) => madeIn(line, raised) === null && isSaid(orNull(line.words)))) return false;
  return lines.some((line) => Number(line.place) < last.place && madeIn(line, raised) !== null);
}

/** Takes for good what is left, each line with what else it says, as the act that left it would have. A digest goes
 *  without a tombstone, being no words. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const takeLeftWords =
  (state: State): LeftWordsTaker =>
  (hold, most) => {
    const lines: Placed[] = [];
    const digests: string[] = [];
    for (const row of state.rows(
      sql`SELECT DISTINCT question FROM ${ACT} WHERE did = 'expunged' AND proposal IS NULL AND json_extract(ground, '$.ground') = 'confidential' ORDER BY question`,
    )) {
      if (lines.length + digests.length >= most) break;
      const question = String(row.question) as C.QuestionId;
      const raised = raisedOf(state, question);
      if (raised === null) continue;
      for (const line of state.rows(
        sql`SELECT a.* FROM ${ACT_WORDS} AS w JOIN ${ACT} AS a ON a.place = w.place WHERE w.question = ${question} AND a.proposal IS NULL ORDER BY a.place`,
      )) {
        const place = Number(line.place);
        const by = madeIn(line, raised) === null ? null : leftBy(state, place);
        if (by !== null) lines.push({ place, by });
      }
      if (isDigestLeft(state, question, raised)) digests.push(question);
    }
    const taken = lines.slice(0, most);
    const emptied = digests.slice(0, most - taken.length);
    if (taken.length + emptied.length === 0) return 0;
    return must(
      transact(state.given.store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => {
        for (const { place, by } of taken)
          must(expunge(tx, ACT_WORDS, { place }, { ground: "confidential" }, by, hold), "what a hold kept");
        for (const question of emptied)
          runIn(tx, sql`UPDATE ${SURFACED} SET same_as = NULL WHERE question = ${question}`);
        return accept(taken.length + emptied.length);
      }),
      "a transaction",
    );
  };
