// Action: recording what came back, that nothing came, or what the team sent. Of a reply it is said first which looks at a
// plan's options it would start, and once it is recorded what it did start.

import { codeWord, findWord } from "@civicsmith/edge-words";
import type { ReceivedStage, ReplyOutcome, SentStage } from "@civicsmith/slice-action";
import type { ReplyRun } from "@civicsmith/slice-plan-replies";
import {
  act,
  called,
  field,
  fold,
  form,
  type Given,
  identifier,
  layout,
  list,
  type Missing,
  type Phrase,
  paragraph,
  type Reading,
  said,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { lettersCut, lettersToChoose } from "./action-letters.ts";
import { isPressure, pressureFields } from "./action-pressure.ts";
import { type Action, type ActionView, type Entry, mayHere, type Seen } from "./action-seen.ts";
import { choosingSubject, chosenShown } from "./choosing.ts";
import { heldGiven, holdingFields } from "./holding.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  courtBefore,
  joined,
  maybe,
  note,
  small,
  space,
  valueOf,
  whenDay,
  worded,
  wordedOrNone,
  wordsOf,
} from "./parts.ts";
import { isRecords } from "./start-seen.ts";
import { apartHere } from "./told-apart.ts";

const RECEIVED: readonly ReceivedStage[] = [
  ...(["acknowledgment", "fee_estimate", "fee_waiver_decision", "extension", "production", "denial"] as const),
  "reconsideration_decision",
];
export const SENT: readonly SentStage[] = ["request", "fee_waiver_request", "reconsideration"];
const OUTCOMES: readonly ReplyOutcome[] = ["granted", "denied", "partial", "reversed", "affirmed", "none_stated"];
export const oneOf = <T extends string>(all: readonly T[], given: string | null): T | null =>
  all.find((one) => one === given) ?? null;
const missing = (key: Phrase): Missing => ({ missing: key });

/** Whether an action is a records request, whose letters have stages; `null` while its kind can't be told. */
export const asksForRecords = ({ readings }: Seen, action: Action): boolean | null => {
  const kinds = valueOf(valueOf(readings.whole)?.more.kinds)?.kinds;
  const kind = kinds?.find((one) => one.kind === action.kind);
  return kind === undefined ? (String(action.kind) === "records_request" ? true : null) : isRecords(kind);
};

// ---- what a reply starts ----

const planNamed = (more: Readonly<Record<`plan:${string}`, Reading<Answer<"readActionPlan">>>>, id: string): View => {
  const title = valueOf(more[`plan:${id}`])?.plan.title;
  const shown = title === undefined ? said("screen.action.a-plan") : wordsOf(title);
  return thing({ kind: "plan", id, name: shown, card: [shown, said("screen.action.a-plan")] });
};
/** Why the assistant was or would not be started, by its code. */
const whyNot = (code: string): View => {
  const own = findWord(`plan-replies.${code}`)?.key ?? findWord(`refusal.${code}.says`)?.key;
  return undetermined(
    own === undefined ? together(said("screen.action.runs-untold"), space, identifier(code)) : said(own as Phrase),
  );
};

