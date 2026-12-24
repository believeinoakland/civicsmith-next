// Asking for a reading, proposing one, deciding on a proposal, and stating a reading: each judged and written in one
// transaction, after whatever it had to wait for.
import { canonicalExtent } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import { askForWork, judgeUptake, newProposalId, type Uptake } from "@civicsmith/kernel-work";
import type * as C from "../../contract.ts";
import type { Handlers } from "../ops.ts";
import { offersGrade, type PROPOSING_OPS, READING_WORK } from "../ops-proposing.ts";
import { pageOf } from "../pages.ts";
import { askForParts } from "../parts/index.ts";
import { placeIn } from "../places.ts";
import {
  actRefused,
  documentInUse,
  type HeldText,
  purposeSeen,
  sessionRefused,
  standing,
  textInUse,
} from "../standing.ts";
import { asJson, type State } from "../state.ts";
import { accept, MEASUREMENT_TEXT_MAX, must, REASON_MAX, refuse, wordsOf } from "../values.ts";
import { gradeOf } from "./earned.ts";
import { type Judged, judgeNames, judgeProposed } from "./judged.ts";
import { documentsThatName } from "./naming.ts";
import {
  askedRow,
  contentOfProposal,
  decide,
  digestOfProposal,
  openProposal,
  openProposals,
  type ProposalRow,
  putAsked,
  putProposal,
} from "./proposals.ts";
import { putStated, type StatedRow, statedBefore, statedRow, statedShown, statedWithheld, withdraw } from "./stated.ts";

/** What a section's op answers, or the refusals of its contract. */
type AnswerOf<O> = O extends Op<infer _A, infer T, infer K, infer _N> ? Outcome<T, K, OffendingItems> : never;

/** Whether the program named is one a caller of this class names: the assistant always says which, a member never does,
 *  since a reading of theirs is no machine's. */
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
function isProgramTold(ctx: CallContext, machine: C.ReadingProposal["machine"]): boolean {
  if (ctx.class !== "assistant") return machine === null;
  return (
    machine !== null && [machine.function, machine.version].every((one) => wordsOf(one, MEASUREMENT_TEXT_MAX) === one)
  );
}

/** Whether a cleaned text is taken up of a place whose own text is no longer the one that was cleaned. Its words are none
 *  of the document's, so nothing else tells. */
function isOfAnotherText(
  state: State,
  held: HeldText,
  row: ProposalRow,
  { proposes }: C.ReadingProposal,
  says: Judged,
): boolean {
  if (proposes.of !== "cleaned" || says.of !== "cleaned") return false;
  const place = placeIn(state, held, proposes.place);
  const isSamePlace = place.ok && canonicalExtent(place.value) === canonicalExtent(says.place);
  return isSamePlace && says.digest !== digestOfProposal(state, row);
}
/** Takes a proposal up, in the act's transaction. */
function take(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  row: ProposalRow,
  taken: Uptake<C.ReadingProposal>,
): AnswerOf<typeof C.acceptReading> {
  const document = documentInUse(state, ctx, row.document);
  if (!document.ok) {
    if (document.code === "document_not_in_use") return document as never;
    return refuse("proposal_unknown");
  }
  const sent = contentOfProposal(state, row);
  const { uptake } = taken;
  const content = uptake === "as_proposed" ? sent : taken.content;
  // Another document's reading, or another kind of thing, is no edit of this proposal.
  if (content.document !== sent.document || content.proposes.of !== sent.proposes.of)
    return refuse("arguments_malformed");
  if (offersGrade(content)) return refuse("grade_offered");
  const held = textInUse(state, ctx, row.document);
  if (!held.ok) return refuse("quote_not_there");
  // What a member edited or wrote is theirs, and is held to no program's measurement.
  const judged = judgeProposed(
    state,
    ctx,
    held.value,
    content.proposes,
    uptake === "as_proposed" ? sent.machine : null,
  );
  if (!judged.ok) return (judged.code === "text_waiting" ? refuse("quote_not_there") : judged) as never;
  const says = judged.value;
  if (uptake !== "own_words" && isOfAnotherText(state, held.value, row, sent, says)) return refuse("quote_not_there");
  const from = { proposal: row.proposal, uptake };
  decide(state, tx, row.proposal, ctx.caller, { uptake });
  if (says.of === "parts") {
    const parts = askForParts(state, tx, ctx, held.value.document, says.parts, says.for, from);
    return accept({ taken: "parts", parts });
  }
  const stated = putStated(state, tx, held.value, ctx.caller, says, { ...from, machine: sent.machine }, null);
  return accept({ taken: "stated", reading: shownNow(state, stated) });
}
function shownNow(state: State, stated: string): C.StatedReading {
  const row = statedRow(state, stated);
  if (row === null) throw new TypeError("acquisition: a reading just stated is not held");
  return statedShown(state, row);
}

