// A text as it is read: listed, whole at one version, and how it read (`TextSeen`), which an act that revises or
// approves it gives back.

import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { passageText } from "@civicsmith/intake-text";
import { canonicalJson, type Id, type Instant, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { Actor } from "@civicsmith/kernel-store";
import { entryOf } from "@civicsmith/slice-action";
import { clockOf } from "@civicsmith/slice-action-dates";
import type { PieceNamed } from "@civicsmith/slice-content";
import type { DeterminationId } from "@civicsmith/slice-determinations";
import {
  type BlankFilled,
  blankTold,
  type ClaimsRead,
  citeSeen,
  claimsRead,
  determinationWhole,
  disclosedBy,
  findingsUnder,
  isActWithdrawn,
  noticesFor,
  pieceKey,
  thingsOf,
  venueSeen,
} from "@civicsmith/slice-filing-facts";
import { versionSince } from "@civicsmith/slice-filing-templates";
import { ENTITY_ID, entityOf } from "@civicsmith/substrate-entities";
import { EVENT_ID, eventKnownAs, eventOf, knownBy } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { passageElsewhere } from "./as-sent.ts";
import { basisMoved, basisNow, basisSeen, type RestsUpon, restsOnWithdrawn } from "./basis.ts";
import type { ArgsOf } from "./declare.ts";
import { FILINGS_MAX, FILINGS_PAGE_MAX } from "./declare.ts";
import { slotsDrawn } from "./derive.ts";
import { unnamedIn } from "./details.ts";
import { Eyes, type TextSeen, textSeen } from "./eyes.ts";
import { blanksGiven } from "./from-record.ts";
import {
  type ApprovalHeld,
  actHeld,
  approvalsHeld,
  emptiedAt,
  type FileRest,
  fileHeld,
  fillSlot,
  fillsHeld,
  isFingerprint,
  partsLeft,
  passagesIn,
  type SignatureHeld,
  said,
  secretOf,
  signaturesHeld,
  type TextHeld,
  textsBefore,
  textsHeld,
  type VersionHeld,
  versionsHeld,
} from "./held.ts";
import { citesUnder, piecesListed, printedWith, type VersionOf } from "./lines.ts";
import { nobodyShown } from "./lists.ts";
import { notCurrent, placedFrom, placedIn, placedShown, statementsMoved } from "./placed.ts";
import { phrasingsHeld, reasonKey } from "./pointing.ts";
import { type SentenceFound, type SentencesJudged, sentencesFound, sentencesRead } from "./sentences.ts";
import { digestsTold, fingerprintsTold, isApprovalGood, sentNow, versionSent } from "./standing.ts";
import { orderAfter, positionAt, State } from "./state.ts";
import { staysShown } from "./stays.ts";
import {
  accept,
  asJson,
  blanksIn,
  holdsPrinted,
  isQuoted,
  jsonOf,
  limitOf,
  refuse,
  sentenceKey,
  wordsOf,
} from "./values.ts";

/** What a version rests on. */
export const upon = (eyes: Eyes, of: VersionOf): RestsUpon => ({
  ...{ action: of.text.action, cites: citesUnder(eyes, of), answerBy: of.version.answerBy },
});
/** The latest version of a text. */
export function latestOf(state: State, text: TextHeld): VersionOf {
  const version = versionsHeld(state, text.text).at(-1);
  if (version === undefined) throw new TypeError("filings: a text with no version");
  return { text, version };
}
/** The sentences of a version as they stood to the record, which had to be waited for, and by what that was judged. */
export type Checked = {
  readonly version: number;
  readonly basis: string;
  readonly judged: SentencesJudged;
  readonly sentences: readonly SentenceFound[];
};
/** They are not asked again where the same call gives back what it was told of the same version and nothing that this
 *  rests on moved since (`before`). */
export async function checkedNow(eyes: Eyes, of: VersionOf, before: Checked | null = null): Promise<Checked> {
  const { version } = of.version;
  const basis = basisNow(eyes.state, upon(eyes, of));
  const given = before?.version === version && before.basis === basis ? before.judged : null;
  return { version, basis, ...(await sentencesFound(eyes, of.version, given)) };
}
/** How a version reads to a call now: which it is, why each of its sentences is pointed out, and how all it rests on
 *  stands, as far as the call may see. It holds no words. */
// canon:343836 — A write over a stale base is never silently applied
export function seenNow(eyes: Eyes, of: VersionOf): C.TextSeen {
  const pointed = sentencesRead(eyes, of.version).map((one) => [sentenceKey(one.words), one.pointed.map(reasonKey)]);
  const { withheld } = eyes;
  const statements = [placedShown(eyes, of), notCurrent(eyes, of)?.facts ?? []];
  eyes.withheld = withheld;
  const read = [of.text.text, of.version.version, pointed, basisSeen(eyes, upon(eyes, of)), statements];
  return sha256(`${eyes.state.secret()}\n${canonicalJson(asJson(read))}`) as string as C.TextSeen;
}

/** What a text shows in a list, of one of its versions. */
export function listedAt(eyes: Eyes, { text, version }: VersionOf): C.TextListed {
  const { state, action } = eyes;
  const standing = approvalsHeld(state, text.text).filter((one) => isApprovalGood(state, one, version));
  const sent = sentNow(state, text.text);
  return {
    ...{ text: text.text, action: text.action, project: text.project, purpose: text.purpose },
    is: venueSeen(eyes.sight) ? "filing" : "communication",
    ...{ version: version.version, by: version.by, at: version.at },
    approvedBy: [...new Set<Actor>(standing.map((one) => one.by))],
    sent: sent === null ? null : { version: sent.version, entry: sent.entry },
  };
}

// canon:m3nb22 — A count is a disclosure
export async function textsRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.texts>) {
  const { action, project, unsent } = args;
  const list = `texts ${canonicalJson({ action, project, unsent })}`;
  const from = orderAfter(state, list, args.after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const limit = limitOf(args.limit, FILINGS_PAGE_MAX);
  const seen = new Map<string, Eyes | null>();
  const found: { readonly order: number; readonly item: C.TextListed }[] = [];
  for (const text of textsBefore(state, from.value, { action, project })) {
    if (found.length > limit) break;
    if (!seen.has(text.action)) seen.set(text.action, Eyes.on(state, ctx, text.action));
    const eyes = seen.get(text.action) ?? null;
    if (eyes === null) continue;
    const item = listedAt(eyes, latestOf(state, text));
    if (!unsent || (item.sent === null && item.approvedBy.length > 0)) found.push({ order: text.order, item });
  }
  const page = found.slice(0, limit);
  const last = page.at(-1);
  const next = found.length > limit && last !== undefined ? positionAt(state, list, last.order) : null;
  return accept({ items: page.map(({ item }) => item), next });
}

/** The blanks that stand in a version's words, filled, or open with why. One that the record could fill by now is the
 *  member's to fill, by a next version. */
function blanksShown(
  eyes: Eyes,
  { version }: VersionOf,
  names: readonly string[],
  claims: ClaimsRead,
): C.OutgoingShown["blanks"] {
  const held = new Map<string, ReturnType<typeof fillsHeld>[number]>(
    fillsHeld(eyes.state, version).map((one) => [one.blank, one] as const),
  );
  if (eyes.action === null) return [];
  const asking = Eyes.on(eyes.state, eyes.ctx, eyes.action.action);
  const open = names.every((name) => held.has(name)) || asking === null ? [] : blanksGiven(asking, claims);
  return names.map((name): C.OutgoingShown["blanks"][number] => {
    // A quotation stands in the words while it is held, so its blank is there to be named only once it is gone.
    if (isQuoted(name)) return { name, value: null, ...removedFrom(eyes.state, version.act, name) };
    const filled = held.get(name);
    const blank = name as C.BlankName;
    if (filled === undefined) {
      const now = open.find((one) => one.name === name);
      const why = now === undefined || now.value !== null ? "yours_to_fill" : blankWhy(blankTold(now));
      if (why === "withheld") eyes.withheld = true;
      return { name: blank, value: null, why };
    }
    if (filled.value === null) {
      if (passagesIn(filled).length === 0) return { name: blank, value: null, why: "expunged" };
      return { name: blank, value: null, ...removedFrom(eyes.state, version.act, name) };
    }
    const { value, from } = filled;
    const things = thingsOf(filled)
      .filter((one) => sourceSeen(eyes, one, version.at))
      .map((one) => sourceKnown(eyes, one));
    if (typeof from === "string") return { name: blank, value, from };
    return { name: blank, value, from: "changed" in from ? { changed: things } : things };
  });
}
/** That a passage was removed from a blank of a version, and when: `null` until it is, at the next run. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const removedFrom = (state: State, act: string, blank: string) =>
  ({ why: "passage_removed", at: emptiedAt(state, act, fillSlot(blank)) }) as const;
const blankWhy = (one: BlankFilled) =>
  one.value === null && one.why !== "passage_removed" ? one.why : "yours_to_fill";
/** Whether a call sees what a blank was read from: the text's own action, or a thing the record holds; an event, where it
 *  knew it by the id kept as the version was made, before another was joined to it or by then. */
function sourceSeen(eyes: Eyes, thing: Id<string>, at: Instant): boolean {
  const { entities, time } = eyes.state.given;
  if (thing === eyes.action?.action) return true;
  const event = parseId(EVENT_ID, thing).ok;
  if (!event && !parseId(ENTITY_ID, thing).ok) return eyes.sees(thing);
  // An event is seen by the documents that state it, and an entity as the registry shows it.
  const knew = () => knownBy(time, eyes.ctx, thing, at).length > 0;
  const seen = event ? eventOf(time, eyes.ctx, thing).ok && knew() : entityOf(entities, eyes.ctx, thing).ok;
  if (!seen) eyes.withheld = true;
  return seen && !eyes.tells(thing);
}
/** An event by the id that the call knows it by, and any other thing as it is. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const sourceKnown = ({ state, ctx }: Eyes, thing: Id<string>): Id<string> =>
  parseId(EVENT_ID, thing).ok ? eventKnownAs(state.given.time, ctx, thing) : thing;

/** Whether a call may see the day a file asks an answer by, with what sets it: as the date reads to the call, or as it
 *  is, where nothing of that is kept from the call. */
function daySeen({ state, ctx }: Eyes, { clock, due }: Extract<C.FaceLine, { readonly line: "answer_by" }>): boolean {
  const { dates, whole } = state.given;
  const mine = clockOf(dates, ctx, clock);
  const all = clockOf(dates, whole(), clock);
  if (!mine.ok || !all.ok) return !all.ok;
  const told = canonicalJson(asJson(mine.value.due));
  if (told === canonicalJson(asJson(due))) return true;
  return told === canonicalJson(asJson(all.value.due)) && !(mine.value.withheld && mine.value.due === null);
}
/** Whether a call may see all that an approved file holds: its exhibits, whose words its lines print, the day it asks an
 *  answer by, and what those lines and exhibits are told of, which is what the action rested on as it was approved and
 *  what its sentences cite; and that no passage in its words tells of a source. What the action took up since is nothing
 *  to it. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
function fileSeen(eyes: Eyes, of: VersionOf, { basis }: ApprovalHeld, file: FileRest): boolean {
  if (eyes.action === null) return false;
  const { state } = eyes;
  const asking = Eyes.on(state, eyes.ctx, eyes.action.action);
  if (asking === null) return false;
  for (const { piece } of file.exhibits) asking.sees(piece.document);
  asking.tellsPassages(of.version);
  for (const line of file.lines) {
    if (line.line === "stake") asking.tells(line.says.act);
    else if (line.line === "answer_by") asking.withheld ||= !daySeen(asking, line);
  }
  if (file.exhibits.length > 0 || file.lines.some((one) => one.line === "discloses")) {
    const rested = Object.keys(jsonOf<Readonly<Record<string, string>>>(basis))
      .filter((name) => name.startsWith("rests:"))
      .map((name) => name.slice("rests:".length) as Id<string>);
    for (const thing of rested) asking.sees(thing);
    const cites = citesUnder(eyes, of);
    for (const one of cites) citeSeen(asking.sight, one);
    const judged = rested.flatMap((thing) =>
      determinationWhole(state.facts, thing) === null ? [] : [{ determination: thing as DeterminationId }],
    );
    disclosedBy(asking.sight, null, findingsUnder(asking.sight, [...judged, ...cites.map((one) => one.on)]));
  }
  return !asking.withheld;
}
/** What is left to show of an approved file: a place wherever a passage was removed, and no exhibit of which nothing may
 *  be told any more. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function leftOf(eyes: Eyes, { version }: VersionOf, { language, lines, exhibits, statements }: FileRest): C.FileLeft {
  const { state } = eyes;
  const told = (piece: PieceNamed) => eyes.went(piece.document) !== "untold";
  return {
    words: (partsLeft(state, version) ?? []).map((part) =>
      typeof part === "string" ? part : removedFrom(state, version.act, part.blank),
    ),
    language,
    lines: lines.flatMap((line): readonly C.FaceLine[] => {
      if (line.line !== "contestable") return [line];
      const pieces = line.exhibits.filter(told);
      return pieces.length === 0 ? [] : [{ ...line, exhibits: pieces }];
    }),
    exhibits: exhibits.filter(({ piece }) => told(piece)),
    statements: placedIn(state, version).every(({ says }) => says !== null) ? statements : [],
  };
}
/** What a call reads of an approved file. */
function fileShown(
  eyes: Eyes,
  of: VersionOf,
  approval: ApprovalHeld,
): Pick<C.Approval, "file" | "text" | "gone" | "left"> {
  const none = { file: null, text: null, left: null };
  const held = fileHeld(eyes.state, approval, of.version);
  if (held === null) return { ...none, gone: "expunged" };
  const { rest, text } = held;
  if (!fileSeen(eyes, of, approval, rest)) {
    eyes.withheld = true;
    return { ...none, gone: "withheld" };
  }
  const whole = text !== null && rest.exhibits.every(({ piece }) => eyes.went(piece.document) !== "untold");
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  const isSent = sentNow(eyes.state, of.text.text)?.version === of.version.version;
  const fallen = isSent ? null : notCurrent(eyes, of);
  if (text !== null && statementsMoved(eyes, of) && !isSent) return { ...none, gone: "statement_moved" };
  // One that fell by what this call may not see goes to nobody either, and that alone is said: the owners who may see why
  // are told (`owners-told.ts`).
  if (text !== null && fallen !== null) {
    eyes.withheld = true;
    return { ...none, gone: "withheld" };
  }
  if (whole) return { file: jsonOf<C.OutgoingFile>(text), text, gone: null, left: null };
  return { ...none, gone: "expunged", left: leftOf(eyes, of, rest) };
}
/** Whether something that a text rests on moved since an approval of it was given that stands, as far as the call may see,
 *  while the text isn't sent. */
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
export const approvalMoved = (eyes: Eyes, of: VersionOf, held: ApprovalHeld): boolean =>
  held.state === "standing" &&
  sentNow(eyes.state, of.text.text) === null &&
  (basisMoved(eyes, upon(eyes, of), held.basis, held) || statementsMoved(eyes, of) || listsGone(eyes, of, held));
/** Whether the file of an approval that stands lists as an exhibit what is none now, as a passage that was laid by a slip
 *  and laid anew since, told to a call that may see the file, and all that would be listed now. The file stays as it was
 *  approved, and approving once more makes one without it. */
// canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
export function listsGone(eyes: Eyes, of: VersionOf, approval: ApprovalHeld): boolean {
  const { state } = eyes;
  if (approval.state !== "standing" || sentNow(state, of.text.text) !== null) return false;
  const file = fileHeld(state, approval, of.version);
  const whole = Eyes.on(state, state.given.whole(), of.text.action);
  if (file === null || whole === null || !fileSeen(eyes, of, approval, file.rest)) return false;
  if (restsOnWithdrawn(eyes, upon(eyes, of))) return false;
  const listed = piecesListed(whole, of);
  // Of a passage that the call may not see nothing is told, as that it took the place of another.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const asking = Eyes.on(state, eyes.ctx, of.text.action);
  const isSeen = (one: PieceNamed) => asking?.sees(one.document) === true || asking?.went(one.document) === "gone";
  if (!listed.every(isSeen)) return false;
  const now = new Set(listed.map(pieceKey));
  return file.rest.exhibits.some(({ piece }) => !now.has(pieceKey(piece)));
}
/** Who wrote it, as its stamp says it, to a call: an approval names its member by their handle, so their cover is told to
 *  them alone, in their own session, and to anybody else that they went by theirs. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
function authorShown({ ctx }: Eyes, { by, stamp: { author } }: ApprovalHeld): C.Approval["stamp"]["author"] {
  const isOwn = ctx.class === "interface" && ctx.caller === by;
  return author.level === "cover" && !isOwn ? { level: "cover", name: null } : author;
}
/** An approval as a call reads it. */
export function approvalShown(eyes: Eyes, of: VersionOf, held: ApprovalHeld): C.Approval {
  const { state } = eyes;
  const { approval, by, at, stakeSince } = held;
  const told = digestsTold(state, of.version);
  const isSent = versionSent(state, of.text.text) === held.version;
  const file = fileHeld(state, held, of.version);
  const stake = said(state, approval, "stake");
  const matterStake =
    stake === null || stakeSince === null
      ? null
      : stake.words === null
        ? ("expunged" as const)
        : { says: stake.words, since: stakeSince };
  const ended = held.takenBack === null ? null : actHeld(state, held.takenBack);
  const why = ended === null ? null : eyes.written(ended.act, "why");
  const shown = fileShown(eyes, of, held);
  const printed = shown.file ?? shown.left;
  return {
    ...{ approval, version: held.version, by, at, fingerprint: told ? held.fingerprint : null },
    ...shown,
    unnamed:
      printed === null
        ? []
        : unnamedIn(
            eyes,
            held,
            printed.exhibits.map(({ piece }) => piece.document),
          ),
    listsNobody: nobodyShown(eyes, held),
    // The stamp's digest is of the whole file, what its lines print too.
    stamp: {
      ...held.stamp,
      author: authorShown(eyes, held),
      sha256: isSent || file?.text != null ? held.stamp.sha256 : null,
      matterStake,
    },
    replaced: held.state === "replaced",
    moved: approvalMoved(eyes, of, held),
    stays: staysShown(eyes, of.version, approval),
    takenBack: ended === null || why === null ? null : { at: ended.at, why },
  };
}
export function signatoryShown(eyes: Eyes, one: SignatureHeld): C.Signatory {
  const { act, of, document, by, at } = one;
  const { state } = eyes;
  const fingerprint =
    [...fingerprintsTold(state, one.text)].find((told) => isFingerprint(state, one.kept, told)) ?? null;
  const account = document === null ? eyes.written(act, "account") : null;
  const held =
    account === null ? { document: document !== null && eyes.sees(document) ? document : null } : { account };
  return { of, fingerprint, held, by, at };
}

/** Whether a copy holds the words of a version that was approved, one with a passage removed since too, where that can
 *  be told; `null` where no approval was given of it. Of one that wasn't sent nothing is told once words of it went, or a
 *  call could try by the answer what they were. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function holdsApproved(state: State, version: VersionHeld, copy: string): boolean | "undetermined" | null {
  const approved = approvalsHeld(state, version.text).find((one) => one.version === version.version);
  if (approved === undefined) return null;
  if (!digestsTold(state, version)) return "undetermined";
  const { print } = approved;
  return holdsPrinted(copy, print, partsLeft(state, version) ?? [], secretOf(state, print)) ?? "undetermined";
}
/** Whether the document sent holds the words approved, by its own text: what a machine read in a picture tells
 *  nothing, and nothing is ever told as "no". */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
function asApproved(eyes: Eyes, { text }: VersionOf): C.OutgoingShown["asApproved"] {
  const { state, ctx } = eyes;
  const sent = sentNow(state, text.text);
  if (sent === null) return null;
  const version = versionsHeld(state, text.text).find((one) => one.version === sent.version);
  const entry = entryOf(state.given.actions, state.given.whole(), sent.entry);
  const held = entry.ok ? entry.value.held : null;
  if (version === undefined || said(state, version.act, "words")?.words == null) return "undetermined";
  if (held === null || !("document" in held) || held.document === null) return "undetermined";
  if (!eyes.sees(held.document)) return "undetermined";
  const read = passageText(state.given.texts, ctx, held.document, { kind: "document", ref: "document" });
  if (!read.ok) return "undetermined";
  const own = read.value.parts.filter((one) => one.says === "document" && !one.machineRead);
  return holdsApproved(state, version, own.map((one) => one.text).join("")) === true ? true : "undetermined";
}
/** The longest copy that is compared, whose pages hold what was printed with the words too. */
const COPY = { most: 4 * FILINGS_MAX.words, in: "bytes" } as const;
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export async function compareCopyRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.compareCopy>) {
  const seen = textSeen(state, ctx, args.text);
  const version =
    seen === null ? undefined : versionsHeld(state, seen.text.text).find((one) => one.version === args.version);
  if (seen === null || version === undefined) return refuse("text_unknown");
  const copy = wordsOf(args.words, "words", COPY);
  if (!copy.ok) return copy;
  const same = holdsApproved(state, version, copy.value);
  if (same === null) return refuse("not_approved");
  // By the answer a call could try words that are withheld from it.
  return accept({ same: seen.eyes.writtenIn(version).gone === "source" ? ("withheld" as const) : same });
}