/** What recording a reply would start, before it is pressed: the plans whose options the assistant would look at again,
 *  and what that is thought to take. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export function beforeRecording(view: ActionView): View | null {
  if (!view.offers(OPS.beforeReply)) return null;
  return state(asked(view.readings.before), ({ given, more }) => {
    if (given.plans.length === 0)
      return "none" in given && given.none !== null
        ? small(said("screen.action.runs-none"), space, whyNot(String(given.none)))
        : null;
    const takes = "takes" in given ? given.takes : null;
    const estimate = takes?.estimate ?? null;
    return layout(
      "box",
      strong(said("screen.action.runs-start")),
      list(given.plans.map((id) => planNamed(more, String(id)))),
      estimate === null
        ? "untold" in given
          ? paragraph(said("screen.action.runs-takes"), space, whyNot(String(given.untold)))
          : null
        : !estimate.known
          ? paragraph(said("screen.action.runs-takes"), space, undetermined(said("screen.action.runs-no-estimate")))
          : paragraph(
              said({
                key: "screen.action.runs-calls",
                values: { low: estimate.calls.low, high: estimate.calls.high },
              }),
              estimate.money.length === 0
                ? null
                : together(
                    space,
                    said("screen.action.runs-money"),
                    space,
                    joined(
                      estimate.money.map(({ low, high }) =>
                        called(
                          low.amount === high.amount
                            ? `${low.amount} ${low.currency}`
                            : `${low.amount} – ${high.amount} ${high.currency}`,
                        ),
                      ),
                    ),
                  ),
              estimate.callsWithoutMoney.high === 0 ? null : together(space, said("screen.action.runs-no-money")),
              takes === null || takes.notEstimated.length + takes.notServed.length === 0
                ? null
                : together(space, said("screen.action.runs-part")),
            ),
    );
  });
}

function runSaid(run: ReplyRun): View {
  if ("run" in run) return together(said("screen.action.run-started"), space, identifier(String(run.run)));
  if ("notAsked" in run) return together(said("screen.action.run-not-asked"), space, whyNot(String(run.notAsked)));
  return "cutShort" in run
    ? said("screen.plan.run-cut-short")
    : together(said("screen.action.run-refused"), space, whyNot(String(run.refused)));
}
/** What recording the reply did start, plan by plan. */
export const startedByIt = (view: ActionView): View | null =>
  view.readings.started === undefined
    ? null
    : state(asked(view.readings.started), ({ given: { plans }, more }) =>
        plans.length === 0
          ? null
          : layout(
              "box",
              strong(said("screen.action.runs-came-to")),
              list(plans.map((one) => together(planNamed(more, String(one.plan)), called(": "), runSaid(one)))),
            ),
      );

// ---- the forms ----

/** The letter that another answers. With none named it is the last that was sent before it came. */
const answering = (view: ActionView, name: string, label: Phrase, keeps: (entry: Entry) => boolean): View | null => {
  const all = lettersToChoose(view, keeps);
  return all.length === 0
    ? null
    : together(
        field({
          name,
          label,
          help: "screen.action.which-letter-help",
          takes: { one: [{ value: "", words: said("screen.action.which-letter-last") }, ...all] },
          choices: "menu",
        }),
        lettersCut(view),
      );
};

/** Whose words a reply is, chosen from three: somebody else is chosen from the registry. */
// canon:8ghvb1 — Undetermined is a first-class answer
function whoseWords(view: ActionView): View {
  const { memory, readings, remember } = view;
  return layout(
    "stack",
    field({
      name: "said-by",
      label: codeWord("action", "said_by"),
      takes: {
        one: [
          { value: "addressee", words: said("screen.action.said-by-addressee") },
          { value: "other", words: said("screen.action.said-by-other") },
          { value: "undetermined", words: said("screen.action.said-by-untold") },
        ],
      },
      atOnce: {
        stands: memory.saidBy,
        choose: (value) => remember({ saidBy: oneOf(["addressee", "other", "undetermined"] as const, value) ?? "" }),
      },
    }),
    memory.saidBy === "undetermined"
      ? field({ name: "said-why", label: "screen.action.said-why", takes: "lines", most: 500, ownWords: true })
      : memory.saidBy !== "other"
        ? null
        : memory.other !== null
          ? chosenShown(
              "other",
              "screen.action.who-said",
              called(memory.other.name),
              apartHere(readings, memory.other.id),
              () => remember({ other: null }),
            )
          : choosingSubject({
              ...{ name: "said-by", label: "screen.action.who-said", help: "screen.action.who-said-help" },
              kinds: ["person", "office", "institution", "body", "movement", "source"],
              enters: ["office", "institution", "body", "movement", "source"],
              looking: memory.looking,
              look: (looking) => remember({ looking }),
              found: maybe(readings.subjects),
              court: readings.court,
              choose: (other) => remember({ other, looking: null }),
            }),
  );
}

