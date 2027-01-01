// What is done with comparisons: a member asks for one, the assistant or a member sends one, a member sets one aside,
// and a comparison is begun from the two sides of a conflict in the record. None says which outcome a norm has.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type ForeignCode, type OffendingItems, shapes } from "@civicsmith/kernel-ops";
import {
  askForWork,
  declareWorkKind,
  isMadeAbout,
  newProposalId,
  type OpenProposal,
  openProposalsShape,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import { contradictionOf } from "@civicsmith/slice-contradiction-acts";
import { questionOf } from "@civicsmith/slice-inquiry";
import { mayBeLaid, type NotAnOffice } from "@civicsmith/slice-norm-answers";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { asideAfter, asideSeen, comparisonRead, holdApart, openAfter, openSeen, putAside } from "./comparisons.ts";
import { type ArgsOf, act, DETERMINATIONS_MAX, look, propose, type RunOf } from "./declare.ts";
import { allOf, Pieces } from "./evidence.ts";
import { actingIn, actorRefused, Eyes, mayAct } from "./eyes.ts";
import { tellingTo, withoutSilent } from "./free-words.ts";
import {
  type ActJudged,
  judgeAct,
  judgeNamed,
  judgeRow,
  type NormUnheld,
  namedTwice,
  normText,
  piecesInRows,
  tooMany,
} from "./judging.ts";
import { idOf, type State } from "./state.ts";
import {
  accept,
  atField,
  lays,
  listOf,
  oneOf,
  orNull,
  overBound,
  parser,
  refuse,
  rowCompared,
  shape,
  text,
} from "./values.ts";
import { textOf } from "./words.ts";

type Judged<T, K extends string> = Outcome<T, K, OffendingItems>;

// ---- the ops ----

const NAMED = { project: text, event: text, office: text } as const;
const isProposal = shape({
  ...NAMED,
  norms: listOf(
    shape({
      ...{ norm: text, portion: orNull(text) },
      rows: listOf(rowCompared),
      found: listOf(shape({ question: text, lays })),
    }),
  ),
  unanswered: listOf(text),
});
const said = shapes.text;
const PIECE = shapes.record("A passage, as a read of its document gave it.", {
  document: said("The document's id."),
  address: said("The passage's address in that document."),
});

export const PARSE = {
  ask: parser<ArgsOf<typeof C.askForComparison>>({
    ...NAMED,
    norms: listOf(shape({ norm: text, portion: orNull(text) })),
  }),
  propose: (input: unknown): Outcome<ArgsOf<typeof C.proposeComparison>, "arguments_malformed"> => {
    const sent = parseProposed<C.ComparisonProposal>(input);
    return sent.ok && !isProposal(sent.value.proposal) ? refuse("arguments_malformed") : sent;
  },
  open: parseProposalsAsked,
  setAside: parseSettingAside,
  from: parser<ArgsOf<typeof C.comparisonFrom>>({ question: text, standard: oneOf("a", "b") }),
};

export const askForComparison: typeof C.askForComparison = act("ask_for_comparison", PARSE.ask, "reversible");
export const proposeComparison: typeof C.proposeComparison = propose("propose_comparison", PARSE.propose, {
  purpose:
    "Sets what norms require beside what an office did, row by row, for a member, with passages found for the questions of each norm's list. It says how the two sit in each row, and never whether the act complied: it has no place for an outcome, nor for a yes or a no. A passage found counts once a member lays it.",
  args: proposedShape(
    shapes.record("The comparison.", {
      project: said("The project it is for."),
      event: said("The event that is the act compared."),
      office: said("The office whose duty it is."),
      norms: shapes.list(
        "Each norm the act is set beside, and one portion of it named apart from another.",
        shapes.record("One norm.", {
          norm: said("The norm's id."),
          portion: shapes.orNull(said("The portion's path, as the norm holds it, or null for the whole norm.")),
          rows: shapes.list(
            "What it requires beside what was done.",
            shapes.record("One row.", {
              requires: PIECE,
              did: shapes.orNull(
                shapes.either("What was done, or null where the record doesn't show it.", [
                  shapes.record("A passage that shows it.", { piece: PIECE }),
                  shapes.record("Over many acts, a calculation that says what it is out of.", {
                    calculation: said("The calculation's id."),
                  }),
                ]),
              ),
              reading: shapes.word("How the two sit: open where that can't be told.", ["aligns", "diverges", "open"]),
              note: shapes.orNull(
                shapes.record("A note on the row, or null.", {
                  words: said("Up to 500 characters."),
                  drafted: shapes.orNull(shapes.json("The mark of a draft it began as; null for none.")),
                }),
              ),
            }),
          ),
          found: shapes.list(
            "Passages found for the questions of the norm's published list; none where it has no list.",
            shapes.record("One thing found.", {
              question: said("The question's key in the list, as a read of the norm's answers gives it."),
              lays: shapes.json("What a member would lay before it, in the form that read_before_laying takes."),
            }),
          ),
        }),
      ),
      unanswered: shapes.list("Questions the record leaves unanswered.", said("One question, up to 500 characters.")),
    }),
  ),
});
export const openComparisons: typeof C.openComparisons = look("open_comparisons", PARSE.open, {
  purpose:
    "Lists the comparisons of acts with norms that no member has drawn on or set aside yet. `removed` names a document from which something that bore on the act's day, or on whether a norm was in force or binds the office, was removed, and the day: say so, and that the answer is what is left.",
  args: openProposalsShape,
});
export const setComparisonAside: typeof C.setComparisonAside = act(
  "set_comparison_aside",
  PARSE.setAside,
  "reversible",
);
export const comparisonFrom: typeof C.comparisonFrom = look("comparison_from", PARSE.from, {
  purpose:
    "Answers the two sides of a conflict in the record as a comparison may start from them: what is required, and what was done, each in the record's words with its source and date.",
  args: shapes.record("Which conflict.", {
    question: said("The question that was opened from the conflict."),
    standard: shapes.word("Which side a member says states the standard.", ["a", "b"]),
  }),
});
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const COMPARISON_WORK: typeof C.COMPARISON_WORK = kindOf(
  declareWorkKind<ArgsOf<typeof C.askForComparison>, C.ComparisonProposal>("comparison", proposeComparison, false),
);
function kindOf<K>(declared: Outcome<K, string>): K {
  if (!declared.ok) throw new TypeError(`determinations: the kind of work was refused (${declared.code})`);
  return declared.value;
}

// ---- what both of the first judge ----

type Named = { readonly norm: string; readonly portion: string | null };
/** The act and the norms a comparison is of, or why it can't be. That none is named, or one twice, makes it malformed:
 *  no outcome is told that a member could put right. */
function judgeCompared(
  eyes: Pick<Eyes, "state" | "ctx">,
  asked: { readonly event: string; readonly office: string; readonly norms: readonly Named[] },
): Judged<
  { readonly act: ActJudged; readonly norms: readonly Named[] },
  "event_unknown" | "entity_unknown" | NotAnOffice | NormUnheld | "arguments_malformed"
> {
  const act = judgeAct(eyes, asked);
  if (!act.ok) return act;
  if (asked.norms.length === 0) return refuse("arguments_malformed", atField("norms"));
  const norms = allOf(asked.norms, (one) => judgeNamed(eyes, one));
  if (!norms.ok) return norms;
  const twice = namedTwice(norms.value);
  return twice === null
    ? accept({ act: act.value, norms: norms.value })
    : refuse("arguments_malformed", { ...atField("norms"), items: [idOf(twice.norm)] });
}

// ---- asking for one ----

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
export const runAsk: RunOf<typeof C.askForComparison> = async (state, ctx, args) => {
  const eyes = actingIn(state, ctx, args.project);
  if (!eyes.ok) return eyes;
  const sized = tooMany({ norms: args.norms.map(() => ({})) });
  if (!sized.ok) return sized;
  const judged = judgeCompared(eyes.value, args);
  if (!judged.ok) return judged;
  // An AI may repeat it in a note, so it is given the id that the asker knew.
  const named = { ...args, event: judged.value.act.event };
  const asked = await askForWork(state.given.work, ctx, COMPARISON_WORK, named, eyes.value.project);
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as ForeignCode);
};

