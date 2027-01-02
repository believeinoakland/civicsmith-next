// Approving a text, taking that back, and what follows it outside: that it was sent, and a partner's signature. One
// judge says what refuses an approval, for what a member is shown before it, with the text's page, and for the act.

import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { canonicalJson, type Id, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Reason } from "@civicsmith/slice-action";
import { recordSentFor } from "@civicsmith/slice-action-dates";
import {
  mayPrepare,
  placeRefused,
  primaryOf,
  sessionRefused,
  stakeDeclared,
  stampFor,
} from "@civicsmith/slice-filing-facts";
import { teamIdentityOf } from "@civicsmith/slice-public-read";
import { entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { accusedBeside, accusedIn } from "./accusing.ts";
import { followSending } from "./as-sent.ts";
import { basisApproved, basisNow } from "./basis.ts";
import { type ArgsOf, FILINGS_MAX } from "./declare.ts";
import { detailsOf, detailsSaid, namedKept } from "./details.ts";
import { actOnText, Eyes, textSeen } from "./eyes.ts";
import { approvalsHeld, fillsHeld, isFingerprint, said, signaturesHeld, versionsHeld, wordsFilled } from "./held.ts";
import { answerAsked, answerDayStands, printedWith, type VersionOf } from "./lines.ts";
import { type ColumnsRead, columnsRead, isStopped, type ListFound, listsIn, nobodyKept, nobodySaid } from "./lists.ts";
import {
  approvalShown,
  type Checked,
  checkedNow,
  nowShown,
  outgoingShown,
  signatoryShown,
  upon,
  versionReached,
} from "./outgoing.ts";
import { notCurrent, placedIn } from "./placed.ts";
import { asRead } from "./prepare.ts";
import { accusesOf, type SentenceFound, type SentenceRead, sentencesRead } from "./sentences.ts";
import { rulesOtherwise } from "./spoken.ts";
import { digestsTold, sentNow } from "./standing.ts";
import type { State } from "./state.ts";
import { type StayAsked, staysAsked } from "./stays.ts";
import {
  accept,
  asJson,
  blanksIn,
  fingerprintOf,
  isQuoted,
  must,
  refuse,
  sentenceKey,
  spelled,
  utf8,
} from "./values.ts";
import { LONG, wordingOf } from "./wording.ts";
import { keepApproval, keepSending, keepSignature, keepTakenBack, knowAgain } from "./write.ts";

type Verdict = {
  readonly refusals: readonly Refusal[];
  readonly stays: readonly StayAsked[];
  readonly details: readonly C.DetailTold[];
  readonly lists: readonly ListFound[];
};
type Refusal = {
  readonly code: C.ApproveRefused;
  readonly sentences: readonly string[];
  readonly blanks: readonly C.BlankName[];
  readonly documents?: readonly Id<string>[];
  readonly facts?: readonly RefusalFact[];
};
/** What refuses or asks of a version's sentences by how they stood to the record. */
type Found = {
  /** The words of those that the record contradicts, and, as `unchecked`, of those that can't be checked for the call. */
  readonly contradicted: ReadonlySet<string>;
  /** The words of those that say a small number of people by race or the like. */
  readonly small: ReadonlySet<string>;
  readonly unchecked: ReadonlySet<string>;
  /** By the words of each statement of fact with a figure, a day, a name or a quotation that is in nothing it cites, the
   *  first such that is asked about (`notAsked`); none in a language that the check doesn't read. */
  readonly lacking: ReadonlyMap<string, string>;
};
function foundIn(found: readonly SentenceFound[], language: string): Found {
  const sentences = found.map(({ shown }) => shown);
  const those = (which: (one: C.SentenceShown) => boolean) => new Set(sentences.filter(which).map((one) => one.words));
  return {
    contradicted: those((one) => one.faults?.some(({ code }) => code === "sentence_contradicted") === true),
    small: new Set(found.flatMap(({ shown, smallCount }) => (smallCount === null ? [] : [shown.words]))),
    unchecked: those((one) => one.faults === null),
    lacking: new Map(
      primaryOf(language) === "en"
        ? found.flatMap(({ shown, lacks }) => (lacks === null ? [] : [[shown.words, lacks] as const]))
        : [],
    ),
  };
}

/** Every code by which approving a version would be refused now, in the order of the contract; and of which sentences it is
 *  asked why they stay, but for those that have to be written anew. At once, so that the act judges in its own transaction; `null` where what was checked has moved since, and is to be checked again. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
function judge(eyes: Eyes, of: VersionOf, asked: Checked, columns: ColumnsRead): Verdict | null {
  const { state, action } = eyes;
  const { text, version } = of;
  if (action === null) throw new TypeError("filings: a text is approved for an action");
  if (asked.version !== version.version || asked.basis !== basisNow(state, upon(eyes, of))) return null;
  const checked = foundIn(asked.sentences, version.language);
  const asking = Eyes.on(state, eyes.ctx, action.action);
  if (asking === null) return null;

  const refusals: Refusal[] = [];
  const give = (code: C.ApproveRefused, sentences: readonly string[] = [], blanks: readonly string[] = []) =>
    void refusals.push({ code, sentences, blanks: blanks as readonly C.BlankName[] });
  if (sentNow(state, text.text) !== null) give("text_sent");
  for (const code of mayPrepare(asking.sight, text.purpose)) give(code);

  const words = said(state, version.act, "words")?.words ?? null;
  if (words === null) give("words_removed");
  const read = sentencesRead(asking, version);
  const those = (which: (one: SentenceRead) => boolean) => read.filter(which).map((one) => one.words);
  // What else of the action is withheld refuses nothing: only what the file must say, and what a sentence cites.
  const file = Eyes.on(state, eyes.ctx, action.action);
  const { exhibits } = file !== null && words !== null ? printedWith(file, of) : { exhibits: [] };
  const documents = [...new Set(exhibits.map(({ piece }) => piece.document))];
  const accused = words === null ? new Map() : accusedIn(asking, version, text.purpose);
  const stake = stakeDeclared(state.facts, text.project);
  // The stamp prints the team's own stake too.
  const ofTeam = teamIdentityOf(state.given.publicRead).stake?.says;
  const declared = [action.stake?.words, stake.ok ? stake.value?.says : null, ofTeam];
  const stakes = [...new Set(declared.flatMap((one) => one ?? []))];
  const beside = stakes.map((one) => [one, accusedBeside(asking, one)] as const);
  const unchecked = [
    ...those((one) => checked.unchecked.has(one.words) || accusesOf(accused, one.words) === null),
    ...beside.flatMap(([one, accuses]) => (accuses === null ? [one] : [])),
  ];
  if (unchecked.length > 0 || file?.withheld === true) give("text_withheld", unchecked);
  // canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
  const contradicted = those((one) => checked.contradicted.has(one.words));
  if (contradicted.length > 0) give("sentence_contradicted_held", contradicted);
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  const small = those((one) => checked.small.has(one.words));
  if (small.length > 0) give("sentence_small_count", small);
  // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
  const lists = listsIn(asking, version, documents, columns);
  if (lists === null) return null;
  // One of which the approver may say what lets it go is asked about, as what is in `details`.
  const certain = lists.filter(isStopped).map(({ told }) => told.document);
  if (certain.length > 0)
    refusals.push({ code: "exhibit_lists_people", sentences: [], blanks: [], documents: certain });
  // canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
  const unresolved = those((one) => !one.covers);
  if (unresolved.length > 0) give("sentence_unresolved", unresolved);
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  const accusing = [
    ...those((one) => (accusesOf(accused, one.words)?.length ?? 0) > 0),
    ...beside.flatMap(([one, accuses]) => ((accuses ?? []).length > 0 ? [one] : [])),
  ];
  if (accusing.length > 0) give("words_accuse", accusing);

  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  const fallen = words === null ? null : notCurrent(asking, of);
  if (fallen !== null) refusals.push({ code: "statement_not_current", sentences: [], blanks: [], facts: fallen.facts });

  const filled = new Set<string>(fillsHeld(state, version).flatMap((one) => (one.value === null ? [] : [one.blank])));
  const unfilled = blanksIn(words ?? "").filter((name) => !filled.has(name));
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  if (unfilled.some(isQuoted)) give("passage_removed");
  const open = unfilled.filter((name) => !isQuoted(name));
  if (open.length > 0) give("blank_open", [], open);
  if (answerAsked(text.purpose) && !answerDayStands(asking, of)) give("answer_day_missing");
  if (!stake.ok) give("stake_unread");
  const rewritten = new Set([...contradicted, ...small, ...accusing]);
  const standing = read.filter((one) => !rewritten.has(one.words));
  // By the words as this call reads them: of one from whom they are kept nothing in them is asked.
  const told = asking.writtenIn(version).words === null ? null : wordsFilled(state, version);
  return {
    refusals,
    stays: staysAsked(asking, text.text, standing, checked.lacking),
    details: told === null ? [] : detailsOf(asking, [told, ...stakes], documents),
    lists,
  };
}

/** What a member is told of approving the latest version of a text before they do, by how its sentences were found as its
 *  page was read, so that they are checked once for both; `null` where anything that was judged by has moved meanwhile. */
function beforeApproving(
  state: State,
  ctx: CallContext,
  id: C.TextId,
  checked: Checked,
  columns: ColumnsRead,
): C.BeforeApproving | null {
  const reached = versionReached(state, ctx, id, null);
  if (reached === null || reached.eyes.action === null) return null;
  const { eyes, of } = reached;
  const verdict = judge(eyes, of, checked, columns);
  if (verdict === null) return null;
  const { refusals, stays, details, lists } = verdict;
  const place = placeRefused(state.facts, ctx, reached.eyes.action);
  const first = place === null || place === "not_a_session" ? [] : [{ code: place, sentences: [], blanks: [] }];
  return {
    refusedFor: [...first, ...refusals.map(({ facts: _facts, ...told }) => told)],
    stays: stays.map(({ words, missing, said: at }) => ({
      ...{ sentence: words, missing },
      said: at === null ? null : eyes.written(at.act, at.slot),
    })),
    details,
    lists: lists.map(({ told }) => told),
    otherwise: rulesOtherwise(state, ctx, of),
  };
}
export async function readOutgoingRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.readOutgoing>) {
  for (;;) {
    const reached = versionReached(state, ctx, args.text, args.version);
    if (reached === null) return refuse("text_unknown");
    const { text, checked } = await outgoingShown(reached.eyes, reached.of);
    const isAsked = sessionRefused(ctx) === null && text.sent === null && text.version === text.latest;
    const approving = isAsked
      ? beforeApproving(state, ctx, text.text, checked, await columnsRead(reached.eyes, reached.of))
      : null;
    if (!isAsked || approving !== null) return accept({ text, approving });
  }
}

