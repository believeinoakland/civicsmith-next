// The looks at a document's text, given to the log in the commit that ends them; and what the log asks of the content
// level: which captures are held.
import type { StatedWhy } from "@civicsmith/found-reading";
import { holdersOf, INFORMATION_ID } from "@civicsmith/intake-capture";
import { heldDocuments } from "@civicsmith/intake-review";
import { captureAsked, pagesStand, type TextLookStands, textsHeld } from "@civicsmith/intake-text";
import { type Id, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { changesAfter, heldAndVisible } from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import {
  appendLook,
  type FrontierSource,
  LOOKS_PAGE_MAX,
  type LookGiven,
  type LookState,
} from "@civicsmith/slice-looks";
import type { TextLookDetail } from "../contract.ts";
import { STEP_TRIES } from "./declare.ts";
import type { State } from "./state.ts";
import { accept, must } from "./values.ts";

const STATES: Readonly<Record<TextLookStands, LookState>> = {
  whole: "present",
  part: "partial",
  holds_no_text: "looked_absent",
  no_text_possible: "looked_indeterminate",
};
/** How a document's text stands once an attempt at it has ended: what is held then, whatever this one gave; and why no
 *  text is possible, where none is. */
function standsNow(
  state: State,
  ctx: CallContext,
  document: Id<string>,
): { readonly stands: TextLookStands; readonly why: StatedWhy | null } {
  const [held] = textsHeld(state.given.text, ctx, [document]);
  if (held === undefined || held === null || typeof held === "string") return { stands: "no_text_possible", why: null };
  if (held.stands === "refused") return { stands: "no_text_possible", why: held.why as StatedWhy | null };
  if (held.complete === "none") return { stands: "holds_no_text", why: null };
  return { stands: held.complete === "whole" ? "whole" : "part", why: null };
}
/** The bound a look met, by its code and figure: a limit of the document's kind, or the tries of a step. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
function boundOf(why: StatedWhy | null, isSpent: boolean): LookGiven["bound"] {
  if (why?.why === "refused" && why.refusal.code === "over-limit" && "limit" in why.refusal)
    return { bound: "document_over_limit", limit: why.refusal.limit } as unknown as LookGiven["bound"];
  return isSpent ? ({ bound: "step_tries", limit: STEP_TRIES } as unknown as LookGiven["bound"]) : null;
}

/** Records that a document's text was tried, and, where a text is now the one read, that it was indexed. */
// canon:arfq6z — What each level's looks record
export function logReading(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  capture: Sha256Hex,
  came: {
    readonly spent: boolean;
    readonly took: boolean;
    readonly pictures: number | null;
  },
): void {
  const { stands, why } = standsNow(state, ctx, document);
  let [read, unread] = [0, 0];
  for (const { why: lacks, words } of pagesStand(state.given.landing, document))
    if (words === "none" && lacks !== null) unread += 1;
    else read += 1;
  const look = (code: TextLookDetail, authority: LookGiven["authority"], values: Readonly<Record<string, unknown>>) =>
    must(
      appendLook(state.given.looks, tx, ctx, {
        at: state.now(),
        level: "content",
        authority,
        subject: { kind: "capture", capture },
        state: STATES[stands],
        governed: false,
        condition: stands !== "no_text_possible" ? null : why?.why === "no-reader" ? "no_reader" : "text_undetermined",
        bound: boundOf(why, came.spent),
        result: stands === "no_text_possible" || stands === "holds_no_text" ? null : { kind: "capture", capture },
        change: null,
        detail: { code, values: { stands, ...values } },
      } as unknown as LookGiven),
      `the look ${code}`,
    );
  look(
    "text_tried",
    { kind: "extraction", document },
    {
      ...(read + unread > 0 ? { read, unread } : {}),
      ...(came.pictures === null ? {} : { pictures: came.pictures }),
    },
  );
  if (came.took) look("text_indexed", { kind: "derivation", from: [document] }, {});
}

/** The captures held, as the log's frontier knows of them at the content level: one stays known once it is read. */
// canon:wcnrqy — The frontier is the list of the next repairs
export function heldFrontier(state: State): FrontierSource {
  const { capturing, record, reviewing, text } = state.given;
  const isSeen = (ctx: CallContext, document: Id<string>) => heldAndVisible(record, ctx, document).ok;
  return {
    page(ctx, after, limit) {
      const most = Math.min(limit, LOOKS_PAGE_MAX);
      const position = after === null ? null : (Number(after) as NonNullable<Parameters<typeof changesAfter>[1]>);
      const { changes, next } = changesAfter(record, position, most, ctx);
      const found = changes.flatMap(({ bundle, change }) => {
        const id = change === "created" ? parseId(INFORMATION_ID, bundle) : null;
        return id?.ok && isSeen(ctx, id.value) ? [id.value] : [];
      });
      const captures = heldDocuments(reviewing, ctx, found).flatMap((held) =>
        held === null || held.capture === null ? [] : [{ document: held.document, capture: held.capture }],
      );
      const asked = captureAsked(
        text,
        ctx,
        captures.map(({ capture }) => capture),
      );
      const items = asked.map((one, n) => ({ ...one, foundIn: captures[n]?.document ?? null, throughHunch: false }));
      const isLast = changes.length === 0 || changesAfter(record, next, 1, ctx).changes.length === 0;
      return accept({ items, next: isLast ? null : String(next) });
    },
    known: (ctx, subjects) =>
      accept(
        subjects.map((subject) => {
          if (subject.kind !== "capture") return null;
          const holder = holdersOf(capturing, subject.capture).find(({ document }) => isSeen(ctx, document));
          return holder === undefined ? null : { foundIn: holder.document, throughHunch: false };
        }),
      ),
  };
}