/** The version of a template that a text's words were last taken from, in this version or an earlier one. */
function templateOf(state: State, { text, version }: VersionOf) {
  const held = versionsHeld(state, text.text)
    .filter((one) => one.version <= version.version)
    .findLast((one) => one.template !== null)?.template;
  if (held === undefined || held === null) return { template: null, profiles: null };
  const { since, needsReview, profiles } = versionSince(state.given.templates, held);
  return { template: { template: held.template, version: held.version, since, needsReview }, profiles };
}

/** A version of a text whole, as a call may see it. What is waited for is waited for around the rest, so that all but
 *  how each sentence stands to the record is of one moment, and `seen` of that one too. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
export async function outgoingShown(
  eyes: Eyes,
  of: VersionOf,
  before: Checked | null = null,
): Promise<{ readonly text: C.OutgoingShown; readonly checked: Checked }> {
  const { state } = eyes;
  const { text, version } = of;
  // Asked first, since it may write; and a page is read by one that an act can give back.
  state.secret();
  const claims = await claimsRead(eyes.sight);
  const checking = checkedNow(eyes, of, before);
  const words = eyes.writtenIn(version);
  const printed = printedWith(eyes, of);
  const { template, profiles } = templateOf(state, of);
  const gone = words.words === null;
  const shown = {
    ...listedAt(eyes, of),
    words,
    statements: gone ? [] : placedShown(eyes, of),
    blanks: gone ? [] : blanksShown(eyes, of, blanksIn(words.words ?? ""), claims),
    template,
    ...{ language: version.language, phrasingsHeld: phrasingsHeld(version.language) },
    ...{ lines: gone ? [] : printed.lines, exhibits: gone ? [] : printed.exhibits, standard: printed.standard },
    notices: noticesFor(eyes.sight, {
      namesBallot: version.namesBallot,
      profiles,
      documents: placedFrom(state, version),
    }),
    approvals: approvalsHeld(state, text.text)
      .filter((one) => one.version === version.version)
      .map((one) => approvalShown(eyes, of, one)),
    signatories: signaturesHeld(state, text.text).map((one) => signatoryShown(eyes, one)),
    latest: latestOf(state, text).version.version,
    asApproved: asApproved(eyes, of),
    passageElsewhere: passageElsewhere(eyes, text.text),
    basisMoved: [
      basisMoved(eyes, upon(eyes, of), version.basis),
      statementsMoved(eyes, of),
      approvalsHeld(state, text.text).some((one) => one.version === version.version && listsGone(eyes, of, one)),
    ].includes(true),
    movedBy:
      restsOnWithdrawn(eyes, upon(eyes, of)) ||
      placedIn(state, version).some((one) => isActWithdrawn(eyes.sight, one.determination))
        ? ("event_withdrawn" as const)
        : null,
    seen: seenNow(eyes, of),
  };
  const checked = await checking;
  const sentences = checked.sentences.map((one) => one.shown);
  return { text: { ...shown, sentences, withheld: eyes.withheld }, checked };
}
/** A version of a text by its number, `null` for the latest, as a call reaches it; `null` where it sees none of that. */
export function versionReached(state: State, ctx: CallContext, id: unknown, number: number | null) {
  const seen: TextSeen | null = textSeen(state, ctx, id);
  if (seen === null) return null;
  const version =
    number === null
      ? latestOf(state, seen.text).version
      : versionsHeld(state, seen.text.text).find((one) => one.version === number);
  return version === undefined ? null : { eyes: seen.eyes, of: { text: seen.text, version } satisfies VersionOf };
}
/** The answer of an act that has just written to a text, with how its sentences were found `before` it wrote. */
export async function nowShown(
  state: State,
  ctx: CallContext,
  id: C.TextId,
  number: number,
  before: Checked | null = null,
): Promise<C.OutgoingShown> {
  const reached = versionReached(state, ctx, id, number);
  if (reached === null) throw new TypeError("filings: a text just written is not seen");
  return (await outgoingShown(reached.eyes, reached.of, before)).text;
}

