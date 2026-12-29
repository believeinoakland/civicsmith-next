// Whether words that a member wrote say that somebody followed a rule, or didn't, or give themselves out as Civicsmith's:
// as `slice/filings` judges a letter, and nowhere else. What of the packet they may quote is gathered here.
import type { Id } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import type { ActionHeld, ActionId } from "@civicsmith/slice-action";
import type { PieceNamed } from "@civicsmith/slice-content";
import type { DeterminationHeld, DeterminationId } from "@civicsmith/slice-determinations";
import { type BlankFilled, wordsAccusing } from "@civicsmith/slice-filings";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { type Eyes, piecesRead } from "./eyes.ts";
import { type Field, type Refusal, refuse } from "./values.ts";

/** What a member wrote, by the field it stands in. */
export type Said = readonly [field: Field, words: string | null | undefined];

/** The passages that one determination was made on: those that show the act, its cause and what answers each norm; and of a
 *  norm's own text those relied on. Where a norm is held without its text, what it requires was cited from any document,
 *  and is no norm's own words. */
function passagesOf({ state, ctx }: Eyes, { act, cause, norms }: DeterminationHeld): readonly PieceNamed[] {
  const pieceIn = (shown: { readonly piece: PieceNamed } | object | null) =>
    shown !== null && "piece" in shown ? [shown.piece] : [];
  return [
    ...act.shownBy,
    ...(cause?.shownBy ?? []).flatMap(pieceIn),
    ...norms.flatMap(({ norm, rows, answers }) => {
      const read = normOf(state.given.norms, ctx, norm);
      const isText = read.ok && read.value.held.state === "text";
      return [
        ...rows.flatMap(({ requires, did }) => [...(isText ? [requires] : []), ...pieceIn(did)]),
        ...answers.flatMap(({ laid }) => laid.flatMap(({ pieces }) => pieces)),
      ];
    }),
  ];
}
/** Words that a member may be quoting, with the document they are of, by which `slice/filings` tells whose they are. */
type Given = { readonly document: Id<string>; readonly text: string };
/** The words that a member may be quoting: of each passage that these determinations were made on and the call may read,
 *  the document's own. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
function quotable(eyes: Eyes, determinations: readonly DeterminationId[]): readonly Given[] {
  const { state, ctx } = eyes;
  const pieces = determinations.flatMap((id) => {
    const held = eyes.determination(id);
    return held === null ? [] : passagesOf(eyes, held);
  });
  return piecesRead(state, ctx, pieces).flatMap(({ piece: { document }, content }) => {
    const text = content?.text;
    if (text === undefined || text.words === null) return [];
    const { words } = text;
    // A reviewer's comment or a header isn't the document's own words, and what is hidden in it nobody read there.
    return text.stretches.flatMap(({ says, hidden, from, to }) =>
      says === "document" && !hidden ? [{ document, text: words.slice(from, to) }] : [],
    );
  });
}

/** The refusal of the first text that accuses, naming its field and each such words of it; or `null`. `action` is the
 *  packet's, `null` for none, of whose letters a document quoted may be a copy. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export function accusing(
  eyes: Eyes,
  action: ActionId | null,
  determinations: readonly DeterminationId[],
  texts: readonly Said[],
): Refusal<C.WordsAccuse> | null {
  let given: readonly Given[] | null = null;
  for (const [field, text] of texts) {
    if (text == null) continue;
    const mayQuote = () => {
      given ??= quotable(eyes, determinations);
      return given;
    };
    const found = wordsAccusing(eyes.state.given.filings, eyes.ctx, text, mayQuote, action);
    if (found === null || found.length === 0) continue;
    const facts: RefusalFact[] = found.map(({ words }) => ({ name: "forbidden_word", value: words }));
    return refuse("words_accuse", { facts: [{ name: "field", code: field }, ...facts] });
  }
  return null;
}
/** What a packet prints of its action in a member's words: the stake it declares, and why it claimed a breach early. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const saidByAction = (action: ActionHeld | null): readonly Said[] => {
  const override = action?.override ?? null;
  const ground =
    override === null
      ? []
      : "cites" in override.ground
        ? [override.ground.cites]
        : [override.ground.what, override.ground.when];
  return [action?.stake, override?.reason, ...ground].map((written) => ["action", written?.words]);
};

/** The blanks of a briefing that hold no words of a member: Civicsmith's own statement, a document's own passage, a
 *  norm's citation, a day, and what the profile or the team is called. */
const NOBODYS: ReadonlySet<string> = new Set<BlankFilled["name"]>([
  ...(["statement", "act", "act_day", "norms"] as const),
  ...(["venue", "venue_how", "team", "today"] as const),
]);
/** What the blanks of a briefing say in a member's words: those of the action, as whom it speaks to, its laws and what is
 *  due by its dates; and what the findings under it claim. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const saidByBlanks = (blanks: readonly BlankFilled[]): readonly Said[] =>
  blanks.flatMap(({ name, value }) =>
    NOBODYS.has(name) ? [] : [[name === "findings" ? "brief" : "action", value] as const],
  );