function received(view: ActionView, action: Action): View {
  const { memory, readings, remember } = view;
  const isRequest = asksForRecords(view, action);
  const elsewhere = memory.came === "found_elsewhere";
  const before = courtBefore(readings.court, OPS.recordReceived.name);
  const quotes = lettersToChoose(view, ({ fee }) => fee !== null);
  const args = (given: Given): Taken<"recordReceived"> | Missing => {
    const typed = (name: string): string => given.typed(name).trim();
    if (memory.came === "") return missing("screen.action.came-needed");
    if (typed("came-day") === "") return missing("screen.action.came-day-needed");
    const when = whenDay(readings.zone, typed("came-day"));
    if ("missing" in when) return when;
    if (memory.saidBy === "") return missing("screen.action.said-by-needed");
    if (memory.saidBy === "other" && memory.other === null) return missing("screen.action.who-said-needed");
    if (memory.saidBy === "undetermined" && typed("said-why") === "") return missing("screen.action.said-why-needed");
    const held = heldGiven(view, "received", given, elsewhere);
    if ("missing" in held) return held;
    const outcome = oneOf(OUTCOMES, given.chosen("outcome"));
    const noneExists = given.ticked("none-exists").includes("yes");
    if (outcome === null && (typed("office-says") !== "" || typed("exemptions") !== "" || noneExists))
      return missing("screen.action.outcome-needed");
    if (memory.fee === "yes" && (typed("amount") === "" || typed("currency") === ""))
      return missing("screen.action.fee-needed");
    const kind = given.chosen("came-pressure-kind");
    const isMarked = isPressure(kind);
    if (isMarked && typed("came-pressure-note") === "") return missing("screen.action.pressure-note-needed");
    if ((typed("next-day") === "") !== (typed("next-says") === "")) return missing("screen.action.next-needed");
    const next = typed("next-day") === "" ? null : whenDay(readings.zone, typed("next-day"));
    if (next !== null && "missing" in next) return next;
    return {
      action: String(action.action),
      ...when,
      saidBy:
        memory.saidBy === "addressee"
          ? "addressee"
          : memory.saidBy === "other"
            ? { other: memory.other?.id ?? "" }
            : { undetermined: worded(typed("said-why")) },
      came: memory.came,
      ...held,
      answers: given.chosen("answers") || null,
      stage: oneOf(RECEIVED, given.chosen("stage")),
      decided:
        outcome === null
          ? null
          : {
              outcome,
              officeSays: typed("office-says") || null,
              status: null,
              exemptions: typed("exemptions") || null,
              noneExists,
            },
      fee:
        memory.fee !== "yes"
          ? null
          : {
              amount: typed("amount"),
              currency: typed("currency").toUpperCase(),
              basis: typed("fee-basis") || null,
              revises: given.chosen("revises") || null,
            },
      pressure: isMarked ? { kind, note: worded(typed("came-pressure-note")) } : null,
      next:
        next === null
          ? null
          : {
              says: worded(typed("next-says")),
              basis: { basis: "other_side", date: next.at, said: null },
              owedBy: "them",
              law: null,
              proposed: null,
            },
    } as Taken<"recordReceived">;
  };
  return form(
    field({
      name: "came",
      label: "screen.action.came",
      takes: {
        one: [
          { value: "to_us", words: said(codeWord("action-keeping", "to_us")) },
          { value: "found_elsewhere", words: said("screen.action.came-elsewhere") },
        ],
      },
      choices: "plain",
      atOnce: {
        stands: memory.came,
        choose: (value) => remember({ came: oneOf(["to_us", "found_elsewhere"] as const, value) ?? "" }),
      },
    }),
    field({ name: "came-day", label: "screen.action.came-day", takes: "day" }),
    whoseWords(view),
    holdingFields(view, "received", elsewhere ? "screen.action.found-needs-document" : null, action.project),
    answering(view, "answers", "screen.action.which-letter", ({ is }) => is === "sent"),
    fold(
      "stands-where",
      "screen.action.decided",
      layout(
        "stack",
        note(said("screen.action.decided-says")),
        isRequest === null ? small(said("screen.project.choices-unread")) : null,
        isRequest !== true
          ? null
          : field({
              name: "stage",
              label: "screen.action.stage",
              takes: {
                one: [
                  { value: "", words: said("screen.action.not-said") },
                  ...RECEIVED.map((value) => ({ value, words: said(codeWord("action-keeping", value)) })),
                ],
              },
              choices: "menu",
            }),
        field({
          name: "outcome",
          label: "screen.action.outcome",
          help: "screen.action.outcome-help",
          takes: {
            one: [
              { value: "", words: said("screen.action.not-said") },
              ...OUTCOMES.map((value) => ({ value, words: said(codeWord("action-keeping", value)) })),
            ],
          },
          choices: "menu",
        }),
        field({
          name: "office-says",
          label: codeWord("action", "office_says"),
          help: "screen.action.office-says-help",
          takes: "line",
          most: 500,
        }),
        field({
          name: "exemptions",
          label: codeWord("action", "exemptions"),
          help: "screen.action.exemptions-help",
          takes: "line",
          most: 500,
        }),
        field({
          name: "none-exists",
          label: "screen.action.none-exists-ask",
          takes: { any: [{ value: "yes", words: said("screen.action.none-exists") }] },
          choices: "plain",
        }),
      ),
    ),
    fold(
      "fee",
      "screen.action.fee",
      layout(
        "stack",
        note(said("screen.action.fee-says")),
        field({
          name: "has-fee",
          label: "screen.action.fee-any",
          takes: {
            one: [
              { value: "no", words: said("screen.action.fee-no") },
              { value: "yes", words: said("screen.action.fee-yes") },
            ],
          },
          choices: "plain",
          atOnce: { stands: memory.fee, choose: (value) => remember({ fee: value === "yes" ? value : "no" }) },
        }),
        memory.fee !== "yes"
          ? null
          : together(
              layout(
                "columns",
                field({
                  name: "amount",
                  label: codeWord("action", "amount"),
                  help: "screen.action.amount-help",
                  takes: "line",
                  most: 30,
                }),
                field({
                  name: "currency",
                  label: codeWord("action", "currency"),
                  help: "screen.action.currency-help",
                  takes: "line",
                  most: 3,
                }),
              ),
              field({ name: "fee-basis", label: codeWord("action", "fee_basis"), takes: "line", most: 500 }),
              quotes.length === 0
                ? null
                : field({
                    name: "revises",
                    label: codeWord("action", "revises"),
                    takes: { one: [{ value: "", words: said("screen.action.revises-none") }, ...quotes] },
                    choices: "menu",
                  }),
            ),
      ),
    ),
    fold(
      "they-say",
      "screen.action.next",
      layout(
        "stack",
        note(said("screen.action.next-says")),
        field({ name: "next-says", label: "screen.action.what-is-due", takes: "line", most: 500, ownWords: true }),
        field({ name: "next-day", label: "screen.action.next-day", takes: "day" }),
      ),
    ),
    fold(
      "is-pressure",
      "screen.action.pressure-is",
      together(
        note(said("screen.action.pressure-is-says")),
        pressureFields("came-pressure", "screen.action.pressure-not"),
      ),
    ),
    beforeRecording(view),
    before.note,
    act(OPS.recordReceived, {
      tone: "primary",
      args,
      ...before.after,
      then: ({ written: { entry } }) =>
        remember({
          ...{ recording: "", recorded: String(entry.entry), saidBy: "", other: null, came: "", fee: "" },
          holding: { of: "", by: "", document: null },
        }),
    }),
  );
}

