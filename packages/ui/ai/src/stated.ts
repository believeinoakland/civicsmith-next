// What Civicsmith states, shown under an answer that bears on an act set beside a rule: of each such determination the
// act, the office, and each rule with what the evidence shows of it, as that reads whenever the answer is shown. It is
// none of the assistant's words, and nothing of it is kept with them.

import { codeWord } from "@civicsmith/edge-words";
import type { Event } from "@civicsmith/substrate-time";
import {
  type Ask,
  called,
  day,
  each,
  gap,
  layout,
  look,
  type Phrase,
  type Reading,
  type RemovedFrom,
  refreshed,
  removedSaid,
  row,
  said,
  screenAddress,
  state,
  strong,
  subsection,
  taken,
  thing,
  type View,
} from "@civicsmith/ui-shell";
import type { Turn } from "./conversation.ts";
import { type Answer, OPS } from "./ops.ts";
import { line, sentences } from "./parts.ts";

type Determination = Answer<"readDetermination">["determination"];
type Beside = Determination["norms"][number];
/** What is read for one determination beside itself. */
type Part =
  | { readonly is: "event"; readonly event: Answer<"readEvent"> }
  | { readonly is: "office"; readonly office: Answer<"readEntity"> }
  | { readonly is: "rule"; readonly rule: Answer<"readNorm"> }
  | { readonly is: "answers"; readonly answers: Answer<"readNormAnswers">["norm"] };
export type Stated = { readonly given: Determination; readonly each: readonly Reading<Part>[] };

/** The most determinations that are read for one answer. */
const MOST = 10;
/** Those that an answer names, each once. */
const namedIn = ({ came }: Turn): readonly string[] =>
  came?.result?.is === "answer" ? [...new Set(came.result.determinations.map(String))] : [];
export const determinationsIn = (turns: readonly Turn[]): readonly string[] => [
  ...new Set(turns.flatMap((turn) => namedIn(turn).slice(0, MOST))),
];

const keyOf = ({ norm, portion }: Pick<Beside, "norm" | "portion">): string => `${norm} ${portion ?? ""}`;
/** What each determination is asked for with, by what it is, in one order. An act the reader may not see can't be asked
 *  about. */
const partsOf = ({
  project,
  act: { event, office },
  norms,
}: Determination): readonly (readonly [string, Ask<Part>])[] => [
  ...(event === null
    ? []
    : [["event", taken(look(OPS.readEvent, { event }), (read): Part => ({ is: "event", event: read }))] as const]),
  ["office", taken(look(OPS.readEntity, { entity: office }), (read): Part => ({ is: "office", office: read }))],
  ...norms.flatMap(({ norm, portion }) => {
    const rule = taken(look(OPS.readNorm, { norm }), (read): Part => ({ is: "rule", rule: read }));
    const asked = { project, event: event ?? "", office, norm, portion };
    const answers = taken(look(OPS.readNormAnswers, asked), (read): Part => ({ is: "answers", answers: read.norm }));
    const key = keyOf({ norm, portion });
    return [[`rule ${key}`, rule] as const, ...(event === null ? [] : [[`answers ${key}`, answers] as const])];
  }),
];
/** Asks for a determination and for what Civicsmith states of each of its rules. That is `readNormAnswers`' alone: what a
 *  determination itself holds as an outcome is what a member once found, and is shown nowhere here. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export const statedOf = (determination: string): Ask<Stated> =>
  each(refreshed(taken(look(OPS.readDetermination, { determination }), (read) => read.determination)), (read) =>
    partsOf(read).map(([, ask]) => ask),
  );

// ---- drawing it ----

const small = (words: Phrase): View => layout("small", said(words));

/** What is known of the determinations that answers name, by their ids. */
export type StatedRead = Readonly<Record<string, Reading<Stated>>>;

/** What Civicsmith states of each determination that an answer names. One the reader may not see is left out, and nothing
 *  tells of it, since a count would. */
