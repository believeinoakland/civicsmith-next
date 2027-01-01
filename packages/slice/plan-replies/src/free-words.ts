// Where an AI's own words stand in an option it proposes, what a call is told of each proposal, and what goes of those words
// once something that their run had read went.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { despiteHoldWithWords, forgetsWords } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import {
  freeWordsOf,
  proposalsTold,
  type SetAside,
  type Uptake,
  type WordsForgetter,
  type WorkProposalId,
  withoutFreeWords,
} from "@civicsmith/kernel-work";
import {
  type AdoptedFrom,
  adoptedProposal,
  forgetsProposed,
  type OptionId,
  type OptionProposal,
  type PlanAt,
} from "@civicsmith/slice-plans";
import { tellsOfSource } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { namesSeen } from "./sight.ts";
import { type Held, runIn, State } from "./state.ts";
import { PROPOSAL, WORDS } from "./tables.ts";
import { accept } from "./values.ts";

/** What an option says is what is proposed, more of it (`detail`) too: a text of nothing there, where another has `null`,
 *  would tell that something is hidden. Why alone stands beside it. How long before an event a day is takes any words in
 *  place of days. Every other text is an id that is looked up, a day, or a word of a closed list or a form. */
// canon:3c03sk — Proposal
export const OPTION_FREE_WORDS: typeof C.OPTION_FREE_WORDS = freeWordsOf<OptionProposal>({
  "states.summary": "whole",
  "states.detail": "whole",
  "states.to.role": "whole",
  "states.to.name": "whole",
  "states.to.described.words": "whole",
  "states.dates.*.says": "whole",
  "states.dates.*.basis.lead.closures": "whole",
  "states.dates.*.basis.lead.units": "whole",
  why: "beside",
  "from.*": null,
  plan: null,
  "states.category": null,
  "states.lobbies.restores": null,
  "states.serves.*": null,
  "states.takesUp": null,
  "states.tier": null,
  "states.to.is": null,
  "states.to.of": null,
  "states.to.office": null,
  "states.to.outlet": null,
  "states.to.described.drafted.draft": null,
  "states.dates.*.basis.basis": null,
  "states.dates.*.basis.rule": null,
  "states.dates.*.basis.office": null,
  "states.dates.*.basis.office.venue": null,
  "states.dates.*.basis.precedes": null,
  "states.dates.*.basis.said": null,
  "states.dates.*.basis.statedBy": null,
  "states.dates.*.basis.lead.count": null,
  "states.dates.*.basis.cites": null,
  "states.dates.*.basis.date": null,
  "states.dates.*.basis.date.precision": null,
  "states.dates.*.basis.date.value": null,
  "states.dates.*.basis.date.zone": null,
  "states.dates.*.basis.anchor.event": null,
  "states.dates.*.basis.anchor.at": null,
  "states.dates.*.basis.anchor.at.precision": null,
  "states.dates.*.basis.anchor.at.value": null,
  "states.dates.*.basis.anchor.at.zone": null,
});

type Taken = Pick<AdoptedFrom, "uptake" | "left">;
const PLACES = [...OPTION_FREE_WORDS.whole, ...OPTION_FREE_WORDS.beside];
/** Of an edit, the places at which it leaves the words as they were proposed. The option keeps neither what it was reasoned
 *  from nor why, so an edit that names other things there leaves nothing: who may see it whole could be told by nobody. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function leftIn(proposed: OptionProposal, taken: Uptake<OptionProposal>): readonly string[] {
  if (taken.uptake === "as_proposed" || canonicalJson(taken.content.from) !== canonicalJson(proposed.from)) return [];
  const held = proposed as unknown as JsonValue;
  const edit = { uptake: "edited", content: taken.content as unknown as JsonValue } as const;
  return PLACES.filter((place) => withoutFreeWords({ whole: [], beside: [place] }, held, edit) === held);
}
/** How one was taken up, as `kernel/work` judges it: its words are gone wherever they weren't left as they were. */
const howTaken = (proposed: JsonValue, { uptake, left }: Taken): Uptake<JsonValue> =>
  uptake === "as_proposed"
    ? { uptake }
    : {
        uptake,
        content: withoutFreeWords({ whole: [], beside: PLACES.filter((place) => !left.includes(place)) }, proposed),
      };

