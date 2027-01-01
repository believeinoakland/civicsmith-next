// Removing words for good: a member's own act on what was written here, and the same member's act in another package,
// whose words, or a stake or a publisher's, stand here too; and what goes once a document is expunged of which a passage
// filled a blank. All of it is one removal: from the one table that holds words, with what follows from them worked out
// anew, each text's or template's own litigation hold asked of it.
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { despiteHoldWithWords, type FileWent, forgetsWords, whenExpunged } from "@civicsmith/kernel-passages";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { wholeExpunging } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHold,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldAsking,
  type HoldInPlace,
  type HoldUnknown,
  sql,
  type TableDeclaration,
  type Transaction,
  tombstonesFor,
} from "@civicsmith/kernel-store";
import { type LeftWordsTaker, type WordsForgetter, withoutFreeWords } from "@civicsmith/kernel-work";
import { ACTION_TEXT_MAX, type WordsCopied } from "@civicsmith/slice-action";
import { sessionRefused } from "@civicsmith/slice-filing-facts";
import { removeTemplateWords, templateWrote } from "@civicsmith/slice-filing-templates";
import {
  type ImportedEditionId,
  type ImportId,
  importedCase,
  importedEditions,
  type PublisherWordsCopied,
} from "@civicsmith/slice-import";
import type * as C from "../contract.ts";
import { leavable, leave } from "./as-sent.ts";
import { followBundle, forgetVersions } from "./bundle.ts";
import { FILINGS_FREE_WORDS, PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { type DrawnFrom, derive, slotsDrawn } from "./derive.ts";
import { actOnText, textSeen, whyTold } from "./eyes.ts";
import {
  type ActHeld,
  type ApprovalHeld,
  actHeld,
  approvalsHeld,
  type FileRest,
  fillSlot,
  fillsKept,
  isShortQuoted,
  markKey,
  marksHeld,
  type ProposalKept,
  passagesIn,
  passageWords,
  proposalHeld,
  proposalsHeld,
  reasonSlot,
  said,
  signaturesHeld,
  stampKept,
  standsWhole,
  staysSlot,
  textHeld,
  type VersionHeld,
  versionsHeld,
  wordsWritten,
} from "./held.ts";
import { sentencesOf } from "./splitting.ts";
import { versionSent } from "./standing.ts";
import { add, ITSELF, keep, runIn, State } from "./state.ts";
import {
  APPROVAL,
  COVERED,
  EMPTIED,
  EXPUNGED,
  FEED,
  MARK,
  OUTGOING,
  OUTGOING_VERSION,
  PASSAGE,
  PROPOSAL,
  PROPOSED,
  REMOVAL,
  SAID,
  SENDING,
  SIGNATURE,
  STAY,
  WORDS,
} from "./tables.ts";
import {
  accept,
  jsonOf,
  keyedFingerprint,
  keyedPrint,
  limitOf,
  must,
  refuse,
  STATEMENT,
  sentenceKey,
  wordsOf,
} from "./values.ts";

// ---- one removal ----

type Slot = { readonly act: string; readonly slot: string };
/** What is to go from one text; or from one template, or a starter one's review, which is of no bundle: then the acts
 *  that wrote it (`wrote`), whose words are `slice/filing-templates`'. Which rows of a text those are is asked again in the
 *  transaction that removes them, so that what was written since goes too. */
type Removal = {
  readonly from: Id<string> | null;
  readonly slots: () => readonly Slot[];
  readonly proposals: readonly string[];
  /** Whether only the passages of a document go, so that the rest of each approved file stays. */
  readonly passages?: true;
  readonly wrote?: readonly string[];
};
type Held = Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>;

const isHeld = (state: State, { act, slot }: Slot): boolean =>
  state.rows(sql`SELECT 1 FROM ${WORDS} WHERE act = ${act} AND slot = ${slot}`).length > 0;
const proposalStands = (state: State, proposal: string): boolean =>
  state.rows(sql`SELECT 1 FROM ${PROPOSED} WHERE proposal = ${proposal}`).length > 0;
/** Whether a proposal says in words of a machine's own why a sentence should be pointed out. They rest on all that its run
 *  had read, which may be anything in the team. */
const isResting = ({ machine, says }: ProposalKept): boolean =>
  machine && (says?.sentences.some(({ why }) => why !== "") ?? false);
/** The proposals that hold such words, named or of a version named. */
function resting(state: State, { from, slots, proposals }: Removal): readonly ProposalKept[] {
  if (from === null) return [];
  const named = proposals.flatMap((proposal) => proposalHeld(state, proposal) ?? []);
  const acts = new Set(slots().map(({ act }) => act));
  const versions = new Set(versionsHeld(state, from).flatMap((one) => (acts.has(one.act) ? [one.version] : [])));
  return [...named, ...proposalsHeld(state, from).filter((one) => versions.has(one.version))].filter(isResting);
}
/** Whether anything of it is still held: what is gone already is passed over, and no hold is asked of it. */
const anythingLeft = (state: State, one: Removal): boolean =>
  one.slots().some((slot) => isHeld(state, slot)) ||
  one.proposals.some((proposal) => proposalStands(state, proposal)) ||
  (one.wrote ?? []).some((act) => templateWrote(state.given.templates, act)?.stands === true);

/** Takes one row out for good, and answers whether it was there. What a hold or an incomplete ground refuses is judged before anything is written. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function take(
  tx: Transaction,
  table: TableDeclaration,
  key: Parameters<typeof expunge>[2],
  why: { readonly ground: ExpungeGround; readonly by: Actor; readonly hold: HoldAnswer },
): boolean {
  const gone = expunge(tx, table, key, why.ground, why.by, why.hold);
  if (!gone.ok && gone.code !== "nothing_to_expunge")
    throw new TypeError(`filings: an expunging was refused (${gone.code})`);
  return gone.ok;
}

/** Removes what each names, one text or template after another, each in one commit; `judge` is asked again in each. While
 *  a hold covers one, or can't be asked, the confidential ground takes nothing of any. While any other stands in the
 *  team all goes, a machine's own words too, and the store keeps a locked copy.
 *
 *  Before locks are registered any hold in the team stops a machine's own words on that ground: the act is refused
 *  where the caller is told them (`isTold`), named or of a version named; else they are kept, and nothing says so, nor
 *  where another package's words are copied here, whose act names nothing of a text. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function removeAll<K extends string>(
  state: State,
  ctx: CallContext,
  asked: {
    readonly removals: readonly Removal[];
    readonly ground: ExpungeGround;
    readonly reason: string;
    readonly isTold?: (one: ProposalKept) => boolean;
  },
  judge: () => Outcome<unknown, K, OffendingItems>,
): Promise<Outcome<true, K | HoldInPlace | HoldUnknown, OffendingItems>> {
  const { store } = state.given;
  const { ground, reason, isTold = () => false } = asked;
  const whole = { form: "whole" } as const;
  /** What is asked of one; of a text that the caller doesn't see, so that no hold on its action is told them. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const asking = (from: Removal["from"]) => (): HoldAsking => ({
    over: from === null ? whole : { form: "bundle", bundle: from },
    ground: ground.ground,
    unseen: from !== null && textHeld(state, from) !== null && textSeen(state, ctx, from) === null,
  });
  /** Why nothing goes from one under what its hold answered; which, as far as the caller may know of it. */
  const kept = (from: Removal["from"], stands: HoldAnswer["stands"]): Held => {
    if (ground.ground !== "confidential" || stands === false) return accept(true);
    const told = from !== null && (textHeld(state, from) === null || textSeen(state, ctx, from) !== null);
    return refuse(stands === null ? "hold_unknown" : "hold_in_place", told ? { items: [from] } : {});
  };
  const left = asked.removals.filter((one) => anythingLeft(state, one));
  for (const { from } of left) {
    const held = await askHoldOf(store, asking(from), ({ stands }) => kept(from, stands));
    if (!held.ok) return held;
  }
  const isBarred = (one: Removal) => resting(state, one).some(isTold);
  for (const one of left.filter(isBarred)) {
    const held = await askHold(store, whole, ({ stands }) => kept(one.from, stands));
    if (!held.ok) return held;
  }
  type Done = Outcome<true, K | HoldInPlace | HoldUnknown, OffendingItems>;
  for (const one of left) {
    const remove = (stays: boolean) => (hold: HoldAnswer) =>
      state.transact(ctx, (tx): Done => {
        const judged = judge();
        if (!judged.ok) return judged;
        const held = kept(one.from, stays && isBarred(one) ? null : hold.stands);
        if (!held.ok) return held;
        if (!anythingLeft(state, one)) return accept(true);
        const why = { ground, by: ctx.caller, reason, hold };
        if (one.wrote !== undefined) removeWrote(state, tx, ctx, { from: one.from, wrote: one.wrote }, why);
        else if (removeOne(state, tx, one, why, stays)) followRemoved(state, tx, ctx, one.from, ground, hold);
        return accept(true);
      });
    // An answer for the whole team covers the text too. Where it lets what is confidential go, all does.
    const isAll = resting(state, one).length > 0;
    let done: Done | null = null;
    if (isAll)
      done = await askHold(store, whole, (hold) => (kept(one.from, hold.stands).ok ? remove(false)(hold) : null));
    done ??= await askHoldOf(store, asking(one.from), remove(ground.ground === "confidential"));
    if (!done.ok) return done;
  }
  return accept(true);
}