// canon:jyarfw — The assistant panel
// canon:m3nb22 — A count is a disclosure
export function statedShown(turn: Turn, read: StatedRead, language: string): View | null {
  const ids = namedIn(turn);
  const seen = ids.slice(0, MOST).flatMap((id) => {
    const reading = read[id] ?? { is: "waiting" };
    const isHidden = reading.is === "refused" && reading.refusal.code === "determination_unknown";
    return isHidden ? [] : [[id, reading] as const];
  });
  if (seen.length === 0) return null;
  return subsection(
    "screen.assistant.states",
    small("screen.assistant.states-says"),
    ...seen.map(([id, reading]) => state(reading, (one) => determinationShown(id, one, language))),
    ids.length > MOST ? small("screen.assistant.states-more") : null,
  );
}

/** The day of an act, where one is stated whole or by its month or year. */
function dayOf({ when, putOff }: Event): View | null {
  if (when === null || putOff) return null;
  const value = when.precision === "edtf" ? when.value : when.value.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return day(value);
  return /^\d{4}(-\d{2})?$/.test(value) ? called(value) : null;
}

function determinationShown(id: string, { given, each: read }: Stated, language: string): View {
  const parts = new Map(partsOf(given).map(([key], index) => [key, read[index] ?? ({ is: "waiting" } as const)]));
  const [event, office] = [partAt(parts, "event", "event"), partAt(parts, "office", "office")];
  const act = event?.is === "read" ? event.value.event : null;
  const { standing, norms } = given;
  const rules = norms.map((norm) => ruleOf(norm, parts, standing.is === "undetermined"));
  const removed: readonly RemovedFrom[] = [
    ...given.act.removed,
    ...(act === null ? [] : [...act.removed, ...act.participantsRemoved]),
    ...rules.flatMap((rule) => rule.removed),
  ].map(({ went, document, on }) => ({ went, document: String(document), on: String(on) }));
  return layout(
    "stack",
    layout(
      "sheet",
      row({
        key: `stated-${id}`,
        words: strong(act === null ? said("screen.assistant.an-act") : said(codeWord("time", act.kind))),
        beneath: line(
          office?.is === "read" ? called(office.value.office.label) : said("screen.assistant.an-office"),
          act === null ? null : dayOf(act),
        ),
        says: standing.is === "superseded" ? small("screen.assistant.states-superseded") : null,
      }),
      ...rules.map(({ view }) => view),
    ),
    removedSaid(removed, (letter) => screenAddress(["app", "document", ":subject"], { subject: letter }), language),
  );
}
type Parts = ReadonlyMap<string, Reading<Part>>;
/** One part as it was read, `undefined` where it wasn't asked for. */
const partAt = <K extends Part["is"]>(parts: Parts, key: string, _is: K) =>
  parts.get(key) as Reading<Extract<Part, { readonly is: K }>> | undefined;

/** One rule with what is stated of it, in the same look whichever outcome that is; and what of it went since. */
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
function ruleOf(norm: Beside, parts: Parts, isUndetermined: boolean) {
  const key = keyOf(norm);
  const rule = partAt(parts, `rule ${key}`, "rule");
  const answers = partAt(parts, `answers ${key}`, "answers");
  const name = rule?.is === "read" ? called(rule.value.rule.norm.citation) : said("screen.assistant.a-rule");
  const came = answers?.is === "read" ? answers.value.answers : null;
  const removed = [...(came?.inForce?.removed ?? []), ...(came?.binds?.removed ?? [])];
  const view = row({
    key: `rule-${key}`,
    words: line(
      thing({ kind: "norm", id: norm.norm, name, card: [name] }),
      norm.portion === null ? null : called(String(norm.portion)),
    ),
    says: isUndetermined
      ? said(codeWord("rule-questions", "undetermined"))
      : answers === undefined
        ? gap("withheld")
        : state(answers, ({ answers: one }) => outcomeOf(one)),
  });
  return { view, removed };
}
/** What the evidence shows of one rule, in a word or two; or that nothing is stated, and why. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
function outcomeOf({ reads, shows, withheld }: Extract<Part, { readonly is: "answers" }>["answers"]): View {
  const none = "none" in shows ? shows.none : null;
  if (none === "withheld") return gap("withheld");
  if (reads === null)
    return layout(
      "small",
      sentences(
        said("screen.assistant.states-none"),
        none === null ? null : layout("small", said(codeWord("norm-answers", none)), called(".")),
      ),
    );
  return layout(
    "stack",
    strong(said(codeWord("rule-questions", reads))),
    withheld ? small("screen.assistant.states-withheld") : null,
  );
}
