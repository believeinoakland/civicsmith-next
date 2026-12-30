// Action: its correspondence, in the order things happened, each letter with all the record says of it and what is missing;
// and what can be done with one: when it was received, that it was recorded by mistake, how a reply bears on each claim,
// whether it may be quoted, and a question asked about it.

import { codeWord } from "@civicsmith/edge-words";
import type { Bearing } from "@civicsmith/slice-action";
import {
  act,
  called,
  field,
  fold,
  form,
  gap,
  identifier,
  layout,
  list,
  type Phrase,
  paragraph,
  press,
  type Reading,
  row,
  said,
  section,
  state,
  strong,
  tag,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { asking } from "./action-asking.ts";
import { pressing } from "./action-pressure.ts";
import { recording } from "./action-recording.ts";
import { type Action, type ActionView, type Entry, type Lettered, mayHere, type Seen } from "./action-seen.ts";
import { dayTold } from "./due.ts";
import { heldGiven, heldSaid, holdingFields } from "./holding.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  byAndWhen,
  courtBefore,
  courtBeforeAny,
  line,
  maybe,
  note,
  small,
  space,
  subjectNamed,
  turning,
  untold,
  valueOf,
  wentFrom,
  whenDay,
  worded,
  wordedOrNone,
  wordsOf,
} from "./parts.ts";
import { removingOne } from "./removing.ts";

/** What a letter is: the stage of a request it is, or whether it was sent, came, or never came. */
export const entryKind = ({ is, stage }: Pick<Entry, "is" | "stage">): View =>
  stage === null
    ? said(codeWord("action-keeping", is))
    : is === "sent"
      ? said(codeWord("action", stage as "request"))
      : said(codeWord("action-keeping", stage as "denial"));
/** A letter in a line, by its day and what it is, wherever one is named or chosen. */
export const entryInLine = (entry: Entry): View => line(dayTold(entry.at as never), entryKind(entry));
export const entriesOf = ({ readings }: Pick<Lettered, "readings">): readonly Entry[] =>
  valueOf(readings.letters)?.given.items ?? [];
/** The letters that stand and are of one kind, as choices. */
export const lettersToChoose = (view: Pick<Lettered, "readings">, keeps: (entry: Entry) => boolean) =>
  entriesOf(view)
    .filter((entry) => entry.stands && keeps(entry))
    .map((entry) => ({ value: String(entry.entry), words: entryInLine(entry) }));
/** That some letters may be missing among those to choose from, since not all of them are on this page. */
export const lettersCut = ({ memory, readings }: Lettered): View | null =>
  memory.lettersOn.length > 0 || valueOf(readings.letters)?.given.next != null
    ? small(said("screen.project.choices-part"))
    : null;

export const documentIn =
  ({ readings }: Pick<Lettered, "readings">) =>
  (id: string): Reading<Answer<"heldDocument">> | undefined =>
    valueOf(readings.letters)?.more[`document:${id}`];

/** A question that an action carries, by its words where they are known here. */
export const questionNamed = ({ readings }: Seen, id: string): View => {
  const words = valueOf(valueOf(readings.whole)?.more[`question:${id}`])?.words;
  const shown = words === undefined ? said("screen.find.kind-question") : written(words);
  return thing({ kind: "question", id, name: shown, card: [shown, said("screen.find.kind-question")] });
};

// ---- what is said of one ----

/** Whose words a reply is. */
// canon:jz96b0 — Response
function whose(view: ActionView, { saidBy }: Entry): View | null {
  if (saidBy === null) return null;
  if (saidBy === "addressee") return said(codeWord("action-keeping", "addressee"));
  if ("undetermined" in saidBy)
    return paragraph(said("screen.action.words-of"), space, undetermined(wordsOf(saidBy.undetermined)));
  return paragraph(
    said("screen.action.words-of"),
    space,
    saidBy.other === null
      ? gap("withheld")
      : subjectNamed(maybe(valueOf(view.readings.letters)?.more.labels), String(saidBy.other)),
  );
}

/** What an office decided in it, by the fixed words, with its own words beside. */
// canon:8sn115 — A response's outcome is recorded in the fixed vocabulary, with the office's own wording quoted beside it
function decided({ decided: told }: Entry): View | null {
  if (told === null) return null;
  return layout(
    "stack",
    strong(said(codeWord("action-keeping", told.outcome))),
    told.noneExists ? said("screen.action.none-exists") : null,
    told.officeSays === null
      ? null
      : paragraph(said(codeWord("action", "office_says")), called(": "), written(told.officeSays)),
    told.status === null ? null : paragraph(said(codeWord("action", "status")), called(": "), called(told.status)),
    told.exemptions === null
      ? null
      : paragraph(said(codeWord("action", "exemptions")), called(": "), written(told.exemptions)),
  );
}