/** That no reply came: only where somebody said that a reply is owed, and of what was sent and never answered. */
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
function silence(view: ActionView, action: Action): View {
  const before = courtBefore(view.readings.court, OPS.recordNoResponse.name);
  if (action.replyOwed !== true)
    return note(said(action.replyOwed === null ? "screen.action.silence-unsaid" : "screen.action.silence-not-owed"));
  const entries = valueOf(view.readings.letters)?.given.items ?? [];
  const isAnswered = (id: Entry["entry"]): boolean =>
    entries.some(
      ({ stands, answers, is, saidBy }) => stands && answers === id && (is !== "received" || saidBy === "addressee"),
    );
  const open = lettersToChoose(view, ({ is, entry }) => is === "sent" && !isAnswered(entry));
  if (open.length === 0) return together(note(said("screen.action.silence-none-open")), lettersCut(view));
  return form(
    note(said("screen.action.silence-is-fact")),
    field({ name: "silent-to", label: "screen.action.silence-to", takes: { one: open }, choices: "menu" }),
    lettersCut(view),
    field({
      name: "silent-day",
      label: "screen.action.silence-day",
      help: "screen.action.silence-day-help",
      takes: "day",
    }),
    field({ name: "silent-note", label: codeWord("action", "note"), takes: "lines", most: 500, ownWords: true }),
    before.note,
    act(OPS.recordNoResponse, {
      tone: "primary",
      args: ({ typed, chosen }) => {
        const [to, on] = [chosen("silent-to"), typed("silent-day")];
        if (to === null) return missing("screen.action.silence-to-needed");
        if (on === "") return missing("screen.due-date.day-needed");
        return { action: String(action.action), on, to, note: wordedOrNone(typed("silent-note")) };
      },
      ...before.after,
      then: () => view.remember({ recording: "" }),
    }),
  );
}

