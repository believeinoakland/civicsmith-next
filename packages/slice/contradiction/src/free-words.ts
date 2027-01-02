// Where a machine's own words stand in what it judged and recommended, and what is told, kept and removed of them: why it
// judged a pair as it did, and why it recommended a respect, each beside what is proposed.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { askHoldOf, type Row, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import {
  askedToForget,
  freeWordsOf,
  type MadeBy,
  proposalsTold,
  type SetAside,
  type Uptake,
  type WordsForgetter,
  withoutFreeWords,
} from "@civicsmith/kernel-work";
import type { JudgedNoConflict, RecommendationShown } from "../contract.ts";
import { type Act, actsSeen, type Candidate, textsOf, whyRaised } from "./candidate.ts";
import { clear, keepHold } from "./clearing.ts";
import { accept, type Judged } from "./outcome.ts";
import type { Eyes } from "./sight.ts";
import { type ContradictionState, runIn } from "./state.ts";
import { ACT, CANDIDATE, REASONS, RECOMMENDATION, WORDS } from "./tables.ts";
import { asData, bit, json } from "./values.ts";

type Respects = { readonly respects: RecommendationShown["respects"] };
// canon:3c03sk — Proposal
const RAISED = freeWordsOf<{ readonly reason: string }>({ reason: "beside" });
const RECOMMENDED = freeWordsOf<Respects>({ "respects.*.respect": null, "respects.*.reason": "beside" });
/** That a member took from it, with none of its words. */
const TAKEN: Uptake<JsonValue> = { uptake: "own_words", content: null };
const ANY = { proposal: { reason: "any" } } as const;

/** Whether what somebody sends may leave out why: a machine's may, and a member's never. */
// canon:5sn82d — The assistant never writes a member's reason, and tells why it thought there was one only to a member who may see what that rests on
export const mayGiveNone = (eyes: Eyes, reason: string): boolean => reason === "" && eyes.ctx.class !== "interface";

/** What a call is told of a machine's own words, for one answer and before anything is waited for: a text of nothing
 *  where it may not see all that the run had read, as where the machine gave none. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export type Tells = {
  /** Why a candidate was raised; to who may be told it, `null` once that was expunged. */
  readonly why: (one: Candidate) => string | null;
  /** The respects of a recommendation that is the call's to see (`seesRecommendation`); and why it was set aside, which
   *  another isn't told who may not see all of that. */
  readonly recommended: (
    made: MadeBy,
    held: RecommendationShown["respects"],
    aside: SetAside | null,
  ) => Respects & { readonly aside: SetAside | null };
  /** Whether what was so made rests on nothing kept from the call. */
  readonly sees: (made: MadeBy) => boolean;
};
export function tellingTo({ state, ctx }: Eyes): Tells {
  const { work } = state.given;
  const raised = proposalsTold(work, ctx, RAISED);
  const recommended = proposalsTold(work, ctx, RECOMMENDED);
  const sees: Tells["sees"] = (made) => raised(made, ANY) === ANY;
  return {
    sees,
    // Nor does it tell that words went which the call wasn't told.
    why: (one) => (sees(one) ? whyRaised(state, one) : ""),
    // What a member takes is the respect, in words of their own, and never the machine's: those stay the machine's.
    recommended: (made, respects, aside) => {
      const told = recommended(made, { proposal: { respects }, aside }, TAKEN);
      return told === null ? { respects: [], aside: null } : { respects: told.proposal.respects, aside: told.aside };
    },
  };
}

/** A judgment that two sides are no conflict, as a call that sees both is told it. */
export const noConflictOf = ({ why }: Tells, one: Candidate): JudgedNoConflict => ({
  judged: one.id,
  label: one.label === "precision" ? "precision" : "unrelated",
  by: one.machine ? "machine" : { member: one.by },
  reason: why(one),
  at: one.at,
  readInPart: one.inPart,
});

