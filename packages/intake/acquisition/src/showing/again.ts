// Reading documents again at a member's request: what it would take, and the act, which begins all that was shown or
// none.
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
import type { DocumentNotInUse, DocumentUnknown, NothingCaptured } from "@civicsmith/intake-capture";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ItemOutcome, RefusedWhy } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import type { Handlers } from "../ops.ts";
import type { SHOWING_OPS } from "../ops-showing.ts";
import { judgeReread, type RereadJudged } from "../reading/index.ts";
import { putRequest, secondsFor } from "../requests.ts";
import { textShown } from "../standing/index.ts";
import { actRefused, documentInUse, sessionRefused } from "../standing.ts";
import type { State } from "../state.ts";
import { accept, REASON_MAX, REREAD_DOCUMENTS_MAX, refuse, wordsOf } from "../values.ts";
import { costSeen } from "./cost.ts";

type ItemCode = DocumentUnknown | DocumentNotInUse | NothingCaptured | C.RereadRefused;
type Judged = {
  readonly document: Id<string>;
  readonly asked: C.RereadWhat;
  readonly outcome: Outcome<RereadJudged, ItemCode, RefusedWhy>;
};

/** Judges each document asked for, in the order asked. Outside a transaction it is what is shown, and inside the act's it
 *  is what is done. */
const judgeAll = (state: State, ctx: CallContext, documents: readonly C.RereadAsked[]): readonly Judged[] =>
  documents.map(({ document, what }) => {
    const one = documentInUse(state, ctx, document);
    const outcome = one.ok ? judgeReread(state, one.value, what) : one;
    const asked = { document: document as Id<string>, asked: what };
    if (outcome.ok) return { ...asked, outcome };
    // The item is named already, and nothing beyond `RefusedWhy` may stand in an item's refusal.
    const heldFor = "heldFor" in outcome ? outcome.heldFor : undefined;
    return { ...asked, outcome: refuse(outcome.code, heldFor === undefined ? {} : { heldFor }) };
  });
/** What was shown of each: the pages and pictures by name, how the document stood, or why it was refused. */
const seenOf = (state: State, ctx: CallContext, each: readonly Judged[], tx: Transaction | null = null): C.CostSeen =>
  costSeen(state, ctx, "read_again", each as unknown as JsonValue, tx);

/** Whether the documents can be asked for at once. */
function documentsRefused(documents: readonly C.RereadAsked[]): "documents_malformed" | null {
  if (documents.length === 0 || documents.length > REREAD_DOCUMENTS_MAX) return "documents_malformed";
  const each = new Set(documents.map(({ document }) => document));
  return each.size === documents.length ? null : "documents_malformed";
}

const sum = (figures: readonly number[]): number => figures.reduce((all, one) => all + one, 0);
/** A sum of which one part is not known is not known. */
const sumKnown = (figures: readonly (number | null)[]): number | null =>
  figures.every((one) => one !== null) ? sum(figures) : null;
function costOf(state: State, { what, pages, ocrPages, pictures, stales }: RereadJudged): C.RereadCost {
  // A document without pages has no measure of how long the whole of it takes.
  const isUnmeasured = what === "whole" && pages.length === 0;
  const about = sumKnown([
    isUnmeasured ? null : secondsFor(state, "page", pages.length - ocrPages.length),
    secondsFor(state, "ocr_page", ocrPages.length),
    secondsFor(state, "picture", pictures.length),
  ]);
  return { pages: pages.length, ocrPages: ocrPages.length, pictures: pictures.length, about, stales };
}

export const rereadCost: Handlers<typeof SHOWING_OPS>["rereadCost"] = async (state, ctx, { documents }) => {
  const refused = sessionRefused(ctx) ?? documentsRefused(documents);
  if (refused !== null) return refuse(refused);
  const judged = judgeAll(state, ctx, documents);
  const each = judged.map(({ document, outcome }): ItemOutcome<C.RereadCost, ItemCode> => {
    return { item: document, outcome: outcome.ok ? accept(costOf(state, outcome.value)) : outcome };
  });
  const costs = each.flatMap(({ outcome }) => (outcome.ok ? [outcome.value] : []));
  const all: C.RereadCost = {
    pages: sum(costs.map(({ pages }) => pages)),
    ocrPages: sum(costs.map(({ ocrPages }) => ocrPages)),
    pictures: sum(costs.map(({ pictures }) => pictures)),
    about: sumKnown(costs.map(({ about }) => about)),
    stales: costs.some(({ stales }) => stales),
  };
  return accept({ each, all, seen: seenOf(state, ctx, judged) });
};

/** The pages or pictures a request is kept with: none for the whole, whose progress its reading tells. */
const itemsOf = ({ what, pages, pictures }: RereadJudged) => {
  if (what === "whole") return [];
  return what === "pictures" ? pictures.map((picture) => ({ picture })) : pages.map((page) => ({ page }));
};

export const readAgain: Handlers<typeof SHOWING_OPS>["readAgain"] = async (state, ctx, args) => {
  const { documents, seen } = args;
  const refused = actRefused(state, ctx) ?? documentsRefused(documents);
  if (refused !== null) return refuse(refused);
  const reason = wordsOf(args.reason, REASON_MAX);
  if (reason === null) return refuse("words_malformed");
  type Answer = ItemOutcome<Pick<C.TextShown, "state" | "again">, ItemCode>;
  const done = state.transact(ctx, (tx): Outcome<readonly Answer[], "cost_changed"> => {
    const judged = judgeAll(state, ctx, documents);
    if (seenOf(state, ctx, judged, tx) !== seen) return refuse("cost_changed");
    const asked: C.ReadingAsked = { by: ctx.caller, at: state.instant(), reason };
    return accept(
      judged.map(({ document, outcome }): Answer => {
        if (!outcome.ok) return { item: document, outcome };
        const { what } = outcome.value;
        putRequest(state, tx, { document, what, asked, detail: {} }, itemsOf(outcome.value));
        const shown = textShown(state, ctx, document);
        if (shown === null) throw new TypeError("acquisition: a document read again is not seen");
        return { item: document, outcome: accept({ state: shown.state, again: shown.again }) };
      }),
    );
  });
  if (done.ok && done.value.some(({ outcome }) => outcome.ok)) await arm(state.given.scheduler);
  return done;
};