type Why = {
  readonly ground: ExpungeGround;
  readonly by: Actor;
  readonly reason: string;
  readonly hold: HoldAnswer;
};
/** Removes what acts wrote of one template, with what its bundle holds of it, and keeps that it went. */
function removeWrote(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { from, wrote }: { readonly from: Removal["from"]; readonly wrote: readonly string[] },
  why: Why,
): void {
  const refused = removeTemplateWords(state.given.templates, tx, ctx, wrote, why);
  if (refused !== null) throw new TypeError(`filings: an expunging was refused (${refused})`);
  keepRemoval(state, tx, from, why).tell();
}
/** Removes one of a text, and answers whether words of a version went, which its bundle may hold too. */
function removeOne(
  state: State,
  tx: Transaction,
  { from, slots, proposals, passages = undefined }: Removal,
  { ground, by, reason, hold }: Why,
  stays = false,
): boolean {
  const why = { ground, by, hold };
  const going = slots().filter((slot) => isHeld(state, slot));
  const rests = new Map(passages === true ? going.flatMap((one) => restOf(state, one, going)) : []);
  const apart = passages === true && from !== null ? going.flatMap((one) => staysOf(state, from, one)) : [];
  for (const { act, slot } of going) {
    take(tx, WORDS, { act, slot, ...(from === null ? {} : { bundle: from }) }, why);
    const rest = rests.get(act);
    if (slot === "file" && rest !== undefined)
      runIn(tx, sql`INSERT INTO ${WORDS} (act, slot, bundle, words) VALUES (${act}, ${slot}, ${from}, ${rest})`);
  }
  for (const { act, slot, words } of apart) {
    add(tx, SAID, { act, slot, bundle: from, drafted: null });
    runIn(tx, sql`INSERT INTO ${WORDS} (act, slot, bundle, words) VALUES (${act}, ${slot}, ${from}, ${words})`);
  }
  let isProposedGone = false;
  for (const proposal of proposals)
    isProposedGone = take(tx, PROPOSED, { proposal, outgoing: from }, why) || isProposedGone;

  const { removal, tell } = keepRemoval(state, tx, from, { ground, by, reason, hold });
  if (passages === true)
    for (const { act, slot } of going) if (slot !== "file") add(tx, EMPTIED, { outgoing: from, act, slot, removal });
  if (from !== null && textHeld(state, from) !== null) {
    const acts = new Set(going.map(({ act }) => act));
    for (const version of versionsHeld(state, from))
      if (acts.has(version.act)) isProposedGone = forgetSentences(state, tx, version, why, stays) || isProposedGone;
    forgetDigests(state, tx, from, why);
    derive(state, tx, from);
  }
  // Of a proposal's words that went by the answer for the whole team the feed tells from what they left.
  if (hold.over.form === "bundle" || from === null || !isProposedGone) tell();
  return going.some(({ act }) => actHeld(state, act)?.did === "text_written");
}
/** Keeps that something was removed; and answers what gives it the next position of the feed that tells of it, where a hold
 *  covered it or could not be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function keepRemoval(
  state: State,
  tx: Transaction,
  from: Id<string> | null,
  { ground, by, reason, hold }: Why,
): { readonly removal: string; readonly tell: () => void } {
  const removal = state.drawn();
  const answered = hold.stands === false ? null : hold.stands === null ? "unknown" : "in_place";
  add(tx, REMOVAL, {
    ...{ removal, removed_from: from, project: from === null ? null : (textHeld(state, from)?.project ?? null) },
    ...{ ground: JSON.stringify(ground), reason, by_actor: by, at: state.instant(), hold: answered },
  });
  const tell = (): void => {
    if (answered === null) return;
    const position = lastPosition(state) + 1;
    runIn(tx, sql`INSERT INTO ${FEED} (position, removal) VALUES (${position}, ${removal})`);
    keep(tx, POSITION, position);
  };
  return { removal, tell };
}
/** The passages of a blank that is emptied for another's sake, of a version that was approved: their words are kept
 *  apart, shown to nobody, until their own document is expunged, since they stand in the letter as it was sent, which
 *  may have to be made anew from what is held here. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function staysOf(state: State, text: string, { act, slot }: Slot): readonly (Slot & { readonly words: string })[] {
  const version = versionsHeld(state, text).find((one) => one.act === act);
  if (version === undefined || !approvalsHeld(state, text).some((one) => one.version === version.version)) return [];
  const fill = fillsKept(state, version).find((one) => fillSlot(one.blank) === slot);
  // Where nothing else stood in the blank, nothing of the letter will have to go for another's sake.
  if (fill === undefined || fill.value === null || fill.passages.length < 2) return [];
  const words = passageWords(state, version, fill);
  return fill.passages.flatMap(({ of, place }, at) => {
    const isGone = of.some((one) => wholeExpunging(state.given.record, one) !== null);
    const mine = words[at] ?? null;
    return isGone || mine === null || mine === "" ? [] : [{ act, slot: staysSlot(fill.blank, place), words: mine }];
  });
}
/** What stays of an approved file once a passage goes from its words: what is printed with them. What is left of the
 *  words themselves is the version's (`partsLeft`). */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function restOf(
  state: State,
  { act, slot }: Slot,
  going: readonly Slot[],
): readonly (readonly [act: string, rest: string])[] {
  const file = slot === "file" ? (said(state, act, slot)?.words ?? null) : null;
  if (file === null) return [];
  const { language, lines, exhibits, statements } = jsonOf<FileRest>(file);
  const text = actHeld(state, act)?.bundle ?? "";
  const version = approvalsHeld(state, text).find((one) => one.approval === act)?.version;
  const wrote = versionsHeld(state, text).find((one) => one.version === version)?.act;
  const goes = going.some((one) => one.act === wrote && one.slot === fillSlot(STATEMENT));
  const rest: FileRest = { language, lines, exhibits, statements: goes ? [] : statements };
  return [[act, JSON.stringify(rest)]];
}
type OfProposal = { readonly proposal: string; readonly outgoing: string };
/** Puts back what is left of what a proposal says. */
const putProposed = (tx: Transaction, { proposal, outgoing }: OfProposal, says: C.FilingsProposal): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${PROPOSED} (proposal, outgoing, says) VALUES (${proposal}, ${outgoing}, ${JSON.stringify(says)})`,
  );
/** What the key begins with of a sentence that is gone, while why a machine pointed it out is kept. */
const OF_NONE = "expunged.";
/** Takes out what was said of the sentences of a version that held words now removed: the key of each, a digest by which
 *  a short one could be guessed; why it was pointed out; and what a proposal says of it. What a member wrote of one, how
 *  they stated it and what it cites stay; and, with `stays`, why a machine would point a sentence out, though not of
 *  which (`takeLeftWords`). Answers whether anything of a proposal went. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function forgetSentences(
  state: State,
  tx: Transaction,
  of: VersionHeld,
  why: Omit<Why, "reason">,
  stays: boolean,
): boolean {
  const { act, text: outgoing, version } = of;
  const left = new Set(sentencesOf(state, wordsWritten(state, of) ?? "", of.language).map(sentenceKey));
  for (const { mark, sentence, as, resolved, covered } of marksHeld(state, of)) {
    if (left.has(sentence)) continue;
    take(tx, MARK, { outgoing, version, mark }, why);
    add(tx, MARK, { outgoing, version, mark, sentence: `expunged.${mark}`, stated: as, resolved });
    for (const reason of covered.keys())
      take(tx, WORDS, { act, slot: reasonSlot(mark, reason), bundle: outgoing }, why);
  }
  for (const row of state.rows(sql`SELECT * FROM ${STAY} WHERE outgoing = ${outgoing} AND version = ${version}`)) {
    if (left.has(String(row.sentence)) || String(row.sentence).startsWith(OF_NONE)) continue;
    const place = Number(row.place);
    take(tx, STAY, { act: String(row.act), place, outgoing }, why);
    add(tx, STAY, {
      ...{ act: String(row.act), place, outgoing, version, sentence: `${OF_NONE}${place}`, missing: "" },
      ...{ stated: String(row.stated), cites: String(row.cites) },
      ...{ said_act: String(row.said_act), said_slot: String(row.said_slot) },
    });
  }
  let isGone = false;
  for (const one of proposalsHeld(state, outgoing)) {
    const { proposal, says } = one;
    if (says === null || one.version !== version) continue;
    const isKept = stays && isResting(one);
    const sentences = says.sentences.flatMap((said, at) =>
      left.has(said.sentence) ? [said] : isKept ? [{ ...said, sentence: `${OF_NONE}${at}` }] : [],
    );
    if (JSON.stringify(sentences) === JSON.stringify(says.sentences)) continue;
    isGone = take(tx, PROPOSED, { proposal, outgoing }, why) || isGone;
    if (sentences.length > 0) putProposed(tx, { proposal, outgoing }, { ...says, sentences });
  }
  return isGone;
}
/** Takes for good why a machine pointed out sentences that are gone, where that was kept as somebody removed those: by
 *  a hold before locks were registered, or since none could be asked. With locks it goes with them, into a locked copy
 *  while a hold stands. What was kept goes once no hold stands: in the name of whoever did, by the last tombstone. No
 *  letter or copy holds any of it. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const takeLeftWords =
  (state: State): LeftWordsTaker =>
  (hold, most) => {
    const left = state.rows(
      sql`SELECT * FROM ${PROPOSED} WHERE says LIKE ${`%"sentence":"${OF_NONE}%`} ORDER BY proposal LIMIT ${most}`,
    );
    if (left.length === 0) return 0;
    state.transact(null, (tx) => {
      for (const row of left) {
        const key = { proposal: String(row.proposal), outgoing: String(row.outgoing) };
        const asked = tombstonesFor(state.given.store, PROPOSED, key, 0, 1000);
        const by = must(asked, "a proposal's tombstones").tombstones.at(-1)?.by ?? ITSELF;
        const says = jsonOf<C.FilingsProposal>(row.says);
        const sentences = says.sentences.filter(({ sentence }) => !sentence.startsWith(OF_NONE));
        take(tx, PROPOSED, key, { ground: { ground: "confidential" }, by, hold });
        if (sentences.length > 0) putProposed(tx, key, { ...says, sentences });
      }
      return accept(true);
    });
    return left.length;
  };
/** Whether an approved file is held with all that was in it. */
function isFileWhole(state: State, { approval }: Pick<ApprovalHeld, "approval">): boolean {
  const file = said(state, approval, "file")?.words ?? null;
  return file !== null && "words" in jsonOf<FileRest>(file);
}
/** Takes out every plain digest of what went from a text, but of the version that was sent, whose fingerprint proves
 *  which letter that was: of a version whose words went, the fingerprint of its approvals and of the partners'
 *  signatures to it, and by what its words are told in a copy, each of which a digest under a secret takes the place of,
 *  since a sending may still be recorded; and of any approved file that went, whole or in part, the stamp's digest of it. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function forgetDigests(state: State, tx: Transaction, text: Id<string>, why: Omit<Why, "reason">): void {
  const sent = versionSent(state, text);
  const gone = new Set(
    versionsHeld(state, text).flatMap((one) =>
      one.version === sent || standsWhole(state, one, fillsKept(state, one)) ? [] : [one.version],
    ),
  );
  for (const { approval, version, print, stamp, fingerprint, kept } of approvalsHeld(state, text)) {
    if (version === sent) continue;
    if (stamp.sha256 !== null && !isFileWhole(state, { approval }))
      runIn(tx, sql`UPDATE ${APPROVAL} SET stamp = ${stampKept({ ...stamp, sha256: null })} WHERE act = ${approval}`);
    if (!gone.has(version)) continue;
    const key = markKey(state, tx);
    const known = JSON.stringify(print.key === undefined ? keyedPrint(print, ...key) : print);
    const under = fingerprint === null ? kept : keyedFingerprint(fingerprint, ...key);
    runIn(tx, sql`UPDATE ${APPROVAL} SET fingerprint = ${under}, print = ${known} WHERE act = ${approval}`);
  }
  const left = new Set(approvalsHeld(state, text).map((one) => one.fingerprint));
  for (const { act, of, fingerprint, document } of signaturesHeld(state, text)) {
    if (fingerprint === null || left.has(fingerprint)) continue;
    const under = keyedFingerprint(fingerprint, ...markKey(state, tx));
    take(tx, SIGNATURE, { act, outgoing: text }, why);
    add(tx, SIGNATURE, { act, outgoing: text, signed_by: of, fingerprint: under, document });
  }
}
/** Where the entry of a sending was taken back after words of its version went, nothing was sent, so the digests that
 *  were left of it go too: whenever the scheduler runs, by the act that the words went by. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export async function forgetUnsent(state: State, ctx: CallContext): Promise<void> {
  await takeUnsent(state, ctx);
  const removed = state.rows(
    sql`SELECT r.removed_from, r.ground, r.by_actor FROM ${REMOVAL} r WHERE EXISTS (SELECT 1 FROM ${APPROVAL} p WHERE p.outgoing = r.removed_from AND p.fingerprint NOT LIKE '%.%') ORDER BY r.write_order`,
  );
  const last = new Map(removed.map((row) => [String(row.removed_from) as Id<string>, row] as const));
  const isLeft = (text: Id<string>) => {
    const sent = versionSent(state, text);
    return versionsHeld(state, text).some((one) => {
      if (one.version === sent) return false;
      const given = approvalsHeld(state, text).filter(({ version }) => version === one.version);
      const isWhole = standsWhole(state, one, fillsKept(state, one));
      return given.some(
        (held) => (held.fingerprint !== null && !isWhole) || (held.stamp.sha256 !== null && !isFileWhole(state, held)),
      );
    });
  };
  for (const [text, row] of last) {
    if (!isLeft(text)) continue;
    const [ground, by] = [JSON.parse(String(row.ground)) as ExpungeGround, String(row.by_actor) as Actor];
    await askHold(state.given.store, { form: "bundle", bundle: text }, (hold) =>
      state.transact(ctx, (tx) => {
        if ((ground.ground !== "confidential" || hold.stands === false) && isLeft(text))
          forgetDigests(state, tx, text, { ground, by, hold });
        return accept(true);
      }),
    );
  }
}
/** Writes a bundle anew once words of a version went, and forgets those before it. A bundle holds a copy of what a
 *  version wrote: its words, with what filled its blanks but for a document's passages. An approved
 *  file, a stake and a reason stand in none, and who removes those may not even see the text. */
function followRemoved(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  from: Removal["from"],
  ground: ExpungeGround,
  hold: HoldAnswer,
): void {
  if (from === null) return;
  followBundle(state, tx, ctx, from);
  forgetVersions(state, tx, ctx, from, ground, hold);
}

// ---- a member's act here ----

type Named = { readonly act: string } | { readonly proposal: string };
/** The slots in which an act gave words. An approval's are its file, and why a sentence stays: the stake beside it is the project's, and goes as
 *  that is expunged where it was declared. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
const slotsOf = (state: State, { act, did }: ActHeld): readonly Slot[] =>
  state
    .rows(sql`SELECT slot FROM ${SAID} WHERE act = ${act}`)
    .map(({ slot }) => ({ act, slot: String(slot) }))
    .filter(({ slot }) => did !== "approved" || slot !== "stake");
/** All that goes with an act: with a version of a text, each approved file of it, which has its words whole. */
function slotsWith(state: State, held: ActHeld): readonly Slot[] {
  const own = slotsOf(state, held);
  if (held.did !== "text_written") return own;
  const version = versionsHeld(state, held.bundle).find((one) => one.act === held.act)?.version;
  const files = approvalsHeld(state, held.bundle).filter((one) => one.version === version);
  return [...own, ...files.map((one) => ({ act: one.approval, slot: "file" }))];
}
/** The slots that hold what a proposal said, kept as the reason of a mark that it resolved. */
const reasonsOf = (state: State, proposal: string): readonly Slot[] =>
  state
    .rows(
      sql`SELECT v.act, c.mark, c.reason FROM ${COVERED} c JOIN ${OUTGOING_VERSION} v ON v.outgoing = c.outgoing AND v.version = c.version WHERE c.proposal = ${proposal}`,
    )
    .map(({ act, mark, reason }) => ({ act: String(act), slot: reasonSlot(Number(mark), Number(reason)) }));

/** What each thing named wrote and where, or that something of it never held words here or is hidden from the caller, as
 *  why a machine pointed a sentence out may be, or why they may not act on it. */
function removalsOf(state: State, ctx: CallContext, what: readonly Named[]) {
  const session = sessionRefused(ctx);
  if (session !== null) return refuse(session);
  const isWhyTold = whyTold(state, ctx);
  const found = what.map((one) => {
    if ("proposal" in one) {
      const kept = proposalHeld(state, one.proposal);
      const held = kept !== null && isWhyTold(kept) ? kept : null;
      return { named: one.proposal, from: held?.text ?? null, act: null, there: held !== null, ofTemplate: false };
    }
    const held = actHeld(state, one.act);
    if (held !== null)
      return {
        named: one.act,
        from: held.bundle,
        act: held,
        there: slotsOf(state, held).length > 0,
        ofTemplate: false,
      };
    const wrote = templateWrote(state.given.templates, one.act);
    return { named: one.act, from: wrote?.on ?? null, act: null, there: wrote !== null, ofTemplate: true };
  });
  const texts = new Set(found.flatMap(({ from }) => (from !== null && textHeld(state, from) !== null ? [from] : [])));
  const hidden = new Set([...texts].filter((text) => textSeen(state, ctx, text) === null));
  const nothing = found.filter(({ from, there }) => !there || (from !== null && hidden.has(from)));
  if (nothing.length > 0 || what.length === 0)
    return refuse("nothing_there", { items: nothing.map(({ named }) => named as Id<string>) });
  for (const text of texts) {
    const may = actOnText(state, ctx, text);
    if (!may.ok && may.code !== "text_unknown") return refuse(may.code);
  }
  if (!state.given.contribute(ctx)) return refuse("capability_missing");

  const places = [...new Set(found.map(({ from }) => from))];
  return accept(
    places.map((from): Removal => {
      const here = found.filter((one) => one.from === from);
      if (here.some((one) => one.ofTemplate))
        return { from, slots: () => [], proposals: [], wrote: here.map(({ named }) => named) };
      const acts = here.flatMap(({ act }) => (act === null ? [] : [act]));
      const proposals = here.filter(({ act }) => act === null).map(({ named }) => named);
      return {
        from,
        proposals,
        slots: () => [
          ...acts.flatMap((act) => slotsWith(state, act)),
          ...proposals.flatMap((proposal) => reasonsOf(state, proposal)),
        ],
      };
    }),
  );
}
/** Whether a ground lacks the order or the demand it must name. */
const namesNothing = (ground: ExpungeGround): boolean =>
  (ground.ground === "court_order" && ground.order.trim() === "") ||
  (ground.ground === "lawful_demand" && ground.demand.trim() === "");
/** Why a ground is none to rest on: it names no order or demand, or a demand of a kind no active profile lists. */
function groundRefused(state: State, ground: ExpungeGround) {
  if (namesNothing(ground)) return "ground_incomplete" as const;
  return ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind)
    ? ("demand_kind_unlisted" as const)
    : null;
}

export async function expungeRun(
  state: State,
  ctx: CallContext,
  args: { readonly what: readonly Named[]; readonly ground: ExpungeGround; readonly reason: string },
) {
  const removals = removalsOf(state, ctx, args.what);
  if (!removals.ok) return removals;
  const refused = groundRefused(state, args.ground);
  if (refused !== null) return refuse(refused);
  const reason = wordsOf(args.reason, "reason", { most: ACTION_TEXT_MAX.long, in: "characters" });
  if (!reason.ok) return reason;
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  if (beginsWithAddress(reason.value)) return refuse("text_malformed", { facts: [{ name: "field", code: "reason" }] });
  const asked = { removals: removals.value, ground: args.ground, reason: reason.value, isTold: whyTold(state, ctx) };
  const done = await removeAll(state, ctx, asked, () => removalsOf(state, ctx, args.what));
  return done.ok ? accept({ expunged: true as const }) : done;
}

// ---- words of other packages, which stand here too ----

/** Removes slots of texts as the act of a member that another package judged, on the ground it judged. One that names no
 *  order or demand takes nothing here: that package refuses the whole act for it, and this asking has no such code. */
function removeCopies(
  state: State,
  ctx: CallContext,
  ground: ExpungeGround,
  reason: string,
  copies: () => readonly (Slot & { readonly text: string })[],
): Promise<Held> {
  if (namesNothing(ground)) return Promise.resolve(accept(true));
  const removals = [...new Set(copies().map(({ text }) => text))].map(
    (text): Removal => ({
      from: text as Id<string>,
      slots: () => copies().filter((one) => one.text === text),
      proposals: [],
    }),
  );
  return removeAll(state, ctx, { removals, ground, reason }, () => accept(true));
}
const drawnCopies = (state: State, forms: readonly DrawnFrom[], named: readonly string[]) => () =>
  forms.flatMap((form) => slotsDrawn(state, form, named));

/** Empties each blank and each approved file here that holds words those acts of an action wrote. */
export const actionWordsCopied =
  (state: State): WordsCopied =>
  (ctx, acts, ground, reason) =>
    removeCopies(state, ctx, ground, reason, drawnCopies(state, ["act"], acts));

type EditionPage = {
  readonly items: readonly { readonly id: ImportedEditionId }[];
  readonly next: string | null;
};
/** Every edition of an imported case, those gone too, since a file made from one may be left under a hold. */
async function editionsOf(state: State, ctx: CallContext, imported: ImportId): Promise<readonly ImportedEditionId[]> {
  const { ops } = state.given;
  const whole = await call(ops, ctx, importedCase, { imported });
  // A case that isn't held any more names nobody here.
  if (!whole.ok && whole.code === "import_unknown") return [];
  const editions = must(whole, "an imported case").expunged.map((one) => one.id);
  let after: string | null = null;
  for (;;) {
    const page: EditionPage = must(
      await call(ops, ctx, importedEditions, { imported, after, limit: 200 }),
      "a case's editions",
    );
    editions.push(...page.items.map((one) => one.id));
    if (page.next === null) return editions;
    after = page.next;
  }
}
/** Empties each approved file here that names the publisher of an edition, and each blank and file that holds what one of
 *  its findings claims; or, for what a publisher says of itself, each file that names it for any edition of the case. */
export const publisherWordsCopied =
  (state: State): PublisherWordsCopied =>
  async (ctx, { imported, edition }, ground, reason) => {
    const editions = edition === null ? await editionsOf(state, ctx, imported) : [edition];
    const forms = edition === null ? (["edition"] as const) : (["edition", "claim"] as const);
    return removeCopies(state, ctx, ground, reason, drawnCopies(state, forms, editions));
  };

/** Empties the stake a project declared at an instant from the stamp of every approval here. */
export const stakeCopies: typeof C.stakeCopies = (handle) => (ctx, project, since: Instant, ground, reason) => {
  const state = State.of(handle);
  return removeCopies(state, ctx, ground, reason, () =>
    state
      .rows(
        sql`SELECT p.outgoing, p.act FROM ${APPROVAL} p JOIN ${OUTGOING} t ON t.outgoing = p.outgoing WHERE t.project = ${project} AND p.stake_since = ${since}`,
      )
      .map(({ outgoing, act }) => ({ text: String(outgoing), act: String(act), slot: "stake" }))
      .filter((slot) => isHeld(state, slot)),
  );
};

// ---- once a document is expunged ----

/** Before those of the packages beneath that follow an expunging too. */
const PHASE = 20;
/** The slots of texts that go with a document: not a short quotation in the version that was sent, nor the approved file of
 *  that version where nothing else in its words goes. */
// canon:1kgn89 — A passage of under 16 letters goes from a sent letter only where Civicsmith filled it in, and the member is told that it may stand elsewhere
function slotsGoing(state: State, document: Id<string>): ReturnType<typeof slotsDrawn> {
  const stays = (text: string): readonly Slot[] => {
    const sent = versionSent(state, text);
    const version = versionsHeld(state, text).find((one) => one.version === sent);
    if (version === undefined) return [];
    const mine = fillsKept(state, version).filter((one) => one.value !== null && passagesIn(one).includes(document));
    const short = mine.filter(isShortQuoted).map((one) => ({ act: version.act, slot: fillSlot(one.blank) }));
    if (short.length < mine.length) return short;
    const files = approvalsHeld(state, text).filter((one) => one.version === sent);
    return [...short, ...files.map((one) => ({ act: one.approval, slot: "file" }))];
  };
  const drawn = slotsDrawn(state, "passage", [document]);
  const kept = new Map([...new Set(drawn.map(({ text }) => text))].map((text) => [text, stays(text)] as const));
  return drawn.filter(
    ({ text, act, slot }) => !(kept.get(text) ?? []).some((one) => one.act === act && one.slot === slot),
  );
}
/** Takes out the short quotations of expunged documents that stayed in a version only because it was sent, once its sending
 *  was taken back, whether or not a later version was sent since: by the act and on the ground that each document went by, whenever the scheduler runs. */
// canon:1kgn89 — A passage of under 16 letters goes from a sent letter only where Civicsmith filled it in, and the member is told that it may stand elsewhere
export async function takeUnsent(state: State, ctx: CallContext): Promise<void> {
  const left = state.rows(
    sql`SELECT DISTINCT p.outgoing, p.source FROM ${PASSAGE} p JOIN ${PASSAGE} q ON q.outgoing = p.outgoing AND q.version = p.version AND q.blank = p.blank AND q.place = p.place AND q.source = p.outgoing JOIN ${SENDING} s ON s.outgoing = p.outgoing AND s.version = p.version WHERE p.source <> p.outgoing`,
  );
  for (const row of left) {
    const [from, document] = [String(row.outgoing), String(row.source)] as [Id<string>, Id<string>];
    const went = wholeExpunging(state.given.record, document);
    if (went === null) continue;
    const { ground, by } = went;
    const slots = () => slotsGoing(state, document).filter((one) => one.text === from);
    const one: Removal = { from, slots, proposals: [], passages: true };
    if (!anythingLeft(state, one)) continue;
    const isConfidential = ground.ground === "confidential";
    const asking = { over: { form: "bundle", bundle: from }, ground: ground.ground, follows: document } as const;
    await askHoldOf(state.given.store, asking, (hold) =>
      state.transact(ctx, (tx) => {
        if ((!isConfidential || hold.stands === false) && anythingLeft(state, one))
          removeOne(state, tx, one, { ground, by, reason: "", hold }, isConfidential);
        return accept(true);
      }),
    );
  }
}
/** The consumer `filings-expunged`: of a document expunged, empties each blank that a passage of it filled, changed since
 *  or not, in every version of every text, and takes the words from each approved file of such a version, by the member
 *  and on the ground of that expunging, each text's own hold asked, and the whole team's of why a machine pointed out a
 *  sentence that held one. No bundle is written, since none holds a passage.
 *  Then it notes the letters sent out of whose documents the passage is still to go (`as-sent.ts`). Of a document that
 *  stays while its file gives way, as another letter's does, it empties what was filled from the file that is gone. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function filingsExpunged(state: State): ConsumerSpec {
  const { store, record, clock } = state.given;
  const copies = (document: Id<string>) => slotsGoing(state, document);
  /** Those that were read from a file before it gave way, by when each was written. */
  const readFrom = ({ document, until }: FileWent) =>
    copies(document).filter(({ act }) => Date.parse(actHeld(state, act)?.at ?? "") <= Date.parse(until));
  const slotsOfWent = (
    went: Pick<FileWent, "document"> & { readonly went: "document" | "file"; readonly until?: Instant },
  ) =>
    went.went === "file" && went.until !== undefined
      ? readFrom({ document: went.document, went: "file", until: went.until })
      : copies(went.document);
  return whenExpunged({
    ...{ store, record, clock, producedBy: PRODUCED_BY, tables: EXPUNGED },
    name: "filings-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    files: true,
    held: (_tx, _ctx, asked) =>
      asked.filter((one) =>
        one.went === "file"
          ? readFrom(one).length > 0
          : copies(one.document).length > 0 || leavable(state, { source: one.document }).length > 0,
      ),
    // Whatever is held of it here stands in a text, whose own hold covers it.
    remove: (tx, _ctx, went) => {
      if (went.went === "document") leave(state, tx, { source: went.document });
      else if (went.hold.stands !== false && !isToldOf(state, went))
        keepRemoval(state, tx, went.document, { ...went, reason: "" }).tell();
    },
    under: [],
    stays: () => [],
    elsewhere: (went) =>
      [...new Set(slotsOfWent(went).map(({ text }) => text as Id<string>))].flatMap((text) => {
        const slots = () => slotsOfWent(went).filter((one) => one.text === text);
        // Why the document went its own expunging says.
        const one: Removal = { from: text, slots, proposals: [], passages: true };
        const by = (over: HoldAnswer["over"]) => ({
          over,
          remove: (tx: Transaction, _ctx: CallContext, { ground, by, hold }: Omit<Why, "reason">): void => {
            const stays = over.form === "bundle" && ground.ground === "confidential";
            if (anythingLeft(state, one)) removeOne(state, tx, one, { ground, by, reason: "", hold }, stays);
          },
        });
        // Of what was kept of a machine's words nothing is asked again here: `takeLeftWords` takes it.
        if (!anythingLeft(state, one)) return [];
        // As in `removeAll`: where a machine said why of a sentence there, all goes by the answer for the whole team, which
        // covers the text. Where that is refused, as by a hold before locks are registered, what is confidential goes
        // by the text's own without that.
        const own = by({ form: "bundle", bundle: text });
        return resting(state, one).length > 0 ? [by({ form: "whole" }), own] : [own];
      }),
  });
}

/** Whether the feed has told that what was read from a file went under a hold on its document: the removal is run again
 *  until all of it has gone. */
const isToldOf = (state: State, { document, until }: FileWent): boolean =>
  state.rows(sql`SELECT 1 FROM ${REMOVAL} WHERE removed_from = ${document} AND at >= ${until}`).length > 0;

// ---- once something that a run had read is expunged ----

/** Removes why a run proposed each sentence, by the hold's answer for the whole team, since that rests on another thing
 *  than the text; the sentence stays pointed out. A mark holds no copy of it (`sentences.ts`). */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetFilingsWords = (state: State): WordsForgetter =>
  forgetsWords({
    store: state.given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${PROPOSED} WHERE proposal IN (SELECT proposal FROM ${PROPOSAL} WHERE machine = 1 AND by_actor = ${by} AND at >= ${from})`,
      )) {
        const held = jsonOf<JsonValue>(row.says);
        const left = withoutFreeWords(FILINGS_FREE_WORDS, held);
        const key = { proposal: String(row.proposal), outgoing: String(row.outgoing) };
        if (left !== held) rows.put(PROPOSED, key, row, { says: JSON.stringify(left) });
      }
    },
  });

