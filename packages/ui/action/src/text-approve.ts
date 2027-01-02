// A text as it stands: what is said of the version read, what would keep it from being approved with each way on, the
// approval of whoever will send it, the stamp, the file they take away, and a partner's signature.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  expunged,
  field,
  fold,
  form,
  identifier,
  layout,
  link,
  list,
  type Missing,
  moment,
  type Phrase,
  paragraph,
  type RefusalShown,
  refusal,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  toKeep,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { asksForRecords } from "./action-recording.ts";
import { labelsHere } from "./action-says.ts";
import type { Action } from "./action-seen.ts";
import { creditField, creditGiven } from "./credit.ts";
import { heldGiven, heldSaid, holdingFields } from "./holding.ts";
import { OPS } from "./ops.ts";
import {
  creditSaid,
  documentsNamed,
  fileText,
  isCoverUntold,
  lineShown,
  namedIn,
  printed,
  stamped,
} from "./outgoing.ts";
import {
  AT,
  asked,
  asNow,
  courtBefore,
  line,
  maybe,
  note,
  small,
  space,
  subjectNamed,
  valueOf,
  worded,
  wordsOf,
} from "./parts.ts";
import { statingTier } from "./started.ts";
import {
  detailsAsked,
  detailsGiven,
  listsAsked,
  listsGiven,
  listsNamed,
  nobodyListed,
  unnamedSaid,
} from "./text-asked.ts";
import {
  blankSaid,
  documentHere,
  documentWords,
  nameToCome,
  prose,
  rulesOtherwise,
  sentenceRead,
} from "./text-parts.ts";
import {
  type Approval,
  type Asking,
  fieldKey,
  isDocument,
  shownText,
  type Text,
  type TextView,
  TURNED,
} from "./text-seen.ts";
import { apartOffered } from "./told-apart.ts";

const missing = (key: Phrase): Missing => ({ missing: key });
type Judged = Asking["refusedFor"][number];
const askingOf = (view: TextView): Asking | null => valueOf(shownText(view))?.given.approving ?? null;

const APPROVE = { name: OPS.approveText.name, owner: "@civicsmith/slice-filings" } as unknown as NonNullable<
  RefusalShown["op"]
>;
/** Why one can't be approved, with the sentences, blanks and documents it is about, and the way on where that is on another
 *  page. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
function refused(view: TextView, action: Action, text: Text, lists: Asking["lists"], judged: Judged): View {
  const { code, sentences, blanks, documents = [] } = judged;
  const isOfAction = code === "statement_not_current" || code === "action_over";
  return layout(
    "stack",
    refusal({ refusal: { code }, op: APPROVE }),
    sentences.length === 0 ? null : list(sentences.map((one) => sentenceRead(one, text.blanks))),
    blanks.length === 0 ? null : list(blanks.map((one) => said(blankSaid(one)))),
    listsNamed(view, documents, lists),
    code === "risk_unstated" ? statingTier(action, view.readings.court) : null,
    !isOfAction
      ? null
      : layout(
          "links",
          link(
            screenAddress(AT.action, { subject: String(action.action) }),
            said(code === "action_over" ? "screen.start-action.go-action" : "screen.send.go-states"),
          ),
        ),
  );
}

/** That something the reader may see, and not everyone in the project where the act was looked into, tells otherwise of a
 *  rule that the letter speaks of, with each such rule: before they approve, and for as long as what they approved isn't
 *  recorded as sent. Where nothing they may see does so nothing is drawn, so nobody learns here that something is kept
 *  from them. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function otherwiseTold(view: TextView): View | null {
  const rules = askingOf(view)?.otherwise ?? [];
  return rulesOtherwise(rules, "screen.send");
}

/** What the member said a records request asks for, to be read against the letter: a template describes no records, and
 *  whether the letter says it in words of its own nothing here can tell. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
const askedHere = (view: TextView, action: Action, { purpose }: Text): View | null =>
  purpose.for !== "action" ||
  action.asks === null ||
  action.asks.words === null ||
  asksForRecords(view, action) !== true
    ? null
    : layout(
        "stack",
        small(said("screen.send.asked-here")),
        layout("passage", wordsOf(action.asks)),
        small(said("screen.send.asked-here-read")),
      );

// ---- what stays though nothing that it cites has it ----

type Stay = Asking["stays"][number];
/** The field in which its approver says why a sentence stays, named by the sentence and by what is missing of it, so that
 *  no reason stands under another once the list changes. */