/** The acts on a candidate that the call is told of, the newest first, and which of them may say what they wrote. Left out
 *  is that somebody expunged words of a machine's, or why a recommendation was set aside, where the call isn't told
 *  them: that some went would tell it that some were hidden. Whoever named them as they did so goes on reading that, and
 *  why they did. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:m3nb22 — A count is a disclosure
export function actsTold(eyes: Eyes, one: Candidate): readonly (Act & { readonly isWordTold: boolean })[] {
  const { state, ctx } = eyes;
  const { sees } = tellingTo(eyes);
  const acts = actsSeen(eyes, one.id);
  const seesRecommended = (proposal: string | null): boolean => {
    const row = state.row(sql`SELECT by_actor, machine, at FROM ${RECOMMENDATION} WHERE proposal = ${proposal}`);
    return row === null || sees({ by: String(row.by_actor), machine: bit(row.machine), at: asData(row.at) });
  };
  return acts.flatMap((act) => {
    const { did, by, said, recommendation } = act;
    const isTheirs = by === ctx.caller;
    if (did === "recommendation_set_aside")
      return [{ ...act, isWordTold: isTheirs || seesRecommended(recommendation) }];
    // Whoever set it aside knows what they wrote, and is told that it went.
    const isOwn = acts.some(
      (each) =>
        each.did === "recommendation_set_aside" && each.recommendation === recommendation && each.by === ctx.caller,
    );
    // Nor is it told to whoever expunged them by naming the same words elsewhere, not knowing that they stood here too.
    const isUntold =
      (said.ofRaised === true && !sees(one)) ||
      (did === "expunged" &&
        recommendation !== null &&
        !(said.ofAside === true && isOwn) &&
        !seesRecommended(recommendation));
    return isUntold && !(isTheirs && textsOf(state, act.act).words !== null) ? [] : [{ ...act, isWordTold: true }];
  });
}

// ---- once something that a run had read is expunged ----

/** Removes for good the machine's own words of all that one run judged and recommended from an instant on, by the hold's
 *  answer for the whole team, since what they rest on is another thing than the sides: why each candidate was raised, or
 *  judged none; why each respect was recommended; and why a recommendation was set aside. What was judged, recommended
 *  and done stays. A text of nothing stands in the place of each, as where the machine gave none. */
// canon:2fvj3r — Expunging
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetWords =
  (state: ContradictionState): WordsForgetter =>
  ({ by, from }, on) => {
    const { ground, by: member } = on;
    return askHoldOf(state.given.store, askedToForget(on), (hold) =>
      state.transact(null, (tx) => {
        const clearing = { tx, by: member, ground, hold };
        const went = new Set<string>();
        /** Removes the rows a statement finds that hold some, each by the columns of its key, and writes what is left. */
        const remove = (
          table: TableDeclaration,
          rows: Statement,
          keyOf: (row: Row) => Row,
          leave: (row: Row) => "all" | Statement | null,
        ): Judged<true, "hold_in_place" | "hold_unknown" | "ground_incomplete"> => {
          for (const row of runIn(tx, rows)) {
            const left = leave(row);
            if (left === "all") continue;
            const cleared = clear(clearing, table, keyOf(row));
            if (!cleared.ok) return cleared;
            if (left !== null) runIn(tx, left);
            went.add(String(row.candidate));
          }
          return accept(true);
        };
        const ofWords = ({ act = null, candidate = null, beside = null }: Row): Row => ({ act, candidate, beside });
        const its = sql`SELECT proposal FROM ${RECOMMENDATION} WHERE by_actor = ${by} AND machine = 1 AND at >= ${from}`;
        const proposals = JSON.stringify(runIn(tx, its).map(({ proposal }) => proposal));
        const raised = remove(
          WORDS,
          sql`SELECT w.* FROM ${WORDS} w JOIN ${CANDIDATE} c ON c.candidate = w.act WHERE c.raised_by = ${by} AND c.machine = 1 AND c.at >= ${from} AND w.words <> ''`,
          ofWords,
          (row) =>
            sql`INSERT INTO ${WORDS} (act, candidate, question, beside, words) VALUES (${row.act ?? null}, ${row.candidate ?? null}, ${row.question ?? null}, ${row.beside ?? null}, '')`,
        );
        if (!raised.ok) return raised;
        const recommended = remove(
          REASONS,
          sql`SELECT * FROM ${REASONS} WHERE proposal IN (SELECT value FROM json_each(${proposals}))`,
          ({ proposal = null, candidate = null }) => ({ proposal, candidate }),
          (row) => {
            const held: Respects = { respects: json(row.reasons) };
            const left = withoutFreeWords(RECOMMENDED, held);
            if (left === held) return "all";
            const reasons = canonicalJson(left?.respects ?? []);
            return sql`INSERT INTO ${REASONS} (proposal, candidate, reasons) VALUES (${row.proposal ?? null}, ${row.candidate ?? null}, ${reasons})`;
          },
        );
        if (!recommended.ok) return recommended;
        const asides = remove(
          WORDS,
          sql`SELECT w.* FROM ${WORDS} w JOIN ${ACT} a ON a.act = w.act WHERE a.did = 'recommendation_set_aside' AND a.recommendation IN (SELECT value FROM json_each(${proposals}))`,
          ofWords,
          () => null,
        );
        if (!asides.ok) return asides;
        for (const candidate of went) keepHold(state, tx, clearing, candidate);
        return accept(went.size > 0);
      }),
    );
  };
