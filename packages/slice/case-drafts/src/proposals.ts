// What the assistant, or a member, proposes for a draft: held apart until a member takes it up, which writes the part as
// `writeDraft` does, or sets it aside; one set aside may be taken up later.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { askForWork, isMadeAbout, judgeUptake, newProposalId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { DRAFTING_WORK } from "./declare.ts";
import { judgeParts, type Put, writeParts } from "./drafting.ts";
import { type Draft, entered, isSession, reach, WRITES } from "./drafts.ts";
import { evidenceWritten } from "./evidence.ts";
import { leavesWords, tellingTo } from "./free-words.ts";
import {
  asideProposal,
  citesIn,
  decidedProposal,
  type Held,
  heldAfter,
  heldProposal,
  moveDecided,
  nextPlace,
  placeOf,
  takeFromAside,
} from "./held-proposals.ts";
import { type Against, judgeProposed } from "./judge.ts";
import { DRAFT_LIMITS } from "./limits.ts";
import { accept, must, refuse } from "./outcome.ts";
import { partsOf, wordsIn } from "./parts.ts";
import type { RunOf } from "./runs.ts";
import { isDrafting } from "./shapes.ts";
import { Eyes } from "./sight.ts";
import { putText, runIn, type Shelf } from "./state.ts";
import { PROPOSAL, PROPOSAL_WORDS } from "./tables.ts";
import { boundTold, fieldTold, partTold, placeTold, type Told, tells } from "./told.ts";
import { keyOf, limitOf, wordsOf } from "./values.ts";

const isFirst = ({ stands }: Draft): boolean => stands.as === "new_case" || stands.edition === 1;

const against = (shelf: Shelf, ctx: CallContext, draft: Draft): Against => {
  const parts = partsOf(shelf, draft.id);
  const exclusions = new Set<string>((parts.left_out.words?.exclusions ?? []).map(({ key }) => key));
  return { shelf, ctx, eyes: new Eyes(shelf, ctx), draft: draft.id, stands: draft.stands, parts, exclusions };
};

type ProposalRefused =
  | C.DraftMoved
  | C.FirstEdition
  | C.StatedAsRefused
  | C.EntryUnknown
  | C.CiteUnknown
  | C.TextMalformed
  | C.TooMany
  | "arguments_malformed";