/** What an approved text is, whole, as it is stored, and its words' own fingerprint, the same in every copy. */
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
function fileOf(eyes: Eyes, of: VersionOf) {
  const words = spelled(wordsFilled(eyes.state, of.version) ?? "");
  const { lines, exhibits } = printedWith(eyes, of);
  const file: C.OutgoingFile = {
    ...{ format: "civicsmith-outgoing/1", words, language: of.version.language, lines, exhibits },
    statements: placedIn(eyes.state, of.version).flatMap(({ says }) =>
      says === null ? [] : [{ as: "civicsmith_states", words: says } as const],
    ),
  };
  return { file: canonicalJson(asJson(file)), fingerprint: fingerprintOf(words) };
}
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
export async function approveTextRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.approveText>) {
  // Asked before a transaction is open, since it may write.
  state.secret();
  for (;;) {
    const read = asRead(state, ctx, args.text, args.seen);
    if (!read.ok) return read;
    const checked = await checkedNow(read.value.eyes, read.value.latest);
    const columns = await columnsRead(read.value.eyes, read.value.latest);
    const approved = state.transact(ctx, (tx) => {
      const now = asRead(state, ctx, args.text, args.seen);
      if (!now.ok) return now;
      const { eyes, latest } = now.value;
      const { text, version } = latest;
      const verdict = judge(eyes, latest, checked, columns);
      if (verdict === null) return refuse("judged_otherwise");
      const [first] = verdict.refusals;
      if (first !== undefined) return refuse(first.code, concerning(first));
      const stays = staysSaid(verdict.stays, args.stays);
      if (!stays.ok) return stays;
      const named = detailsSaid(verdict.details, args.details);
      if (!named.ok) return named;
      const nobody = nobodySaid(eyes, verdict.lists, args.listsNobody);
      if (!nobody.ok) return nobody;
      const { file, fingerprint } = fileOf(eyes, latest);
      const stamp = stampFor(state.facts, ctx, text.project, utf8(file), args.credit);
      if (!stamp.ok) return stamp;
      const last = approvalsHeld(state, text.text).findLast((one) => one.version === version.version);
      const basis = basisApproved(eyes, upon(eyes, latest), last?.basis ?? version.basis);
      const kept = { text: text.text, version: version.version, file, stamp: stamp.value, fingerprint, basis };
      const approval = keepApproval(state, tx, ctx, {
        ...{ ...kept, stays: stays.value },
        named: namedKept(state, tx, named.value),
        nobody: nobodyKept(state, tx, nobody.value),
      });
      return accept({ text: kept.text, version: kept.version, approval });
    });
    if (!approved.ok) {
      if (approved.code === "judged_otherwise") continue;
      return approved as Exclude<typeof approved, { readonly code: "judged_otherwise" }>;
    }
    const { text: id, version, approval } = approved.value;
    const text = await nowShown(state, ctx, id, version, checked);
    const seen = textSeen(state, ctx, id);
    const held = approvalsHeld(state, id).find((one) => one.approval === approval);
    const of = versionsHeld(state, id).find((one) => one.version === version);
    if (seen === null || held === undefined || of === undefined)
      throw new TypeError("filings: an approval just given is not held");
    return accept({ text, approval: approvalShown(seen.eyes, { text: seen.text, version: of }, held) });
  }
}
/** Why each sentence asked about stays: as its approver says it now, or said it before of the very same; or that one named
 *  isn't asked about, or named twice, or that nothing is said of one. */
// canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
function staysSaid(asked: readonly StayAsked[], given: ArgsOf<typeof C.approveText>["stays"]) {
  const naming = (words: readonly string[]) => ({
    facts: words.map((value): RefusalFact => ({ name: "sentence", value })),
  });
  const keys = given.map(({ sentence }) => sentenceKey(sentence));
  const wrong = given.filter(
    (_, at) => keys.indexOf(keys[at] ?? "") !== at || !asked.some(({ sentence }) => sentence === keys[at]),
  );
  if (wrong.length > 0) return refuse("sentence_unknown", naming(wrong.map((one) => one.sentence)));
  const unsaid = asked.filter(({ said: before, sentence }) => before === null && !keys.includes(sentence));
  if (unsaid.length > 0) return refuse("sentence_stay_unsaid", naming(unsaid.map((one) => one.words)));
  const stays: (StayAsked & { readonly why: Reason | null })[] = [];
  for (const one of asked) {
    const mine = given[keys.indexOf(one.sentence)];
    const why = mine === undefined ? null : wordingOf(mine.why, "stays", LONG());
    if (why?.ok === false) return { ...why, facts: [...why.facts, ...naming([one.words]).facts] };
    stays.push({ ...one, why: why === null ? null : { words: why.value.words, drafted: null } });
  }
  return accept(stays);
}
/** What a refusal is about: each sentence and each blank by its words, and each document by its id. */
const concerning = ({ sentences, blanks, documents, facts = [] }: Refusal) => ({
  facts: [
    ...facts,
    ...sentences.map((value) => ({ name: "sentence", value }) as const),
    ...blanks.map((value) => ({ name: "blank", value }) as const),
  ] satisfies readonly RefusalFact[],
  ...(documents !== undefined && { items: documents }),
});

