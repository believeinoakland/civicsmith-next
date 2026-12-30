// Sentences proposed to be pointed out, by a member who looked a text through or by the assistant. A proposal is held
// apart and shows as a reason of the sentence (`pointing.ts`), until a member resolves it there. It keeps each sentence
// by its key, so that the text's words stand in the text alone and go with it.
import type { Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, RefusalFact } from "@civicsmith/kernel-ops";
import { askForWork, newProposalId, type OpenProposal, type WorkRequestId } from "@civicsmith/kernel-work";
import { sightOf } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { type ArgsOf, FILINGS_WORK } from "./declare.ts";
import { type ProposalKept, proposalHeld, proposalsAfter, versionsHeld } from "./held.ts";
import { reasonKey } from "./pointing.ts";
import { type SentenceRead, sentencesRead } from "./sentences.ts";
import { actOnText, isToldOf, sayingTo, type TextSeen, textSeen } from "./sight.ts";
import { closedNow } from "./standing.ts";
import { proposalState } from "./stands.ts";
import type { State } from "./state.ts";
import { accept, refuse, sentenceKey, wordsOf } from "./values.ts";
import { LONG } from "./wording.ts";
import { keepProposal } from "./write.ts";

/** A version of a text that can still be revised, or why nothing of it is looked through. */
function lookedThrough(state: State, { text }: TextSeen, version: number) {
  const held = versionsHeld(state, text.text).find((one) => one.version === version);
  if (held === undefined) return refuse("text_unknown");
  const closed = closedNow(state, text);
  return closed === null ? accept(held) : refuse(closed);
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askForFilingsRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.askForFilings>) {
  const may = actOnText(state, ctx, args.text);
  if (!may.ok) return may;
  const version = lookedThrough(state, may.value, args.version);
  if (!version.ok) return version;
  const { text } = may.value.text;
  const asked = await askForWork(state.given.work, ctx, FILINGS_WORK, { text, version: args.version }, text);
  if (!asked.ok) return asked as unknown as Refused<ForeignCode>;
  return accept({ request: asked.value.request as string });
}

/** What a proposal says as it is kept, or why it isn't. */
function judged(state: State, ctx: CallContext, { text, version, sentences }: C.FilingsProposal) {
  const seen = textSeen(state, ctx, text);
  // What a published case opened is looked at, and acted on by nobody it let in.
  if (seen === null || sightOf(state.given.actions, ctx, seen.text.action) !== "sees") return refuse("text_unknown");
  const of = lookedThrough(state, seen, version);
  if (!of.ok) return of;
  const held = new Set(sentencesRead(seen.eyes, of.value).map((one) => sentenceKey(one.words)));
  const facts = (which: typeof sentences): readonly RefusalFact[] =>
    which.map(({ sentence }) => ({ name: "sentence", value: sentence }));
  const wrong = sentences.filter((one) => !held.has(sentenceKey(one.sentence)));
  if (wrong.length > 0) return refuse("sentence_unknown", { facts: facts(wrong) });
  const keyOf = (one: (typeof sentences)[number]) => `${one.for} ${sentenceKey(one.sentence)}`;
  const keys = sentences.map(keyOf);
  const twice = sentences.filter((one, at) => keys.indexOf(keyOf(one)) !== at);
  if (twice.length > 0) return refuse("too_many", { facts: [{ name: "field", code: "sentences" }, ...facts(twice)] });
  const says: C.FilingsProposal["sentences"][number][] = [];
  for (const one of sentences) {
    // A machine may give no reason.
    const why = one.why === "" && ctx.class === "assistant" ? accept("") : wordsOf(one.why, "why", LONG());
    if (!why.ok) return why;
    says.push({ sentence: sentenceKey(one.sentence), for: one.for, why: why.value });
  }
  return accept({ text: seen.text.text, version, sentences: says });
}
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function proposeForFilingsRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.proposeForFilings>) {
  const proposal = newProposalId(state.given.work);
  return state.transact(ctx, (tx) => {
    const says = judged(state, ctx, args.proposal);
    if (!says.ok) return says;
    keepProposal(state, tx, ctx, { proposal, request: args.request, says: says.value });
    return accept({ proposal });
  });
}

/** What a proposal says in the text's own words, a sentence that no version shown has any more left out; `null` where
 *  it isn't open. */
function opened(
  state: State,
  { text, eyes }: TextSeen,
  { proposal, version }: ProposalKept,
  says: C.FilingsProposal | null,
  read: (version: number) => readonly SentenceRead[],
): C.FilingsProposal | null {
  if (says === null || eyes.tells(proposal)) return null;
  const latest = read(versionsHeld(state, text.text).at(-1)?.version ?? version);
  const unresolved = latest.some(({ mark, pointed }) => {
    const covered = new Set(mark?.resolved == null ? [] : mark.covered.map(reasonKey));
    return pointed.some(
      (one) => typeof one.by === "object" && one.by.proposal === proposal && !covered.has(reasonKey(one)),
    );
  });
  const now = proposalState({ held: true, unresolved, revisable: closedNow(state, text) === null });
  if (now !== "open") return null;
  const words = new Map([...latest, ...read(version)].map((one) => [sentenceKey(one.words), one.words] as const));
  const sentences = says.sentences.flatMap((one) => {
    const sentence = words.get(one.sentence);
    return sentence === undefined ? [] : [{ ...one, sentence }];
  });
  return { text: text.text, version, sentences };
}
// canon:3c03sk — Proposal
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export async function openFilingsProposalsRun(
  state: State,
  ctx: CallContext,
  { request, after, limit }: ArgsOf<typeof C.openFilingsProposals>,
) {
  const start = after === null ? null : proposalHeld(state, after);
  // One that the call may not see is answered as one that isn't held: nothing follows it.
  if (after !== null && (start === null || !isToldOf(ctx, start) || textSeen(state, ctx, start.text) === null))
    return accept([]);
  const saying = sayingTo(state, ctx);
  const open: OpenProposal<C.FilingsProposal>[] = [];
  const texts = new Map<string, ReturnType<typeof readerOf> | null>();
  for (const held of proposalsAfter(state, after, request)) {
    if (open.length === limit) break;
    if (!texts.has(held.text)) texts.set(held.text, readerOf(state, ctx, held.text));
    const reader = texts.get(held.text) ?? null;
    const says = reader === null ? null : opened(state, reader.seen, held, saying(held), reader.read);
    if (says === null) continue;
    const { proposal: id, by, machine, at } = held;
    open.push({ id, request: held.request as WorkRequestId | null, proposal: says, by, machine, at });
  }
  return accept(open);
}
/** A text as a call sees it, each of its versions read once. */
function readerOf(state: State, ctx: CallContext, text: string) {
  const seen = textSeen(state, ctx, text);
  if (seen === null) return null;
  const versions = versionsHeld(state, text);
  const read = new Map<number, readonly SentenceRead[]>();
  return {
    seen,
    read: (version: number) => {
      const held = versions.find((one) => one.version === version);
      const known = read.get(version) ?? (held === undefined ? [] : sentencesRead(seen.eyes, held));
      read.set(version, known);
      return known;
    },
  };
}
