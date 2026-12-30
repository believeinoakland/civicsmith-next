// Court citations in a text, judged against the judgments held: verified only where a judgment the call may see holds
// the citation with the passage of its held text that states it, a passage the call may see; otherwise not verified,
// naming the judgments that hold it with no such passage. Nothing is refused for being not verified, and nothing is
// written.
import { type CourtCitation, recognizeCourtCitations } from "@civicsmith/found-court-citations";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { AsJson } from "@civicsmith/substrate-entities";
import type * as N from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { CITED_TEXT_MAX, parseCheckCitations } from "./declare.ts";
import { detailOf } from "./detail.ts";
import { accept, refuse } from "./outcome.ts";
import { judgmentsWhere } from "./scan.ts";
import { JudgmentsState } from "./state.ts";
import { field, tells, textTold } from "./told.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** Whether a judgment's reporter citation is the citation read: the same volume, reporter, edition and page, so one
 *  series never answers for another. */
const same = (one: C.ReporterCitation, read: CourtCitation): boolean =>
  one.volume === read.volume &&
  one.reporter === read.reporter &&
  one.edition === read.edition &&
  one.page === read.page;

/** Judges each citation the text makes, in reading order, with the runs read as no one citation. The core withholds
 *  a stating passage the call may not see, so a judgment whose only stating passage is withheld verifies nothing. */
// canon:dnz3wt — A court citation is "verified" only when a held capture the viewer may see states it
// canon:z24sfy — A citation in machine output that does not resolve to a held opinion is labeled "not verified"
function judged(state: JudgmentsState, ctx: CallContext, text: string): C.CitationsJudged {
  const reading = recognizeCourtCitations(text);
  const holding =
    reading.citations.length === 0
      ? []
      : judgmentsWhere(state, ctx, (_norm, detail) =>
          detail.reporters.some((one) => reading.citations.some((c) => same(one, c))),
        );
  const removed = new Map<string, RemovedNote>();
  const verdicts = reading.citations.map((citation): C.CitationVerdict => {
    const asJson = { ...citation } as unknown as AsJson<CourtCitation>;
    const held = holding.filter((norm) => detailOf(norm.detail).reporters.some((one) => same(one, citation)));
    for (const norm of held) {
      const stated = detailOf(norm.detail).reporters.find((one) => same(one, citation) && one.statedBy !== null);
      if (stated?.statedBy) return { citation: asJson, verified: true, judgment: norm.id, by: stated.statedBy };
    }
    // canon:tnxf4b — The removal of cited material is never silent
    for (const note of held.flatMap((norm) => norm.removed))
      if ((removed.get(note.document)?.on ?? "") < note.on) removed.set(note.document, note);
    return { citation: asJson, verified: false, held: held.map((norm) => norm.id) };
  });
  const undetermined = reading.undetermined;
  const unread =
    undetermined === undefined
      ? []
      : [...undetermined.unrecognized, ...undetermined.ambiguous.map(({ start, end }) => ({ start, end }))].sort(
          (a, b) => a.start - b.start,
        );
  return { verdicts, unread, removed: [...removed.values()] };
}

/** Whether a text holds more characters (code points) than the limit; a text of more than twice the limit in UTF-16
 *  code units is over it whatever it holds, so a long text is never spread to be counted. */
function charactersOver(text: string, max: number): boolean {
  if (text.length <= max) return false;
  if (text.length > 2 * max) return true;
  let count = 0;
  for (const _ of text) if (++count > max) return true;
  return false;
}

/** The text judged, or refused where it is blank or past `CITED_TEXT_MAX`. */
function judgedText(
  state: JudgmentsState,
  ctx: CallContext,
  text: string,
): Outcome<C.CitationsJudged, N.TextMalformed, OffendingItems> {
  if (text.trim().length === 0) return refuse("text_malformed", tells(field("cited_text")));
  if (charactersOver(text, CITED_TEXT_MAX))
    return refuse("text_malformed", textTold("cited_text", text, CITED_TEXT_MAX));
  return accept(judged(state, ctx, text));
}

export function judgeCitations(
  judgments: C.Judgments,
  ctx: CallContext,
  text: string,
): Outcome<C.CitationsJudged, N.TextMalformed> {
  return judgedText(JudgmentsState.of(judgments), ctx, text);
}

export async function checkCitationsRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.CitationsJudged, N.ArgumentsMalformed | N.TextMalformed> {
  const args = parseCheckCitations(given);
  return args.ok ? judgedText(state, ctx, args.value.text) : args;
}
