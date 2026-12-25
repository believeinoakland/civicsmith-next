exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-withholding/edit.py').read().split("sub('src/limiting.ts'")[0])
sub('src/cutting.ts',[
('''/** What a captured address is kept as: as far as its path ends, or the shorter one given, whole though it was given with
 *  no scheme; `null` where what was given is not that address cut back. */
function shorterOf(address: string, keep: string | null): string | null {
  if (keep === null) return address.replace(/[?#].*$/s, "");
  if (/[?#]/.test(keep) || !isCutBack(address, keep)) return null;
  const isWhole = /^https?:\\/\\//i.test(keep);
  return publicOf(isWhole ? keep : `${/^[^/]*\\/\\//.exec(address)?.[0] ?? ""}${keep}`);
}
''','''/** What a captured address is kept as: as far as its path ends, or the shorter one given, at the captured one's own
 *  scheme and host, however it was given; the captured one itself where that removes nothing; `null` where what was
 *  given is not that address cut back. */
function shorterOf(address: string, keep: string | null): string | null {
  if (keep === null) return address.replace(/[?#].*$/s, "");
  if (/[?#]/.test(keep) || !isCutBack(address, keep)) return null;
  const origin = /^https?:\\/\\/[^/]*/i.exec(address)?.[0];
  const kept = publicOf(origin === undefined ? keep : origin + keep.replace(/^(?:https?:)?\\/\\//i, "").replace(/^[^/]*/, ""));
  return !/[?#]/.test(address) && kept === publicOf(address) ? address : kept;
}

/** Whether some words are an address that is cut back and nothing more, however it is spelled, over `http` or `https`,
 *  with its scheme or not. What follows `#` tells no two apart, save where that alone is cut. */
function isAddress({ address, kept }: AddressShortened): (words: string) => boolean {
  const form = (words: string) => {
    const bare = words.trim().replace(/^https?:\\/\\//i, "");
    return normalizeAddress(`https://${bare}`);
  };
  const fragment = (words: string) => /#.*$/s.exec(words.trim())?.[0] ?? "";
  const isFragmentCut = form(address) === form(kept);
  return (words) => form(words) === form(address) && (!isFragmentCut || fragment(words) === fragment(address));
}
/** Puts the shorter address in place of a reason kept here that is the longer one and nothing more: with a flagged
 *  place, a removal or an approval. Where another's public capture keeps the longer whole, only what is kept of a
 *  document cut there is reached. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function cutOwn(state: State, open: Transaction, cut: AddressShortened): void {
  const tx = joinTransaction(open, state.given.store);
  const isIt = isAddress(cut);
  const isReached = (...of: readonly unknown[]) =>
    !cut.wholeElsewhere || cut.documents.some((document) => of.includes(document));
  /** Removals as they are kept from now on, `null` where none of them changes. */
  const cutIn = (removals: readonly C.Removal[]) =>
    removals.some((one) => isIt(one.reason))
      ? removals.map((one) => (isIt(one.reason) ? { ...one, reason: cut.kept } : one))
      : null;
  for (const { document, candidate, removal } of state.rows(sql`SELECT document, candidate, removal FROM ${CANDIDATE}`)) {
    const shorter = isReached(document) ? cutIn([JSON.parse(String(removal))]) : null;
    if (shorter !== null)
      runIn(
        tx,
        sql`UPDATE ${CANDIDATE} SET removal = ${JSON.stringify(shorter[0])} WHERE document = ${document ?? null} AND candidate = ${candidate ?? null}`,
      );
  }
  for (const { redaction, document, removals } of state.rows(sql`SELECT redaction, document, removals FROM ${REDACTION}`)) {
    const shorter = isReached(document) ? cutIn(JSON.parse(String(removals))) : null;
    if (shorter !== null)
      runIn(tx, sql`UPDATE ${REDACTION} SET removals = ${JSON.stringify(shorter)} WHERE redaction = ${redaction ?? null}`);
  }
  const approvals = state.rows(
    sql`SELECT a.redaction, a.document, a.reason, r.document AS original FROM ${APPROVAL} a LEFT JOIN ${REDACTION} r ON r.redaction = a.redaction`,
  );
  for (const { redaction, document, reason, original } of approvals)
    if (isReached(document, original) && isIt(String(reason)))
      runIn(tx, sql`UPDATE ${APPROVAL} SET reason = ${cut.kept} WHERE redaction = ${redaction ?? null}`);
}
'''),
('''  cutReviewed(given.reviewing, tx, ctx, cut, hold);
''','''  cutReviewed(given.reviewing, tx, ctx, cut, hold);
  cutOwn(state, tx, cut);
'''),
('''import {
  type Arrived,
''','''import {
  type AddressShortened,
  type Arrived,
'''),
('''// The address of a paid result, cut back in every place that kept it.
''','''// The address of a paid result, cut back in every place that kept it.
import { normalizeAddress } from "@civicsmith/found-html-capture";
'''),
('''import { cutLookAddress }''','''import { joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import { cutLookAddress }'''),
('''import { isSeen, isSession, State } from "./state.ts";
''','''import { isSeen, isSession, runIn, State } from "./state.ts";
import { APPROVAL, CANDIDATE, REDACTION } from "./tables.ts";
'''),
])
sub('package.json',[('''    "@civicsmith/found-redaction"''','''    "@civicsmith/found-html-capture": "workspace:*",
    "@civicsmith/found-redaction"''')])
sub('tsconfig.json',[('''    {
      "path": "../../found/redaction"''','''    {
      "path": "../../found/html-capture"
    },
    {
      "path": "../../found/redaction"''')])