export const proposingHandlers: Handlers<typeof PROPOSING_OPS> = {
  askForReading: async (state, ctx, asked) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const held = textInUse(state, ctx, asked.document);
    if (!held.ok) return held;
    if (asked.part !== null) {
      const place = placeIn(state, held.value, asked.part);
      if (!place.ok) return place;
    }
    if (asked.for !== null && !purposeSeen(state, ctx, asked.for)) return refuse("purpose_unknown");
    const { document } = held.value;
    const made = await askForWork(state.given.work, ctx, READING_WORK, { ...asked, document }, document);
    if (!made.ok) {
      if (made.code === "kind_not_asked") throw new TypeError("acquisition: its own kind of work is not bound");
      return refuse(made.code);
    }
    const { request } = made.value;
    state.transact(ctx, (tx) => {
      // It may have been removed meanwhile, and nothing is kept of a document that is gone.
      if (standing(state, ctx, document).is !== "unknown") putAsked(state, tx, request, { document, by: ctx.caller });
      return accept(true);
    });
    return accept({ request });
  },

  proposeReading: async (state, ctx, { request, proposal }) =>
    state.transact(ctx, (tx): AnswerOf<typeof C.proposeReading> => {
      const held = textInUse(state, ctx, proposal.document);
      if (!held.ok) return held;
      const { document } = held.value;
      const asked = request === null ? null : askedRow(state, request);
      if (asked !== null && asked.document !== document) return refuse("arguments_malformed");
      if (!isProgramTold(ctx, proposal.machine)) return refuse("program_misstated");
      if (offersGrade(proposal)) return refuse("grade_offered");
      const judged = judgeProposed(state, ctx, held.value, proposal.proposes, proposal.machine);
      if (!judged.ok) return judged;
      const says = judged.value;
      const id = newProposalId(state.given.work);
      // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
      const by = ctx.class === "assistant" ? null : ctx.caller;
      const digest = says.of === "cleaned" ? says.digest : null;
      putProposal(state, tx, { proposal: id, document, request, by }, { ...proposal, document }, digest);
      return accept({ proposal: id, grades: says.of === "names" ? says.names.map(gradeOf) : [] });
    }),

  openReadingProposals: async (state, ctx, asked) => openProposals(state, ctx, asked),

  acceptReading: async (state, ctx, { proposal, taken }) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    must(judgeUptake(READING_WORK, taken), "how a reading was taken up");
    const made = state.transact(ctx, (tx) => {
      const row = openProposal(state, ctx, proposal);
      return row === null ? refuse("proposal_unknown") : take(state, tx, ctx, row, taken);
    });
    if (made.ok) await arm(state.given.scheduler);
    return made;
  },

  declineReading: async (state, ctx, { proposal, reason }) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    return state.transact(ctx, (tx): AnswerOf<typeof C.declineReading> => {
      const row = openProposal(state, ctx, proposal);
      if (row === null) return refuse("proposal_unknown");
      const at = decide(state, tx, row.proposal, ctx.caller, { setAside: reason });
      return accept({ proposal: row.proposal, by: ctx.caller, at, reason });
    });
  },

  stateReading: async (state, ctx, sent) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const justification = wordsOf(sent.justification, REASON_MAX);
    const made = state.transact(ctx, (tx): AnswerOf<typeof C.stateReading> => {
      const held = textInUse(state, ctx, sent.document);
      if (!held.ok) return held;
      if (offersGrade(sent)) return refuse("grade_offered");
      const names = judgeNames(state, held.value, sent.names);
      if (!names.ok) return names;
      if (justification === null) return refuse("words_malformed");
      const says = { of: "names", names: names.value } as const;
      return accept(shownNow(state, putStated(state, tx, held.value, ctx.caller, says, null, justification)));
    });
    if (made.ok) await arm(state.given.scheduler);
    return made;
  },

  withdrawStated: async (state, ctx, sent) => {
    const refused = sessionRefused(ctx);
    if (refused !== null) return refuse(refused);
    const reason = wordsOf(sent.reason, REASON_MAX);
    return state.transact(ctx, (tx): AnswerOf<typeof C.withdrawStated> => {
      const row = statedRow(state, sent.stated);
      if (row === null || row.by !== ctx.caller || standing(state, ctx, row.document).is === "unknown")
        return refuse("stated_unknown");
      if (reason === null) return refuse("words_malformed");
      withdraw(state, tx, row, reason);
      const now = statedRow(state, row.stated) ?? row;
      // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
      return accept(textInUse(state, ctx, row.document).ok ? statedShown(state, now) : statedWithheld(now));
    });
  },

  statedReadings: async (state, ctx, { document, after, limit }) => {
    const one = documentInUse(state, ctx, document);
    // A source never captured has nothing to state readings of, and says so by none.
    if (!one.ok && one.code !== "nothing_captured") return one as never;
    const id = one.ok ? one.value.document : document;
    const hasText = one.ok && textInUse(state, ctx, id).ok;
    return pageOf<StatedRow, C.StatedReading>(
      state,
      ctx,
      { list: ["stated_readings", id], after, limit, says: ({ holds }) => asJson(holds), atOnce: 8 },
      (from, most) => (hasText ? statedBefore(state, id, Number(from?.[0] ?? Number.MAX_SAFE_INTEGER), most) : []),
      (row) => ({ order: [row.n], item: statedShown(state, row) }),
    );
  },

  documentsNaming: async (state, ctx, asked) => documentsThatName(state, ctx, asked),
};