const stayField = (text: Text, { sentence, missing: lacks }: Stay): string =>
  `stays-${fieldKey(text)}-${encodeURIComponent(`${sentence} ${lacks}`)}`;
/** Each sentence of fact with something that is in nothing it cites, one by one: the sentence, what is missing, and why it
 *  stays, in the words of whoever approves, or as they said it before of the very same. */
// canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
const staying = (text: Text, stays: readonly Stay[]): View | null =>
  stays.length === 0
    ? null
    : layout(
        "stack",
        strong(said("screen.send.stays")),
        small(said("screen.send.stays-say")),
        layout(
          "sheet",
          ...stays.map((one, nth) =>
            row({
              key: `stay-${nth}`,
              words: sentenceRead(one.sentence, text.blanks),
              beneath: small(said("screen.send.stays-lacks"), space, quotedHere(one.missing)),
              says:
                one.said === null
                  ? field({
                      name: stayField(text, one),
                      label: "screen.send.stays-why",
                      takes: "lines",
                      most: 2_000,
                      ownWords: true,
                    })
                  : small(said("screen.send.stays-said"), space, wordsOf(one.said)),
            }),
          ),
        ),
      );
const quotedHere = (words: string): View => together(called("“"), written(words), called("”"));
/** That some sentences of fact cite nothing, of which the member isn't asked. */
const uncitedSaid = (text: Text, stays: readonly Stay[]): View | null =>
  text.sentences.some(
    ({ words, as, cites }) => as === "fact" && cites.length === 0 && stays.every(({ sentence }) => sentence !== words),
  )
    ? small(said("screen.send.uncited"))
    : null;
/** What was said so with an approval, for whoever reads this page; nothing of it is in the file. */
const stayed = ({ stays }: Approval, text: Text): View | null =>
  stays.length === 0
    ? null
    : layout(
        "stack",
        strong(said("screen.send.stayed")),
        layout(
          "sheet",
          ...stays.map(({ sentence, missing: lacks, why, at }, nth) =>
            row({
              key: `stayed-${nth}`,
              words: sentence === null ? expunged : sentenceRead(sentence, text.blanks),
              beneath: lacks === null ? null : small(said("screen.send.stays-lacks"), space, quotedHere(lacks)),
              says: small(said("screen.send.stayed-why"), space, wordsOf(why), called(" · "), moment(at)),
            }),
          ),
        ),
      );

