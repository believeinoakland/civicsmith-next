// The words of a proposal that rest on what a machine's run had read: its own, as far as no member made them theirs, and why
// it was set aside. Such words may rest on another thing than their action, so what is confidential in them goes by the whole
// team's holds, though a member removes what they stand with: into a locked copy under any, and where these can't be read,
// or nothing judges locks (`registerLocks` of `kernel/store`) and one stands, it stays.
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type Transaction,
  tombstonesFor,
} from "@civicsmith/kernel-store";
import { type LeftWordsTaker, type Uptake, withoutFreeWords } from "@civicsmith/kernel-work";
import { ACTION_FREE_WORDS } from "./declare.ts";
import { type Audience, audienceOf, readingAll, removedBy } from "./gone.ts";
import { ITSELF, runIn, type State } from "./state.ts";
import { PROPOSAL, PROPOSED } from "./tables.ts";
import { accept, jsonOf, must, refuse } from "./values.ts";

/** Why such words stay, `null` where they go too: a hold that locks nothing stands somewhere in the team, or that
 *  can't be told. */
export type Staying = "hold_in_place" | "hold_unknown" | null;
export const stayingBy = ({ ground }: ExpungeGround, stands: boolean | null): Staying =>
  ground !== "confidential" || stands === false ? null : stands === null ? "hold_unknown" : "hold_in_place";

const madeOf = (row: Row) => (row.made === null ? null : jsonOf<Uptake<JsonValue>>(row.made));
const says = (content: JsonValue, made: Uptake<JsonValue> | null): boolean =>
  withoutFreeWords(ACTION_FREE_WORDS, content, made) !== content;
/** Whether a proposal still holds any, by its row. */
export const isResting = (row: Row): boolean =>
  Number(row.machine) === 1 && (row.why !== null || says(jsonOf(row.content), madeOf(row)));

const EVERY_PLACE = [...ACTION_FREE_WORDS.whole, ...ACTION_FREE_WORDS.beside];
/** What is proposed without the words that a member made theirs. */
function withoutTheirs(content: JsonValue, made: Uptake<JsonValue> | null): JsonValue {
  if (made === null) return content;
  const at = (beside: readonly string[]) => ({ whole: [], beside });
  const theirs = EVERY_PLACE.filter((place) => withoutFreeWords(at([place]), content, made) === content);
  return withoutFreeWords(at(theirs), content) ?? content;
}

type Going = { readonly proposal: string; readonly action: string };
type Under = { readonly ground: ExpungeGround; readonly hold: HoldAnswer; readonly staying: Staying };
type Barred = "hold_in_place" | "hold_unknown" | "ground_incomplete";
/** Takes the words of one proposal, named or beside something named, and returns who may be told that they went, `null`
 *  where none did. Where such words stay, those that a member made theirs go, and why the member had set it aside themselves; the
 *  rest stays in silence, told only to whoever may be told all of it (`is_left`). Where the member is told all of it, that
 *  is refused, so that nobody is told that words went which they can still read. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function takeWords(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { proposal, action }: Going,
  { ground, hold, staying }: Under,
  isNamed: boolean,
): Outcome<Audience | null, Barred> {
  const [row] = runIn(
    tx,
    sql`SELECT p.*, d.content, d.why, d.made, d.is_left FROM ${PROPOSAL} p JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE p.proposal = ${proposal}`,
  );
  if (row === undefined) return accept(null);
  const isToldAll = readingAll(state, ctx)(row);
  // What stayed as they removed it is as gone to them, so it is passed over like that.
  if (isNamed && Number(row.machine) === 1 && !isToldAll && removedBy(state, ctx, row)) return accept(null);
  const isLeft = staying !== null && isResting(row);
  if (isLeft && isToldAll) return refuse(staying);
  const audience = audienceOf(row);
  // Whoever wrote why it was set aside is told once that it went, as they would be where nothing is kept of it: not again
  // as the rest goes.
  const told = Number(row.is_left) === 1 ? { ...audience, asideBy: null } : audience;
  const content = jsonOf<JsonValue>(row.content);
  const left = isLeft ? withoutTheirs(content, madeOf(row)) : null;
  const why = audience.asideBy === ctx.caller ? null : (row.why ?? null);
  const isStanding = left !== null && (why !== null || says(left, null));
  const gone = expunge(tx, PROPOSED, { proposal, action }, ground, ctx.caller, hold);
  if (!gone.ok) {
    const { code } = gone;
    if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
    throw new TypeError(`action-dates: an expunging was refused (${code})`);
  }
  if (!isStanding) return accept(told);
  runIn(
    tx,
    sql`INSERT INTO ${PROPOSED} (proposal, action, content, why, is_left) VALUES (${proposal}, ${action}, ${canonicalJson(left)}, ${why}, 1)`,
  );
  // Of one that is all kept as it was nobody is told, and the tombstone alone says whose act it was, by which it goes later.
  return accept(row.made === null && why === row.why ? null : told);
}

/** Takes for good what a hold kept as somebody removed the rest, whole, once no hold stands: what a member made theirs of
 *  it since stands on the action. It goes in the name of whoever removed the rest, by the last tombstone. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const takeLeftWords =
  (state: State): LeftWordsTaker =>
  (hold, most) => {
    const left = state.rows(sql`SELECT proposal FROM ${PROPOSED} WHERE is_left = 1 ORDER BY proposal LIMIT ${most}`);
    if (left.length === 0) return 0;
    state.transact(null, (tx) => {
      for (const row of left) {
        const key = { proposal: String(row.proposal) };
        const { tombstones } = must(
          tombstonesFor(state.given.store, PROPOSED, key, 0, 1000),
          "a proposal's tombstones",
        );
        const by = tombstones.at(-1)?.by ?? ITSELF;
        must(expunge(tx, PROPOSED, key, { ground: "confidential" }, by, hold), "what a hold had kept");
      }
      return accept(true);
    });
    return left.length;
  };