// ---- telling of what went under a hold ----

const POSITION = "position";
/** The last position given, the end of the feed where a copy put back holds none yet. */
export const lastPosition = (state: State): number => {
  const [{ last = 0 } = {}] = state.rows(sql`SELECT max(position) AS last FROM ${FEED}`);
  return Math.max(Number(state.kept(POSITION) ?? 0), Number(last ?? 0));
};
export const filingsExpungedUnderHold: typeof C.filingsExpungedUnderHold = (handle, after, limit) => {
  const state = State.of(handle);
  // A machine's words go by no removal here, so they are told from what they left, after a place of their own.
  const [ofRemovals = "", ofWords = ""] = (after ?? "").split("~");
  const from = Number(ofRemovals);
  if (![from, Number(ofWords)].every((one) => Number.isSafeInteger(one) && one >= 0))
    throw new TypeError("filings: a position this package never gave");
  const most = limitOf(limit, 200);
  const rows = state.rows(
    sql`SELECT f.position, r.* FROM ${FEED} f JOIN ${REMOVAL} r ON r.removal = f.removal WHERE f.position > ${from} ORDER BY f.position LIMIT ${most}`,
  );
  const removed = rows.map(({ removed_from, project, ground, by_actor, at, hold }) => ({
    ...{ over: removed_from, project, by: by_actor, at, hold },
    ground: (JSON.parse(String(ground)) as ExpungeGround).ground,
  }));
  const words = despiteHoldWithWords(
    state.given.store,
    PACKAGE_NAME,
    [],
    [PROPOSED],
    ofWords === "" ? null : Number(ofWords),
    most - rows.length,
  );
  const next = [String(rows.at(-1)?.position ?? ofRemovals), ...(words.next === null ? [] : [words.next])].join("~");
  type Told = ReturnType<typeof C.filingsExpungedUnderHold>;
  return {
    removed: [
      ...(removed as unknown as Told["removed"]),
      ...words.expunged.map(({ position: _, ...one }) => ({ ...one, project: null })),
    ],
    next: next === "" ? null : next,
  };
};
/** Gives the removals that went on under a hold their positions anew, in the order they were done, past any given before:
 *  no position travels, so it goes on from the time itself, which no count of removals has reached. */
export function feedAnew(state: State, tx: Transaction): void {
  const from = Math.max(state.given.clock.now(), lastPosition(state));
  runIn(tx, sql`DELETE FROM ${FEED}`);
  runIn(
    tx,
    sql`INSERT INTO ${FEED} (position, removal) SELECT ${from} + row_number() OVER (ORDER BY write_order), removal FROM ${REMOVAL} WHERE hold IS NOT NULL`,
  );
  const [{ last = null } = {}] = state.rows(sql`SELECT max(position) AS last FROM ${FEED}`);
  keep(tx, POSITION, Math.max(from, Number(last ?? 0)));
}