/** The caller's approval of a version that stands, `null` for none. */
const mineOf = (state: State, ctx: CallContext, text: string, version: number) =>
  approvalsHeld(state, text).find(
    (one) => one.version === version && one.by === ctx.caller && one.state === "standing",
  ) ?? null;

export async function takeBackApprovalRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.takeBackApproval>) {
  const done = state.transact(ctx, (tx) => {
    const may = actOnText(state, ctx, args.text);
    if (!may.ok) return may;
    const { text } = may.value.text;
    if (!versionsHeld(state, text).some((one) => one.version === args.version)) return refuse("text_unknown");
    if (sentNow(state, text) !== null) return refuse("text_sent");
    const mine = mineOf(state, ctx, text, args.version);
    if (mine === null) return refuse("not_approved");
    const why = wordingOf(args.reason, "reason", LONG());
    if (!why.ok) return why;
    keepTakenBack(state, tx, ctx, { text, approval: mine.approval, why: why.value });
    return accept(text);
  });
  return done.ok ? accept({ text: await nowShown(state, ctx, done.value, args.version) }) : done;
}

/** Records a sending in the commit in which the action keeps its own entry of it, so that neither stands alone. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
export async function recordTextSentRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.recordTextSent>) {
  const { document, version, sent } = args;
  const done = state.transact(ctx, (tx) => {
    const may = actOnText(state, ctx, args.text);
    if (!may.ok) return may;
    const { text, action } = may.value.text;
    if (!versionsHeld(state, text).some((one) => one.version === version)) return refuse("text_unknown");
    if (sentNow(state, text) !== null) return refuse("text_sent");
    if (mineOf(state, ctx, text, version) === null) return refuse("not_approved");
    const entry = recordSentFor(state.given.dates, tx, ctx, { ...sent, action, held: { document } });
    state.moved();
    if (!entry.ok) return entry;
    const held = must(parseId(INFORMATION_ID, document), "the document of a sending");
    keepSending(state, tx, ctx, { text, version, entry: entry.value, document: held });
    followSending(state, tx, text, held);
    return accept(text);
  });
  if (done.ok) await arm(state.given.scheduler);
  return done.ok ? accept({ text: await nowShown(state, ctx, done.value, version) }) : done;
}

/** How a partner's signature is held: by a document that the member sees, or by their own account. */
function signedBy(state: State, ctx: CallContext, held: ArgsOf<typeof C.recordSignatory>["held"]) {
  if ("account" in held) {
    const account = wordingOf(held.account, "signed_account", LONG());
    return account.ok ? accept({ account: account.value }) : account;
  }
  const document = parseId(INFORMATION_ID, held.document);
  if (!document.ok || !heldAndVisible(state.given.record, ctx, document.value).ok)
    return refuse("document_unknown", { items: [held.document as Id<string>] });
  return accept({ document: document.value });
}
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export async function recordSignatoryRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.recordSignatory>) {
  return state.transact(ctx, (tx) => {
    const may = actOnText(state, ctx, args.text);
    if (!may.ok) return may;
    const { text, eyes } = may.value;
    const approved = approvalsHeld(state, text.text).filter((one) => one.state === "standing");
    if (approved.length === 0) return refuse("not_approved");
    const partner = entityOf(state.given.entities, ctx, args.of);
    if (!partner.ok) return refuse("entity_unknown", { items: [args.of as Id<string>] });
    const by = partner.value.id;
    if (eyes.action?.partners.some((one) => one.of === by || one.of === args.of) !== true)
      return refuse("not_a_partner", { items: [by] });
    const fingerprint = args.fingerprint.trim().toLowerCase();
    // Of words removed before they were sent nobody is told whether a fingerprint is theirs.
    const told = new Set(
      versionsHeld(state, text.text).flatMap((one) => (digestsTold(state, one) ? [one.version] : [])),
    );
    const same = approved.find((one) => told.has(one.version) && isFingerprint(state, one.kept, fingerprint));
    if (same === undefined) return refuse("fingerprint_differs");
    if (same.fingerprint === null) knowAgain(state, tx, { text: text.text, version: same.version }, fingerprint);
    const signed = signaturesHeld(state, text.text);
    const field: RefusalFact = { name: "field", code: "signatories" };
    if (signed.some((one) => one.of === by && isFingerprint(state, one.kept, fingerprint)))
      return refuse("too_many", { facts: [field] });
    const size = signed.length + 1;
    if (size > FILINGS_MAX.signatories)
      return refuse("too_many", {
        facts: [field, { name: "size", value: size }, { name: "bound", value: FILINGS_MAX.signatories }],
      });
    const held = signedBy(state, ctx, args.held);
    if (!held.ok) return held;
    const kept = { text: text.text, by, fingerprint: fingerprint as Sha256Hex, held: held.value };
    const act = keepSignature(state, tx, ctx, kept);
    const now = signaturesHeld(state, text.text).find((one) => one.act === act);
    if (now === undefined) throw new TypeError("filings: a signature just recorded is not held");
    return accept({ signatory: signatoryShown(eyes, now) });
  });
}