/** What is proposed, as it is held, or why it can't be. */
function judged(on: Against, draft: Draft, proposal: C.Drafting): Outcome<C.Drafting, ProposalRefused, Told> {
  if (proposal.is === "flags") return flagsOf(on, proposal);
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  if (proposal.is === "what_changed" && isFirst(draft)) return refuse("first_edition");
  if (proposal.sentences.length === 0) return refuse("arguments_malformed");
  const sentences = judgeProposed(on, proposal.is, proposal.sentences);
  if (!sentences.ok) return sentences;
  return accept({ ...proposal, sentences: sentences.value as readonly C.ProposedSentence[] });
}
function flagsOf(
  { parts, ctx }: Against,
  proposal: Extract<C.Drafting, { readonly is: "flags" }>,
): Outcome<C.Drafting, ProposalRefused, Told> {
  const { stamp, words } = parts.account;
  if (proposal.over !== stamp) return refuse("draft_moved", tells(partTold("account")));
  const { flags } = proposal;
  if (flags.length === 0) return refuse("arguments_malformed");
  const read: (typeof flags)[number][] = [];
  for (const [place, { sentence, why }] of flags.entries()) {
    const at = placeTold(place);
    if (flags.findIndex((one) => one.sentence === sentence) < place) return refuse("too_many", tells(at));
    if (sentence >= (words ?? []).length) return refuse("entry_unknown", tells(at));
    // An AI may give no reason; a member may not.
    if (why === "" && ctx.class === "assistant") {
      read.push({ sentence, why });
      continue;
    }
    const said = wordsOf(why, DRAFT_LIMITS.sentence);
    if (!said.ok) return refuse("text_malformed", tells(at, fieldTold("why"), ...(said.facts ?? [])));
    read.push({ sentence, why: said.value });
  }
  return accept({ ...proposal, flags: read });
}

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const proposeRun: RunOf<typeof C.proposeDrafting> = async (state, ctx, { request, proposal }) => {
  const reached = reach(state, ctx, proposal.project, proposal.draft, ["unpublished", "afoot"]);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const read = judged(against(shelf, ctx, draft), draft, proposal);
  if (!read.ok) return read;
  const open = shelf.row(
    sql`SELECT count(*) AS n FROM ${PROPOSAL} WHERE project = ${shelf.project} AND draft = ${draft.id}`,
  );
  if (Number(open?.n) >= DRAFT_LIMITS.openProposals)
    // How many there are would count one that the caller may not see.
    return refuse("too_many", tells(boundTold(DRAFT_LIMITS.openProposals)));
  const id = newProposalId(state.given.work);
  const machine = ctx.class === "assistant" ? 1 : 0;
  shelf.write(ctx.caller, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (project, proposal, draft, n, proposes, request, by_actor, machine, at) VALUES (${shelf.project}, ${id}, ${draft.id}, ${nextPlace(tx, shelf)}, ${proposal.is}, ${request}, ${ctx.caller}, ${machine}, ${state.instant()})`,
    );
    putText(tx, shelf, PROPOSAL_WORDS, id, keyOf(read.value));
  });
  return accept({ proposal: id });
};

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askRun: RunOf<typeof C.askForDrafting> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, WRITES);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  if (args.is === "what_changed" && isFirst(draft)) return refuse("first_edition");
  if (args.is === "account" && (args.framings.length === 0 || new Set(args.framings).size < args.framings.length))
    return refuse("arguments_malformed");
  const asked = await askForWork(state.given.work, ctx, DRAFTING_WORK, args, shelf.project);
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as ForeignCode);
};

/** What tells each proposal of one answer to a call: `null` where it may not see everything the proposal names, nor what the
 *  AI's own words in it rest on. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function shownTo(shelf: Shelf, ctx: CallContext): (held: Held | null) => Held | null {
  const [eyes, told] = [new Eyes(shelf, ctx), tellingTo(shelf, ctx)];
  return (held) => (held === null || eyes.sees(citesIn(held.proposal)).includes(false) ? null : told(held));
}
/** The place to read on from: that of one the call may be told of, or of one whose words went; of any other, as of one
 *  not held, the start, since reading on from it would tell that it is there. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function placeAfter(shelf: Shelf, shown: ReturnType<typeof shownTo>, after: string | null): number {
  if (after === null) return 0;
  const held = heldProposal(shelf, after) ?? decidedProposal(shelf, after);
  return held !== null && !held.isLeft && shown(held) === null ? 0 : placeOf(shelf, after);
}

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const openRun: RunOf<typeof C.openDraftings> = async (state, ctx, args) => {
  const place = entered(state, ctx, args.project);
  if (place === null) return refuse("project_unknown");
  const { shelf } = place;
  const { aside = false, about = null } = args;
  const shown = shownTo(shelf, ctx);
  const found: Held[] = [];
  const from = placeAfter(shelf, shown, args.after);
  for (const held of heldAfter(shelf, from, args.request, aside)) {
    const made = { by: held.by, project: shelf.project };
    const told = isMadeAbout(state.given.work, ctx, made, about) ? shown(held) : null;
    if (told !== null) found.push(told);
    if (found.length === limitOf(args.limit, 200)) break;
  }
  return accept(
    found.map(({ id, request, proposal, by, machine, at, aside: set, taken }) => ({
      ...{ id, request, proposal, by, machine, at },
      ...(set === null ? {} : { aside: set, ...(taken === null ? {} : { taken }) }),
    })),
  );
};

type Words = Extract<C.Drafting, { readonly is: "account" | "what_changed" }>;

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:m115rj — The system may draft a case's account in more than one framing; the member writes the account, and it is published as theirs
// canon:pkszen — The assistant may draft the statement of what changed, labeled as machine work
export const takeUpRun: RunOf<typeof C.takeUpDrafting> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const place = entered(state, ctx, args.project);
  if (place === null) return refuse("draft_unknown");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const { shelf } = place;
  const held = heldProposal(shelf, args.proposal) ?? asideProposal(shelf, args.proposal);
  // Sentences are told whole or not at all, so what is taken up is what the member was told.
  if (held === null || held.taken !== null || held.proposal.is === "flags" || shownTo(shelf, ctx)(held) === null)
    return refuse("drafting_unknown");
  const reached = reach(state, ctx, shelf.project, held.draft, WRITES);
  if (!reached.ok) return reached;
  const proposed: Words = held.proposal;
  const taken = must(judgeUptake(DRAFTING_WORK, args.taken), "taking up a draft, which vouches for nothing");
  const content = taken.uptake === "as_proposed" ? proposed : taken.content;
  if (!isDrafting(content) || !isOfSame(content, proposed)) return refuse("arguments_malformed");
  if (taken.uptake === "edited") {
    // Edited, it is the machine's draft still, and held to how one may be stated.
    const read = judgeProposed(against(shelf, ctx, reached.value.draft), proposed.is, content.sentences);
    if (!read.ok) return read;
  }
  const put: Put = {
    part: proposed.is,
    words: content.sentences,
    over: args.over,
    began: markOf(held, proposed, content, taken.uptake === "own_words"),
    isTaken: true,
  };
  const judged = judgeParts(ctx, reached.value, [put]);
  if (judged.ok) {
    shelf.write(ctx.caller, (tx) => {
      writeParts(tx, ctx, reached.value, judged.value);
      const theirs = leavesWords(proposed, taken);
      if (held.aside === null) moveDecided(tx, shelf, held.id, ctx.caller, taken.uptake, null, theirs);
      else takeFromAside(tx, shelf, held, ctx.caller, taken.uptake, theirs);
    });
    const { id } = reached.value.draft;
    return accept({ draft: id, stamps: judged.value.stamps, ...(await evidenceWritten(shelf, ctx, id)) });
  }
  const { code } = judged;
  if (code === "keep_unknown" || code === "question_unknown" || code === "entry_unknown" || code === "comment_unknown")
    throw new TypeError(`case-drafts: sentences were refused as another part is (${code})`);
  return { ...judged, code };
};

const isOfSame = (content: C.Drafting, proposed: Words): content is Words =>
  content.is === proposed.is && content.project === proposed.project && content.draft === proposed.draft;

/** The mark a part taken up carries: that it began as the machine's draft and whether its words differ from it; none
 *  where a member proposed it or wrote their own. Words sent as a member's own are, only where no sentence among them is
 *  one the machine proposed. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function markOf(held: Held, proposed: Words, content: Words, isOwn: boolean): C.Began | "clear" {
  const drafted = new Set(proposed.sentences.map(({ text }) => text.trim()));
  const isAllOwn = isOwn && !content.sentences.some(({ text }) => drafted.has(text.trim()));
  if (!held.machine || isAllOwn) return "clear";
  const said = ({ sentences }: Words) =>
    wordsIn(proposed.is, sentences.map((one) => ({ ...one, text: one.text.trim() })) as C.DraftWords["account"]);
  return { proposal: held.id, edited: said(content) !== said(proposed) };
}

export const setAsideRun: RunOf<typeof C.setDraftingAside> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const place = entered(state, ctx, args.project);
  if (place === null) return refuse("project_unknown");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const { shelf } = place;
  const held = heldProposal(shelf, args.proposal);
  if (held === null || shownTo(shelf, ctx)(held) === null) return refuse("drafting_unknown");
  shelf.write(ctx.caller, (tx) => moveDecided(tx, shelf, held.id, ctx.caller, "set_aside", args.reason));
  return accept({ proposal: held.id, by: ctx.caller, at: state.instant(), reason: args.reason });
};