/** Approving the latest version, by the member who will send it; and once more, where something that it rests on changed
 *  since they did, or words of the file that they approved are gone. */
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function approving(view: TextView, action: Action, text: Text): View | null {
  const { me, readings, memory, remember } = view;
  if (text.sent !== null) return null;
  if (text.version !== text.latest) return null;
  const mine = standingOf(text).find(({ by }) => String(by) === me?.member);
  const counts = text.approvedBy.some((by) => String(by) === me?.member);
  const otherwise = otherwiseTold(view);
  if (mine !== undefined && counts && !mine.moved)
    return otherwise === null ? null : section("screen.send.approvals-otherwise", otherwise);
  const before = courtBefore(readings.court, OPS.approveText.name);
  const isChanged = memory.changing || Object.keys(memory.marks).length > 0;
  const asks = (asking: Asking): View => {
    const { refusedFor, stays, details, lists } = asking;
    if (refusedFor.length > 0)
      return together(
        strong(said("screen.send.cannot-approve")),
        ...refusedFor.map((one) => refused(view, action, text, lists, one)),
      );
    const isClear = stays.length + details.length + lists.length === 0;
    return form(
      isClear ? small(said(asNow(shownText(view), "screen.send.nothing-stops"))) : null,
      staying(text, stays),
      uncitedSaid(text, stays),
      listsAsked(view, text, lists),
      detailsAsked(view, text, details),
      askedHere(view, action, text),
      creditField(view, action.project !== null, "screen.send.credit", "screen.send.credit-help"),
      before.note,
      act(OPS.approveText, {
        tone: "primary",
        args: (given) => {
          const why = (one: Stay): string => given.typed(stayField(text, one)).trim();
          const owed = stays.filter((one) => one.said === null);
          if (owed.some((one) => why(one) === "")) return missing("screen.send.stays-needed");
          const nobody = listsGiven(text, lists, given);
          if ("missing" in nobody) return nobody;
          const left = detailsGiven(text, details, given);
          if ("missing" in left) return left;
          const credit = creditGiven(view, given);
          return credit === null
            ? missing("screen.send.credit-needed")
            : {
                ...{ text: String(text.text), seen: text.seen, credit, ...left, ...nobody },
                stays: owed.map((one) => ({ sentence: one.sentence, why: worded(why(one)) })),
              };
        },
        names: (item) => (isDocument(item) ? documentHere(view, item) : null),
        ...before.after,
        then: () => remember({ ...TURNED, text: String(text.text) }),
      }),
    );
  };
  return section(
    "screen.send.approve",
    layout(
      "stack",
      note(said("screen.send.approve-says")),
      text.approvedBy.length === 0 || mine !== undefined ? null : small(said("screen.send.approve-too")),
      mine?.moved === true
        ? layout("box", said("screen.send.look-again"))
        : text.basisMoved
          ? layout("box", said("screen.send.moved"))
          : null,
      otherwise,
      isChanged
        ? small(said("screen.send.approve-keep-first"))
        : state(asked(shownText(view)), ({ given }) => (given.approving === null ? null : asks(given.approving))),
    ),
  );
}

// ---- what was approved ----

export const standingOf = ({ approvals }: Text): readonly Approval[] =>
  approvals.filter(({ replaced, takenBack }) => !replaced && takenBack === null);

/** What is left of a file some of whose words went. */
const leftOf = (view: TextView, one: Approval): View | null => {
  const { gone, left } = one;
  const named = namedIn(one, documentWords(view));
  return gone === null
    ? null
    : together(
        small(
          said(
            gone === "statement_moved"
              ? codeWord("filings", gone)
              : gone === "withheld"
                ? "screen.send.file-withheld"
                : "screen.send.file-gone",
          ),
        ),
        left === null
          ? null
          : layout(
              "passage",
              ...left.words.map((words) =>
                typeof words === "string"
                  ? together(...prose(words))
                  : together(
                      strong(said(codeWord("filings", words.why))),
                      words.at === null ? null : together(space, moment(words.at)),
                    ),
              ),
              ...left.lines.map((one) => paragraph(lineShown(printed(one, named)))),
            ),
      );
};