// canon:5we7sp — A fee quote is held as evidence and stays the team's correspondence
function fee(view: ActionView, { fee: quoted }: Entry): View | null {
  if (quoted === null) return null;
  const revised = entriesOf(view).find(({ entry }) => entry === quoted.revises);
  return layout(
    "stack",
    paragraph(said("screen.action.fee-quoted"), space, called(`${quoted.amount} ${quoted.currency}`)),
    quoted.basis === null
      ? null
      : paragraph(said(codeWord("action", "fee_basis")), called(": "), written(quoted.basis)),
    quoted.revises === null
      ? null
      : small(
          said(codeWord("action", "revises")),
          called(": "),
          revised === undefined ? said("screen.action.earlier-letter") : entryInLine(revised),
        ),
    small(said("screen.action.fee-says")),
  );
}

/** When what was sent was received or served, with what shows it; or that nobody has recorded it. */
// canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
function receipt(view: ActionView, entry: Entry): View | null {
  if (entry.is !== "sent") return null;
  const { receipt: told } = entry;
  if (told === null) return entry.expunged ? null : small(untold("screen.action.receipt-none"));
  return layout(
    "stack",
    paragraph(said(codeWord("action-keeping", told.how)), space, dayTold(told.at as never)),
    line(
      told.means === null ? null : called(told.means),
      told.on === null ? null : together(said(codeWord("action", "served_on")), called(": "), called(told.on)),
    ),
    heldSaid(told.held, documentIn(view)),
  );
}

/** That a passage of what was sent was removed for good since, and by what the file as it was sent is told again. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:tnxf4b — The removal of cited material is never silent
function removedSince(view: ActionView, { held, passageRemoved }: Entry): View | null {
  if (passageRemoved === null || held === null || !("document" in held) || held.document === null) return null;
  const { came, removedOn } = passageRemoved;
  const document = String(held.document);
  return together(
    wentFrom(
      view,
      removedOn.map((on) => ({ went: "passage" as const, document, on })),
    ),
    came === null ? null : small(said("screen.action.file-as-sent"), space, identifier(String(came))),
  );
}

/** How a reply bears on each claim the action asked about. */
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
function layoutSaid(view: ActionView, { claims }: Entry): View | null {
  if (claims === null || claims.length === 0) return null;
  return layout(
    "stack",
    small(said("screen.action.laid-out")),
    list(
      claims.map(({ claim, bearing, note: noted }) =>
        together(
          questionNamed(view, String(claim)),
          called(": "),
          said(codeWord("action-keeping", bearing)),
          noted === null ? null : together(space, wordsOf(noted)),
        ),
      ),
    ),
  );
}

const arisen = ({ arisen: all }: Entry): View | null =>
  all.length === 0
    ? null
    : layout(
        "stack",
        small(said("screen.action.arisen")),
        ...all.map((one) => {
          const [kind, id, words] =
            "question" in one
              ? (["question", one.question, "screen.find.kind-question"] as const)
              : "project" in one
                ? (["project", one.project, "screen.project.title"] as const)
                : (["matter", one.matter, "screen.action.a-matter"] as const);
          return thing({ kind, id: String(id), name: said(words), card: [said(words)] });
        }),
      );

function facts(view: ActionView, entry: Entry): View {
  const { answers, stageInLaw, came, by, spokenBy, held, note: noted, notQuotable, takenBack, is } = entry;
  const answered = entriesOf(view).find((one) => one.entry === answers);
  return layout(
    "stack",
    takenBack === null
      ? null
      : layout(
          "box",
          strong(said("screen.action.was-taken-back")),
          wordsOf(takenBack.why),
          small(byAndWhen(takenBack)),
        ),
    line(
      by === null ? null : together(said(codeWord("action", "by")), called(": "), called(by)),
      spokenBy === null
        ? null
        : together(said(codeWord("action", "spoken_by")), called(": "), called(String(spokenBy))),
    ),
    came === "found_elsewhere" ? small(said(codeWord("action-keeping", came))) : null,
    whose(view, entry),
    answers === null
      ? null
      : small(
          said("screen.action.answers-letter"),
          space,
          answered === undefined ? said("screen.action.earlier-letter") : entryInLine(answered),
        ),
    stageInLaw === false
      ? small(said("screen.action.stage-not-in-law"))
      : stageInLaw === "undetermined"
        ? small(untold("screen.action.stage-untold"))
        : null,
    held === null
      ? is === "no_response" || entry.expunged
        ? null
        : gap("withheld")
      : heldSaid(held, documentIn(view)),
    removedSince(view, entry),
    decided(entry),
    fee(view, entry),
    receipt(view, entry),
    noted === null ? null : wordsOf(noted),
    notQuotable === null ? null : together(small(said("screen.action.not-quotable")), written(notQuotable)),
    layoutSaid(view, entry),
    arisen(entry),
    entry.expunged ? small(said("screen.action.some-expunged")) : null,
    entry.withheld ? small(said("screen.projects.some-withheld")) : null,
    small(line(said("screen.action.recorded"), byAndWhen({ by: String(entry.recordedBy), at: entry.recordedAt }))),
  );
}