// ---- sending one ----

/** The project of whoever sends one: a member who has joined it, or the assistant at work for one who has. */
function proposingIn(state: State, ctx: CallContext, project: unknown) {
  const answered = gate(state.given.stances, ctx, project);
  if (!answered.ok) return answered;
  const { reads, acts } = answered.value;
  if (reads === "part") return accept(new Eyes(state, ctx, answered.value));
  return refuse(acts.may || acts.why === "not_a_session" ? "not_a_participant" : acts.why);
}
/** Why the first passage found that couldn't be laid is refused, or `null`. */
async function foundBarred(state: State, ctx: CallContext, { project, event, office, norms }: C.ComparisonProposal) {
  for (const { norm, portion, found } of norms)
    for (const { question, lays: laid } of found) {
      const of = { ...{ project, event, office, norm, portion }, question };
      const may = await mayBeLaid(state.given.answers, ctx, of, laid);
      if (!may.ok) return may;
    }
  return null;
}
// canon:bjt473 — A comparison prepared before a determination carries rows and never an outcome
// canon:dwfzth — An AI's comparison of an act against a norm settles nothing: that the norm was broken or followed is only a proposal
export const runPropose: RunOf<typeof C.proposeComparison> = async (state, ctx, { request, proposal: sent }) => {
  // A machine may say nothing where a note or a question would stand, which is as if it had sent none.
  const proposal = ctx.class === "assistant" ? withoutSilent(sent) : sent;
  const { norms, unanswered } = proposal;
  const begun = proposingIn(state, ctx, proposal.project);
  if (!begun.ok) return begun;
  const sized = tooMany({ norms });
  if (!sized.ok) return sized;
  const most = DETERMINATIONS_MAX.questions * norms.length;
  if (norms.length > 0 && unanswered.length > most)
    return refuse("too_many", overBound("unanswered", unanswered.length, most));
  const pieces = await Pieces.taken(
    state,
    ctx,
    norms.flatMap(({ rows }) => piecesInRows(rows)),
  );
  const barred = await foundBarred(state, ctx, proposal);
  return state.transact(ctx, (tx) => {
    const now = proposingIn(state, ctx, proposal.project);
    if (!now.ok) return now;
    const eyes = now.value;
    const compared = judgeCompared(eyes, proposal);
    if (!compared.ok) return compared;
    const { act, norms: named } = compared.value;
    if (barred !== null) return barred;
    const rows = allOf(norms, ({ norm, rows: all }) => {
      const held = normText(eyes, norm);
      return allOf(all, (one) => judgeRow(eyes, pieces, held, one));
    });
    if (!rows.ok) return rows;
    const open = allOf(unanswered, (words) => textOf({ words, drafted: null }, "unanswered", "note"));
    if (!open.ok) return open;
    const id = newProposalId(state.given.work);
    const spelled = norms.map((one, at) => ({ ...one, portion: named[at]?.portion ?? null }));
    const content = { ...proposal, norms: spelled };
    holdApart(state, tx, ctx, { proposal: id, project: eyes.project, ...act, request, content });
    return accept({ proposal: id });
  });
};