/** Whether it is a records request, whose first line stands above everything in the file; and whether counsel files, when
 *  none is given to take away. */
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
type Leaving = { readonly isRequest: boolean; readonly isCounsels: boolean };
/** One approval: whose, when, the stamp as it is written, why sentences stayed, which exhibits they said list nobody, what
 *  the file calls "a document", and the file to send while the text wasn't
 *  sent; but none where something the text rests on changed since, which is said in the same words whatever that was. */
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
function approvalShown(view: TextView, text: Text, one: Approval, { isRequest, isCounsels }: Leaving): View {
  const { me, readings } = view;
  const isMine = String(one.by) === me?.member;
  const stands = !one.replaced && one.takenBack === null;
  const file = fileText(one, documentWords(view), isRequest);
  const toCome = nameToCome(view, documentsNamed(one));
  const before = courtBefore(readings.court, OPS.takeBackApproval.name);
  return row({
    key: String(one.approval),
    words: line(
      strong(said({ key: "screen.send.approved-by-member", values: { member: String(one.by) } })),
      moment(one.at),
      one.replaced ? tag("screen.send.approval-replaced") : null,
      one.takenBack === null ? null : tag("screen.send.approval-back"),
    ),
    beneath: together(small(said("screen.send.credited"), space, lineShown([creditSaid(one.stamp.author)]))),
    says: layout(
      "stack",
      one.takenBack === null
        ? null
        : small(
            said("screen.send.back-why"),
            space,
            wordsOf(one.takenBack.why),
            called(" · "),
            moment(one.takenBack.at),
          ),
      layout("box", strong(said("screen.send.stamp")), ...stamped(one).map((bits) => small(lineShown(bits)))),
      one.fingerprint === null
        ? null
        : fold(
            `fingerprint-${one.approval}`,
            "screen.send.fingerprint",
            layout("stack", small(said("screen.send.fingerprint-says")), identifier(String(one.fingerprint))),
          ),
      stayed(one, text),
      nobodyListed(view, one),
      leftOf(view, one),
      one.text !== null && stands && !isCounsels && isCoverUntold(one) ? note(said("screen.letter.cover-file")) : null,
      unnamedSaid(view, one),
      // canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
      !stands || isCounsels
        ? null
        : one.moved
          ? note(said("screen.send.file-again"))
          : file === null
            ? null
            : fold(
                `file-${one.approval}`,
                "screen.send.file",
                layout(
                  "stack",
                  note(said("screen.send.file-says")),
                  toCome !== undefined
                    ? state(toCome, () => null)
                    : toKeep({ text: file, file: `letter-${one.version}.txt` }),
                ),
              ),
      !isMine || !stands || text.sent !== null
        ? null
        : together(
            before.note,
            act(OPS.takeBackApproval, {
              key: String(one.approval),
              args: ({ reason }) => ({ text: String(text.text), version: one.version, reason: worded(reason) }),
              ...before.after,
            }),
          ),
    ),
  });
}
/** Everybody's approval of the version read. */
export const approvals = (view: TextView, text: Text, leaving: Leaving): View | null =>
  text.approvals.length === 0
    ? null
    : subsection(
        "screen.send.approvals",
        layout("sheet", ...text.approvals.map((one) => approvalShown(view, text, one, leaving))),
      );

// ---- those who sign with the team ----

/** The organizations that sign the same words, each by its own act there, which is recorded here. */
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export function signing(view: TextView, action: Action, text: Text, may: boolean): View | null {
  const { partners } = action;
  const labels = labelsHere(view);
  if (partners.length === 0 && text.signatories.length === 0) return null;
  const before = courtBefore(view.readings.court, OPS.recordSignatory.name);
  const left = partners.filter(({ of }) => text.signatories.every((one) => one.of !== of));
  return section(
    "screen.send.signatories",
    layout(
      "stack",
      note(said("screen.send.signatories-say")),
      text.signatories.length === 0
        ? null
        : layout(
            "sheet",
            ...text.signatories.map((one) =>
              row({
                key: String(one.of),
                words: subjectNamed(maybe(valueOf(shownText(view))?.more.labels), String(one.of)),
                beneath: line(
                  said({ key: "screen.send.recorded-by", values: { member: String(one.by) } }),
                  moment(one.at),
                ),
                says: heldSaid(one.held, (id) => maybe(valueOf(shownText(view))?.more[`document:${id}`])),
              }),
            ),
          ),
      !may || left.length === 0 || text.approvals.length === 0
        ? null
        : fold(
            "signature",
            "screen.send.signature-record",
            form(
              field({
                name: "signer",
                label: "screen.send.signature-whose",
                takes: {
                  one: left.map(({ of }) => ({
                    value: String(of),
                    words: line(
                      subjectNamed(labels, String(of)),
                      apartOffered(valueOf(view.readings.whole)?.more[`apart:${of}`]),
                    ),
                  })),
                },
                choices: "plain",
              }),
              field({
                name: "signer-fingerprint",
                label: "screen.send.fingerprint",
                help: "screen.send.signature-fingerprint-help",
                takes: "line",
                most: 100,
              }),
              holdingFields(view, "signature"),
              before.note,
              act(OPS.recordSignatory, {
                args: (given) => {
                  const of = given.chosen("signer");
                  const fingerprint = given.typed("signer-fingerprint").trim();
                  if (of === null) return missing("screen.send.signature-whose-needed");
                  if (fingerprint === "") return missing("screen.send.signature-fingerprint-needed");
                  const held = heldGiven(view, "signature", given);
                  return "missing" in held ? held : { text: String(text.text), of, fingerprint, ...held };
                },
                ...before.after,
                then: () => view.remember({ holding: { of: "", by: "", document: null } }),
              }),
            ),
          ),
    ),
  );
}