/** The letters that hold words of a document, as far as a call sees them: whether each was sent, and whether an approval of
 *  its latest version counts. Of any other nothing is said, and whoever shows this says that there may be one. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function lettersQuotingRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.lettersQuoting>) {
  const document = parseId(INFORMATION_ID, args.document);
  if (!document.ok || !heldAndVisible(state.given.record, ctx, document.value).ok)
    return refuse("document_unknown", { items: [args.document as Id<string>] });
  const texts = new Set(slotsDrawn(state, "passage", [document.value]).map(({ text }) => text));
  return accept({
    letters: [...texts].flatMap((id) => {
      const seen = textSeen(state, ctx, id);
      if (seen === null || seen.eyes.tells(document.value)) return [];
      const { text } = seen;
      const { version } = latestOf(state, text);
      const approved = approvalsHeld(state, text.text).some((one) => isApprovalGood(state, one, version));
      return [{ text: text.text, action: text.action, sent: sentNow(state, text.text) !== null, approved }];
    }),
  });
}

// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
export const textsOfAction: typeof C.textsOfAction = (handle, ctx, action) => {
  const state = State.of(handle);
  if (Eyes.on(state, ctx, action) === null) return [];
  return textsHeld(state, action).map(({ text, purpose }) => {
    const sent = sentNow(state, text);
    const versions = versionsHeld(state, text);
    const isGood = (one: ApprovalHeld) => versions.some((version) => isApprovalGood(state, one, version));
    return {
      ...{ text, purpose },
      approvedAt: approvalsHeld(state, text).find((one) => isGood(one))?.at ?? null,
      sent: sent === null ? null : { entry: sent.entry, at: sent.at },
    };
  });
};