// ---- what can be done with one ----

const opens = (view: ActionView, name: string, label: Phrase, means: Phrase): View =>
  press({
    key: name,
    label,
    means,
    tone: "quiet",
    on: view.memory.open === name,
    does: () => view.remember({ open: view.memory.open === name ? null : name, looking: null, naming: null }),
  });

/** Recording when a sending was received or served, and what shows it. */
function receiving(view: ActionView, entry: string): View {
  const { readings, remember } = view;
  const of = `receipt-${entry}`;
  const before = courtBefore(readings.court, OPS.recordReceipt.name);
  return form(
    note(said("screen.action.receipt-says")),
    field({
      name: `${of}-how`,
      label: "screen.action.receipt-how",
      takes: {
        one: (["received", "served"] as const).map((value) => ({
          value,
          words: said(codeWord("action-keeping", value)),
        })),
      },
      choices: "plain",
    }),
    field({ name: `${of}-day`, label: "screen.action.receipt-day", takes: "day" }),
    field({ name: `${of}-means`, label: codeWord("action", "means"), takes: "line", most: 200 }),
    field({
      name: `${of}-on`,
      label: codeWord("action", "served_on"),
      help: "screen.action.receipt-on-help",
      takes: "line",
      most: 200,
    }),
    holdingFields(view, of),
    before.note,
    act(OPS.recordReceipt, {
      key: entry,
      args: (given) => {
        const typed = (name: string): string => given.typed(`${of}-${name}`).trim();
        const how = given.chosen(`${of}-how`);
        if (how !== "received" && how !== "served") return { missing: "screen.action.receipt-how-needed" };
        if (typed("day") === "") return { missing: "screen.due-date.day-needed" };
        if (typed("means") === "") return { missing: "screen.action.means-needed" };
        const when = whenDay(readings.zone, typed("day"));
        if ("missing" in when) return when;
        const held = heldGiven(view, of, given);
        if ("missing" in held) return held;
        return { entry, receipt: { ...when, how, means: typed("means"), on: typed("on") || null, ...held } };
      },
      ...before.after,
      then: () => remember({ open: null }),
    }),
  );
}

export const BEARINGS: readonly Bearing[] = ["new_evidence", "disputed_without_evidence", "not_addressed"];
/** Laying a reply to a request for comment out against each claim it was asked about. */
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
function layingOut(view: ActionView, action: Action, { entry, claims }: Entry): View {
  const { readings, remember } = view;
  const before = courtBefore(readings.court, OPS.layOutReply.name);
  const asked = action.rests.flatMap(({ on }) => ("question" in on ? [String(on.question)] : []));
  const at = (claim: string, part: string): string => `lay-${entry}-${claim}-${part}`;
  if (asked.length === 0) return small(said("screen.action.lay-out-none"));
  return form(
    note(said("screen.action.lay-out-says")),
    claims === null ? null : small(said("screen.action.lay-out-again")),
    ...asked.map((claim) =>
      layout(
        "box",
        questionNamed(view, claim),
        field({
          name: at(claim, "bearing"),
          label: "screen.action.lay-out-how",
          takes: { one: BEARINGS.map((value) => ({ value, words: said(codeWord("action-keeping", value)) })) },
          choices: "plain",
        }),
        field({ name: at(claim, "note"), label: codeWord("action", "note"), takes: "line", most: 500, ownWords: true }),
      ),
    ),
    before.note,
    act(OPS.layOutReply, {
      key: String(entry),
      args: ({ chosen, typed }) => {
        const all = asked.flatMap((claim) => {
          const bearing = BEARINGS.find((one) => one === chosen(at(claim, "bearing")));
          return bearing === undefined ? [] : [{ claim, bearing, note: wordedOrNone(typed(at(claim, "note"))) }];
        });
        return all.length < asked.length
          ? { missing: "screen.action.lay-out-needed" }
          : { entry: String(entry), seen: action.seen, claims: all };
      },
      ...before.after,
      then: () => remember({ open: null }),
    }),
  );
}