// ---- those still open, and those set aside ----

// canon:3c03sk — Proposal
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const runOpen: RunOf<typeof C.openComparisons> = async (
  state,
  ctx,
  { after, limit, request, aside = false, about = null },
) => {
  const found: OpenProposal<C.ComparisonShown>[] = [];
  const tells = tellingTo(state, ctx);
  for (const proposal of (aside ? asideAfter : openAfter)(state, after, request)) {
    const seen = (aside ? asideSeen : openSeen)(state, ctx, proposal, tells);
    if (seen === null || !isMadeAbout(state.given.work, ctx, seen.kept, about)) continue;
    const { by, at, machine, request: of, aside: set, taken } = seen.kept;
    found.push({
      id: seen.kept.proposal,
      request: of,
      proposal: comparisonRead(seen.eyes, seen.kept),
      by,
      machine,
      at,
      ...(set === null ? {} : { aside: set, ...(taken === null ? {} : { taken }) }),
    });
    if (found.length === limit) break;
  }
  return accept(found);
};

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const runSetAside: RunOf<typeof C.setComparisonAside> = async (state, ctx, { proposal, reason }) =>
  state.transact(ctx, (tx) => {
    const refused = actorRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const seen = openSeen(state, ctx, proposal);
    if (seen === null) return refuse("comparison_unknown", { items: [idOf(proposal)] });
    const may = mayAct(seen.eyes);
    if (!may.ok) return may;
    const aside = { by: ctx.caller, at: state.instant(), reason };
    putAside(tx, proposal, aside);
    return accept({ proposal, ...aside });
  });

// ---- from a conflict in the record ----

/** The side is the member's to name, and nothing here says which it is. The resolution of the conflict is not told: it
 *  gives no cause and no outcome. */
// canon:537qee — Obligation against act is routed to the determination
// canon:nh6ewp — The published form of an obligation-against-act finding
export const runFrom: RunOf<typeof C.comparisonFrom> = async (state, ctx, { question, standard }) => {
  const read = questionOf(state.given.inquiries, ctx, question);
  const sides = read.ok ? await contradictionOf(state.given.contradictions, ctx, read.value.id) : null;
  if (sides === null) return refuse("not_a_contradiction");
  return accept({ requires: sides[standard], did: sides[standard === "a" ? "b" : "a"] });
};