/** What a call is told of one proposal of a plan that it sees. `withheld` where it would be told of it, but may not see
 *  something that it names; `null` where it isn't told that there is one, of which it is told nothing at all. */
export type Telling = {
  readonly told: C.OptionProposed | "withheld" | null;
  /** Why it had been set aside, where the call is told that: it is judged apart, since it stays once the words are gone. */
  readonly why: string | null;
};
/** What tells each proposal of one answer to a call: made anew for the next, and before anything is waited for. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function tellingTo(state: State, ctx: CallContext): (at: PlanAt, held: Held) => Telling {
  const { given } = state;
  const tells = proposalsTold(given.work, ctx, OPTION_FREE_WORDS);
  type Words = { readonly proposal: JsonValue; readonly aside: SetAside | null };
  return (at, held) => {
    const { machine, aside } = held;
    const made = { by: held.by, machine, at: held.at as C.OptionProposed["at"] };
    const judged = (states: OptionProposal | null, taken: Uptake<JsonValue> | null = null): Words | null =>
      tells(made, { proposal: states as unknown as JsonValue, aside }, taken);
    const why = tells(made, { proposal: {}, aside })?.aside?.reason ?? null;
    /** The words that are told with why it was set aside, and whether something it names is hidden by the option. */
    let words: Words | null;
    let isWithheld = false;
    if (held.option === null) words = judged(held.states);
    else {
      const now = adoptedProposal(given.plans, ctx, held.option as OptionId);
      if (now === null) return { told: null, why: null };
      isWithheld = now.gone === "withheld";
      if (now.gone === null) words = judged(now.proposed, howTaken(now.proposed as unknown as JsonValue, now));
      // What was taken as proposed is the member's, its words gone or not: nobody is kept from hearing that it was.
      else words = now.uptake === "as_proposed" ? { proposal: null, aside } : judged(null);
    }
    if (words === null) return { told: null, why };
    if (
      isWithheld ||
      (at.reads === "opened" && at.project !== null && tellsOfSource(given.stances, at.project, held.proposal, [])) ||
      !namesSeen(state, ctx, at, held.names, made.at)
    )
      return { told: "withheld", why };
    const states = words.proposal as unknown as OptionProposal | null;
    const became =
      held.option !== null ? { option: held.option as OptionId } : held.stands === "set_aside" ? "set_aside" : null;
    const told: C.OptionProposed = {
      proposal: held.proposal as WorkProposalId,
      states,
      run: held.run as RunId | null,
      instructions: held.instructions,
      machine,
      by: held.by as C.OptionProposed["by"],
      at: held.at as C.OptionProposed["at"],
      became,
      // Why may quote what the words said, and goes with them. No machine is told of it, or it would draw on it.
      ...(words.aside === null || ctx.class === "assistant"
        ? {}
        : { aside: states === null ? { ...words.aside, reason: null } : words.aside }),
      ...(held.taken === null || ctx.class === "assistant" ? {} : { taken: held.taken }),
    };
    return { told, why };
  };
}

/** Removes the words of what one run proposed, by the hold's answer for the whole team, since what they rest on is another
 *  thing than their plan: here all of one that nobody took up, and why one had been set aside; then, in a transaction of
 *  its own, what `slice/plans` holds beside an option. A stop between the two leaves the rest for when it is asked again. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function forgetOptionWords(state: State): WordsForgetter {
  const here = forgetsWords({
    store: state.given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const { proposal } of runIn(
        tx,
        sql`SELECT proposal FROM ${WORDS} WHERE proposal IN (SELECT proposal FROM ${PROPOSAL} WHERE machine = 1 AND by_actor = ${by} AND at >= ${from})`,
      ))
        rows.take(WORDS, { proposal: String(proposal) });
    },
  });
  const beside = forgetsProposed(state.given.plans, OPTION_FREE_WORDS);
  return async (of, on) => {
    const own = await here(of, on);
    if (!own.ok) return own;
    const its = await beside(of, on);
    return its.ok ? accept(own.value || its.value) : its;
  };
}
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const optionWordsExpungedUnderHold: typeof C.optionWordsExpungedUnderHold = (replies, after, limit) =>
  despiteHoldWithWords(State.of(replies).given.store, PACKAGE_NAME, [], [WORDS], after, limit);