/** Saying in a reply's own words that it may not be quoted, or that it may after all. */
// canon:1qqb0q — A request for comment states that the reply may be quoted unless it says otherwise
function quoting(view: ActionView, { entry, notQuotable }: Entry): View {
  const of = `quote-${entry}`;
  const before = courtBefore(view.readings.court, OPS.sayNotQuotable.name);
  const then = (): void => view.remember({ open: null });
  return notQuotable !== null
    ? form(
        before.note,
        act(OPS.sayNotQuotable, {
          key: String(entry),
          label: "screen.action.quotable-after-all",
          args: () => ({ entry: String(entry), says: null }),
          ...before.after,
          then,
        }),
      )
    : form(
        field({
          name: of,
          label: "screen.action.not-quotable-words",
          help: "screen.action.not-quotable-help",
          takes: "lines",
          most: 500,
        }),
        before.note,
        act(OPS.sayNotQuotable, {
          key: String(entry),
          label: "screen.action.say-not-quotable",
          args: ({ typed }) => {
            const says = typed(of).trim();
            return says === "" ? { missing: "screen.action.not-quotable-needed" } : { entry: String(entry), says };
          },
          ...before.after,
          then,
        }),
      );
}

function doing(view: ActionView, action: Action, entry: Entry): View | null {
  if (!mayHere(view, action)) return null;
  const id = String(entry.entry);
  const removing = entry.expunged ? null : removingOne(view, `entry-${id}`, { entry: id });
  if (!entry.stands) return removing;
  const { open } = view.memory;
  const isReply = entry.is === "received";
  const isComment = isReply && String(action.kind) === "request_for_comment";
  const all: readonly (readonly [string, Phrase, Phrase, () => View])[] = [
    ...(entry.is === "sent"
      ? [
          [
            "receipt",
            entry.receipt === null ? "screen.action.receipt-record" : "screen.action.receipt-again",
            "screen.action.receipt-means",
            () => receiving(view, id),
          ] as const,
        ]
      : []),
    ...(isReply
      ? [
          [
            "pressure",
            entry.pressure === null ? "screen.action.pressure-mark" : "screen.action.pressure-change",
            "screen.action.pressure-means",
            () => pressing(view, entry),
          ] as const,
        ]
      : []),
    ...(isComment
      ? [
          [
            "layout",
            "screen.action.lay-out",
            "screen.action.lay-out-means",
            () => layingOut(view, action, entry),
          ] as const,
          ["quote", "screen.action.quoting", "screen.action.quoting-means", () => quoting(view, entry)] as const,
        ]
      : []),
    ["ask", "screen.action.ask-of-it", "screen.action.ask-means", () => asking(view, action, id)],
  ];
  const opened = all.find(([name]) => open === `${name}-${id}`);
  return fold(
    `do-${id}`,
    "screen.action.do-with-it",
    layout(
      "stack",
      layout("acts", ...all.map(([name, label, means]) => opens(view, `${name}-${id}`, label, means))),
      opened === undefined ? null : opened[3](),
      act(OPS.takeBackEntry, {
        key: id,
        args: ({ reason }) => ({ entry: id, reason: worded(reason) }),
        ...courtBefore(view.readings.court, OPS.takeBackEntry.name).after,
      }),
      removing,
    ),
  );
}

/** Each letter, and what never came; then recording another. */
// canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
export function letters(view: ActionView, action: Action): View {
  const { memory, readings, remember } = view;
  return section(
    "screen.action.letters",
    layout(
      "stack",
      state(
        readings.letters,
        ({ given: { items, next } }) =>
          together(
            mayHere(view, action) ? courtBeforeAny(readings.court, OPS.takeBackEntry.name) : null,
            layout(
              "sheet",
              ...items.map((entry) =>
                row({
                  key: String(entry.entry),
                  words: strong(entryInLine(entry)),
                  end: !entry.stands
                    ? tag(codeWord("action-dates", "taken_back"), { as: "attention" })
                    : entry.pressure === null
                      ? null
                      : tag(codeWord("docket.pressure-kind", entry.pressure.kind), { as: "attention" }),
                  says: together(facts(view, entry), doing(view, action, entry)),
                }),
              ),
            ),
            turning("letters", memory.lettersOn, next, (lettersOn) => remember({ lettersOn })),
          ),
        {
          none: ({ given }) => given.items.length === 0 && memory.lettersOn.length === 0,
          empty: note(said("screen.action.letters-none")),
        },
      ),
      note(said("screen.action.letters-say")),
      recording(view, action),
    ),
  );
}