/** What a member sent by the venue's own means. */
function sent(view: ActionView, action: Action): View {
  const { readings, remember } = view;
  const before = courtBefore(readings.court, OPS.recordSent.name);
  const isRequest = asksForRecords(view, action);
  const replies = lettersToChoose(view, ({ is }) => is === "received");
  return form(
    note(said("screen.action.sent-says")),
    field({ name: "sent-day", label: "screen.action.sent-day", takes: "day" }),
    field({
      name: "sent-by",
      label: codeWord("action", "by"),
      help: "screen.action.sent-by-help",
      takes: "line",
      most: 200,
    }),
    holdingFields(view, "sent"),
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
      : together(
          field({
            name: "sent-answers",
            label: "screen.action.sent-answers",
            takes: { one: [{ value: "", words: said("screen.action.sent-answers-none") }, ...replies] },
            choices: "menu",
          }),
          lettersCut(view),
        ),
    before.note,
    act(OPS.recordSent, {
      tone: "primary",
      args: (given) => {
        const typed = (name: string): string => given.typed(name).trim();
        if (typed("sent-day") === "") return missing("screen.due-date.day-needed");
        if (typed("sent-by") === "") return missing("screen.action.sent-by-needed");
        const when = whenDay(readings.zone, typed("sent-day"));
        if ("missing" in when) return when;
        const held = heldGiven(view, "sent", given);
        if ("missing" in held) return held;
        return {
          ...{ action: String(action.action), ...when, by: typed("sent-by"), ...held },
          stage: oneOf(SENT, given.chosen("sent-stage")),
          spokenBy: typed("spoken-by") || null,
          answers: given.chosen("sent-answers") || null,
          receipt: null,
          next: null,
        };
      },
      ...before.after,
      then: () => remember({ recording: "", holding: { of: "", by: "", document: null } }),
    }),
  );
}

/** What is to be recorded, chosen first, and the form for it. */
// canon:j7jxx2 — A response is recorded wherever it is found
export function recording(view: ActionView, action: Action): View | null {
  const { memory, remember } = view;
  if (!mayHere(view, action)) return null;
  const forms = { received, none: silence, sent } as const;
  return layout(
    "stack",
    startedByIt(view),
    field({
      name: "recording",
      label: "screen.action.record",
      help: "screen.action.record-help",
      takes: {
        one: [
          { value: "received", words: said("screen.action.record-reply") },
          { value: "none", words: said("screen.action.record-none") },
          { value: "sent", words: said("screen.action.record-sent") },
        ],
      },
      choices: "menu",
      atOnce: {
        stands: memory.recording,
        choose: (value) =>
          remember({
            recording: oneOf(["received", "none", "sent"] as const, value) ?? "",
            recorded: null,
            looking: null,
          }),
      },
    }),
    memory.recording === "" ? null : forms[memory.recording](view, action),
  );
}
