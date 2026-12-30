// What an AI's look through a limited document came to, as its holder alone reads it, and the holder's own switch.
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
import { heldToShare } from "@civicsmith/intake-withholding";
import { compareInstants, type Id, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type JudgedRow, looksOf, saysLooks } from "./beside.ts";
import { Offers } from "./offers.ts";
import { type State, sessionRefused } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** The passages by which a document bears on a question. Their words, and whether a machine read them or the file hides
 *  them, are read from the document as they are shown, none of it being kept; one that this call may not read is left out. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function passagesOf(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  rows: readonly JudgedRow[],
): C.LimitedLook["bears"][number]["passages"] {
  return rows.flatMap(({ bears }) => {
    const unit = bears === null ? null : (state.looker?.unit(ctx, document, bears.unit) ?? null);
    if (bears === null || unit === null) return [];
    const { place, text, machineRead, hidden } = unit;
    return [{ place, words: text.slice(bears.from, bears.to), machineRead, hidden, why: bears.why }];
  });
}

/** Why nothing was read is told to nobody, the holder included: it could tell of a hidden project among those that the
 *  document is limited to, or of somebody's limit. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function looksRun(
  state: State,
  ctx: CallContext,
  { document }: { readonly document: string },
): Promise<Outcome<C.LimitedLook | null, "not_a_session">> {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const piece = heldToShare(state.given.withholding, ctx).find(({ goes }) =>
    goes.some((one) => one.document === document),
  );
  const one = piece?.goes.find((each) => each.document === document);
  if (piece === undefined || one === undefined) return accept(null);
  const looks = looksOf(state, ctx.caller);
  const offers = new Offers(state, ctx, [{ ...piece, goes: [one] }]);
  await offers.readLegs(1);
  const found = await offers.judgedOf(one.document);
  if (found === null) return accept({ looks, read: null, bears: [], not: [] });
  const { read, bears, not } = found;
  const by = new Map(read.rows.map(({ model, version }) => [`${model}\n${version}`, { model, version }]));
  const [at] = read.rows.map((row) => row.at).sort((a, b) => compareInstants(b, a));
  return accept({
    looks,
    read: at === undefined ? null : { at, by: [...by.values()], whole: read.isWhole },
    bears: bears.map(({ question, words }) => ({
      question,
      words,
      passages: passagesOf(state, ctx, document as Id<string>, read.of(question, words)),
    })),
    not: not.map(({ question: { question, words }, named }) => ({ question, words, named })),
  });
}

export async function setLooksRun(
  state: State,
  ctx: CallContext,
  { on }: { readonly on: boolean },
): Promise<Outcome<{ readonly looks: C.LooksSaid }, "not_a_session">> {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  return state.transact(ctx, (tx) => {
    saysLooks(tx, ctx.caller, on);
    return accept({ looks: looksOf(state, ctx.caller) });
  });
}
