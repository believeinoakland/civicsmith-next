// Recording that a text was sent: which version, on what day, by what means, and the document that holds what went; whether
// that holds the words approved; and what the action is due with next.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  checked,
  field,
  form,
  gap,
  layout,
  link,
  type Missing,
  type Phrase,
  paragraph,
  press,
  said,
  screenAddress,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { entriesOf, entryInLine, lettersCut, lettersToChoose } from "./action-letters.ts";
import { asksForRecords, oneOf, SENT } from "./action-recording.ts";
import type { Action } from "./action-seen.ts";
import { proposals, statingDate } from "./dating.ts";
import { heldGiven, holdingFields } from "./holding.ts";
import { OPS } from "./ops.ts";
import { AT, asked, courtBefore, joined, maybe, note, small, space, valueOf, whenDay } from "./parts.ts";
import { standingOf } from "./text-approve.ts";
import { documentHere } from "./text-parts.ts";
import { shownText, type Text, type TextView, TURNED } from "./text-seen.ts";

const missing = (key: Phrase): Missing => ({ missing: key });

/** The versions of the text that the reader approved, as far as the one read tells: the only ones they may say they sent. */
const approvedHere = ({ me }: TextView, text: Text): boolean =>
  standingOf(text).some(({ by }) => String(by) === me?.member);

/** The words of what was sent, or of a partner's copy, set beside those approved. */
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export function comparing(view: TextView, text: Text): View | null {
  const { memory, remember } = view;
  if (text.approvals.length === 0) return null;
  const compared = maybe(valueOf(shownText(view))?.more.compared);
  return section(
    "screen.send.compare",
    layout(
      "stack",
      note(said("screen.send.compare-says")),
      form(
        field({ name: `compare-${text.text}-${text.version}`, label: "screen.send.compare-words", takes: "lines" }),
        layout(
          "acts",
          press({
            key: "compare",
            label: "screen.send.compare-go",
            means: "screen.send.compare-means",
            does: ({ typed }) => {
              const words = typed(`compare-${text.text}-${text.version}`);
              remember({ comparing: words.trim() === "" ? null : { version: text.version, words } });
            },
          }),
        ),
      ),
      memory.comparing?.version !== text.version
        ? null
        : state(asked(compared), ({ same }) =>
            same === true
              ? checked(true, said("screen.send.compare-same"))
              : same === false
                ? checked(false, said("screen.send.compare-other"))
                : same === "withheld"
                  ? gap("withheld")
                  : undetermined(said("screen.send.compare-untold")),
          ),
    ),
  );
}

/** Recording that the member sent it, by the venue's own means, with the document that holds what went. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:ym3ysx — Nothing leaves by a system path, and the instance transmits nothing
export function recordingSent(view: TextView, action: Action, text: Text): View | null {
  const { readings, remember } = view;
  if (text.sent !== null) return null;
  if (!approvedHere(view, text))
    return standingOf(text).length === 0
      ? null
      : section("screen.send.sent", note(said("screen.send.sent-by-approver")));
  const before = courtBefore(readings.court, OPS.recordTextSent.name);
  const isRequest = asksForRecords(view, action);
  const replies = lettersToChoose(view, ({ is }) => is === "received");
  return section(
    "screen.send.sent",
    form(
      note(said("screen.send.sent-says")),
      field({ name: "sent-day", label: "screen.action.sent-day", takes: "day" }),
      field({
        name: "sent-by",
        label: codeWord("action", "by"),
        help: "screen.action.sent-by-help",
        takes: "line",
        most: 200,
      }),
      holdingFields(view, "sent", "screen.send.sent-document", action.project),
      isRequest === null ? small(said("screen.project.choices-unread")) : null,
      isRequest !== true
        ? null
        : field({
            name: "sent-stage",
            label: "screen.action.sent-stage",
            takes: {
              one: [
                ...SENT.map((value) => ({ value, words: said(codeWord("action", value)) })),
                { value: "", words: said("screen.action.sent-other") },
              ],
            },
            choices: "plain",
          }),
      field({
        name: "spoken-by",
        label: codeWord("action", "spoken_by"),
        help: "screen.action.spoken-by-help",
        takes: "line",
        most: 100,
      }),
      replies.length === 0
        ? null
        : field({
            name: "sent-answers",
            label: "screen.action.sent-answers",
            takes: { one: [{ value: "", words: said("screen.action.sent-answers-none") }, ...replies] },
            choices: "menu",
          }),
      lettersCut(view),
      before.note,
      act(OPS.recordTextSent, {
        tone: "primary",
        args: (given) => {
          const typed = (name: string): string => given.typed(name).trim();
          if (typed("sent-day") === "") return missing("screen.due-date.day-needed");
          if (typed("sent-by") === "") return missing("screen.action.sent-by-needed");
          const when = whenDay(readings.zone, typed("sent-day"));
          if ("missing" in when) return when;
          const held = heldGiven(view, "sent", given, true);
          if ("missing" in held) return held;
          if (!("document" in held.held)) return missing("screen.action.document-needed");
          return {
            ...{ text: String(text.text), version: text.version, document: held.held.document },
            sent: {
              ...{ ...when, by: typed("sent-by"), stage: oneOf(SENT, given.chosen("sent-stage")) },
              spokenBy: typed("spoken-by") || null,
              answers: given.chosen("sent-answers") || null,
              receipt: null,
              next: null,
            },
          };
        },
        ...before.after,
        then: () =>
          remember({ ...TURNED, text: String(text.text), holding: { of: "", by: "", document: null }, looking: null }),
      }),
    ),
  );
}

/** That it was sent, and what the document sent shows; then putting the date of the next stage on the action, which the
 *  sending may start. The dates that stand are shown with what the action says. */
export function wasSent(view: TextView, action: Action, text: Text, may: boolean): View | null {
  const { readings, memory, remember } = view;
  if (text.sent === null) return null;
  const { version, entry } = text.sent;
  const letter = entriesOf(view).find((one) => one.entry === entry);
  const of = String(action.action);
  return section(
    "screen.send.was-sent",
    layout(
      "stack",
      layout(
        "box",
        strong(said({ key: "screen.send.was-sent-version", values: { version } })),
        letter === undefined ? null : paragraph(entryInLine(letter)),
        text.asApproved === true
          ? checked(true, said("screen.send.as-approved"))
          : paragraph(undetermined(said("screen.send.as-approved-untold"))),
        small(said("screen.send.sent-stays")),
        text.passageElsewhere.length === 0
          ? null
          : paragraph(
              said("screen.send.passage-elsewhere"),
              space,
              joined(text.passageElsewhere.map((id) => documentHere(view, String(id)))),
            ),
      ),
      layout("links", link(screenAddress(AT.action, { subject: of }), said("screen.start-action.go-action"))),
      !may
        ? null
        : together(
            strong(said("screen.send.next-date")),
            state(asked(readings.proposed), ({ dates }) =>
              proposals({
                ...{ action: of, dates, laws: action.laws, needsLaw: asksForRecords(view, action) === true },
                ...{ court: readings.court, zone: readings.zone, liking: view.liking },
                letter: (id) => {
                  const one = entriesOf(view).find((some) => String(some.entry) === id);
                  return one === undefined ? null : small(said("screen.action.counted-from"), space, entryInLine(one));
                },
              }),
            ),
            statingDate({
              ...{ action: of, laws: action.laws, court: readings.court, zone: readings.zone, remember },
              liking: view.liking,
              ...{ basis: memory.basis, cites: memory.cites, looking: memory.looking, found: maybe(readings.held) },
            }),
          ),
    ),
  );
}
