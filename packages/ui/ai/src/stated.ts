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
  moment,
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
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import type { Turn } from "./conversation.ts";
import { type Answer, OPS } from "./ops.ts";
import { type Known, line, listing, projectNamed, sentences } from "./parts.ts";

type Determination = Answer<"readDetermination">["determination"];
type Beside = Determination["norms"][number];
/** What is read for one determination beside itself. */
type Part =
  | { readonly is: "event"; readonly event: Answer<"readEvent"> }
  | { readonly is: "office"; readonly office: Answer<"readEntity"> }
  | { readonly is: "rule"; readonly rule: Answer<"readNorm"> }
  | { readonly is: "project"; readonly project: Answer<"projectStanding"> };
export type Stated = { readonly given: Determination; readonly each: readonly Reading<Part>[] };

/** The most determinations that are shown whole under one answer. */
const MOST = 10;
/** Those that an answer names, each once. */
const namedIn = ({ came }: Turn): readonly string[] =>
  came?.result?.is === "answer" ? [...new Set(came.result.determinations.map(String))] : [];
export const determinationsIn = (turns: readonly Turn[]): readonly string[] => [...new Set(turns.flatMap(namedIn))];

const keyOf = ({ norm, portion }: Pick<Beside, "norm" | "portion">): string => `${norm} ${portion ?? ""}`;
/** What each determination is asked for with, by what it is, in one order, all of it again and again while it is shown,
 *  since it is told as it reads now. An act the reader may not see can't be asked about. */
const partsOf = ({ act: { event, office }, norms }: Determination): readonly (readonly [string, Ask<Part>])[] => {
  const all: readonly (readonly [string, Ask<Part>])[] = [
    ...(event === null
      ? []
      : [["event", taken(look(OPS.readEvent, { event }), (read): Part => ({ is: "event", event: read }))] as const]),
    ["office", taken(look(OPS.readEntity, { entity: office }), (read): Part => ({ is: "office", office: read }))],
    ...norms.map((one) => {
      const rule = taken(look(OPS.readNorm, { norm: one.norm }), (read): Part => ({ is: "rule", rule: read }));
      return [`rule ${keyOf(one)}`, rule] as const;
    }),
  ];
  return all.map(([key, ask]) => [key, refreshed(ask)] as const);
};
/** Asks for each determination that the answers of these turns name, in the order of `determinationsIn`, which tells what
 *  Civicsmith states of each of its rules, and for the names it needs. Past the most that is shown of an answer, counted
 *  by those the reader may see, only the project that holds one is asked for; it is asked for with each, and last, since
 *  what one answer shows whole may be past the most of another. The asks are made anew at each drawing, and what is asked
 *  of each answer is made in their order. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export function statedOf(turns: readonly Turn[]): readonly Ask<Stated>[] {
  const seen = new Set<string>();
  const askOf = (determination: string): Ask<Stated> =>
    each(refreshed(taken(look(OPS.readDetermination, { determination }), (read) => read.determination)), (read) => {
      seen.add(determination);
      const isWhole = turns.some((turn) =>
        namedIn(turn)
          .filter((id) => seen.has(id))
          .slice(0, MOST)
          .includes(determination),
      );
      const { project } = read;
      return [
        ...(isWhole ? partsOf(read).map(([, ask]) => ask) : []),
        taken(look(OPS.projectStanding, { project }), (one): Part => ({ is: "project", project: one })),
      ];
    });
  return determinationsIn(turns).map(askOf);
}

// ---- drawing it ----

const small = (words: Phrase): View => layout("small", said(words));

/** What is known of the determinations that answers name, by their ids. */
export type StatedRead = Readonly<Record<string, Reading<Stated>>>;

/** What Civicsmith states of each determination that an answer names. One the reader may not see is left out, and nothing
 *  tells of it, since a count would: that there are more is said of those they see, with where those are. */
// canon:jyarfw — The assistant panel
// canon:m3nb22 — A count is a disclosure
export function statedShown(turn: Turn, read: StatedRead, known: Known): View | null {
  const seen = namedIn(turn).flatMap((id) => {
    const reading = read[id] ?? { is: "waiting" };
    const isHidden = reading.is === "refused" && reading.refusal.code === "determination_unknown";
    return isHidden ? [] : [[id, reading] as const];
  });
  if (seen.length === 0) return null;
  return subsection(
    "screen.assistant.states",
    small("screen.assistant.states-says"),
    ...seen.slice(0, MOST).map(([id, reading]) => state(reading, (one) => determinationShown(id, one, known.language))),
    moreShown(
      seen.slice(MOST).map(([, reading]) => reading),
      known,
    ),
  );
}
/** That more stand than are shown, with the projects that hold them; and of those that can't be read, that. */
function moreShown(rest: readonly Reading<Stated>[], known: Known): View | null {
  const more = rest.flatMap((one) => (one.is === "read" ? [one.value] : []));
  const unread = rest.find(({ is }) => is === "refused" || is === "unreached");
  if (more.length === 0) return unread === undefined ? null : state(unread, () => null);
  const standings = more
    .flatMap(({ each: parts }) => parts)
    .flatMap((part) => (part.is === "read" && part.value.is === "project" ? [part.value.project] : []))
    .map((value) => ({ is: "read", value }) as const);
  const projects = [...new Set(more.map(({ given }) => String(given.project)))];
  return layout(
    "small",
    said("screen.assistant.states-more"),
    called(" "),
    listing(...projects.map((id) => projectNamed(id, [...standings, ...known.projects]))),
    called("."),
  );
}

/** The names that a zone table gives to UTC. */
const UTC = /^(Etc\/)?(UTC|UCT|GMT|Universal|Zulu|Greenwich)$/i;
type Days = NonNullable<NonNullable<Beside["dated"]>["days"]>;
/** The days that the rules' outcomes count the act by, each once; more than one where two rules are read by the days of
 *  two places. */
const daysCounted = (norms: readonly Beside[]): readonly Days[] => [
  ...new Map(norms.flatMap(({ dated }) => dated?.days ?? []).map((one) => [`${one.first} ${one.last}`, one])).values(),
];
/** Those days: the first and the last, or the month or the year that the event gives, where they are all of it. */
function daysShown({ first, last }: Days, act: Event | null): View {
  const given = act?.when?.value ?? "";
  const [, year, month = "12"] = /^(\d{4})(?:-(\d{2}))?$/.exec(given) ?? [];
  const ends =
    year === undefined ? null : new Date(Date.UTC(Number(year), Number(month), 0)).toISOString().slice(0, 10);
  if (first === last) return day(first);
  return first === `${given}-01-01`.slice(0, 10) && last === ends
    ? day(given)
    : together(day(first), called(" – "), day(last));
}
/** The day of an act by the event itself, for one whose rules tell none, or the month or year where no more is known;
 *  `null` for one over a span of days, or on a day nobody knows. A time is of the day in the zone that it is held in, that
 *  of the place where it was. One held in UTC tells no place, so it stands with its time. A season is over a span of
 *  days. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
function dayOf({ when, putOff }: Event): View | null {
  if (when === null || putOff) return null;
  const { value, zone } = when;
  if (/^\d{4}(-(0\d|1[0-2])(-\d{2})?)?$/.test(value)) return day(value);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value)) return null;
  return UTC.test(zone) ? moment(`${value.length === 16 ? `${value}:00` : value}Z`) : day(value.slice(0, 10));
}

function determinationShown(id: string, { given, each: read }: Stated, language: string): View {
  const parts = new Map(partsOf(given).map(([key], index) => [key, read[index] ?? ({ is: "waiting" } as const)]));
  const [event, office] = [partAt(parts, "event", "event"), partAt(parts, "office", "office")];
  const act = event?.is === "read" ? event.value.event : null;
  const { standing, norms } = given;
  // Where the rules count it by other days, each has its own beside it, and the act none.
  const [counted, ...others] = daysCounted(norms);
  const isApart = others.length > 0;
  const rules = norms.map((norm) => ruleOf(norm, parts, standing, isApart ? { act } : null));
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
          isApart ? null : counted !== undefined ? daysShown(counted, act) : act === null ? null : dayOf(act),
        ),
        says: standing.is === "superseded" ? small("screen.assistant.states-superseded") : null,
      }),
      ...rules.map(({ view }) => view),
    ),
    // A rule the reader may not see isn't among them, and only this tells that something is kept back.
    given.withheld && !norms.some(({ withheld }) => withheld) ? small("screen.assistant.states-withheld-act") : null,
    removedSaid(removed, (letter) => screenAddress(["app", "document", ":subject"], { subject: letter }), language),
  );
}
type Parts = ReadonlyMap<string, Reading<Part>>;
/** One part as it was read, `undefined` where it wasn't asked for. */
const partAt = <K extends Part["is"]>(parts: Parts, key: string, _is: K) =>
  parts.get(key) as Reading<Extract<Part, { readonly is: K }>> | undefined;

/** One rule with what is stated of it, in the same look whichever outcome that is, and with the days it counts the act by
 *  where the rules differ on them, which `apart` tells; and what of it went since. */
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
function ruleOf(
  norm: Beside,
  parts: Parts,
  standing: Determination["standing"],
  apart: { readonly act: Event | null } | null,
) {
  const key = keyOf(norm);
  const rule = partAt(parts, `rule ${key}`, "rule");
  const name = rule?.is === "read" ? called(rule.value.rule.norm.citation) : said("screen.assistant.a-rule");
  const removed = [...(norm.inForce?.removed ?? []), ...(norm.binds?.removed ?? [])];
  const view = row({
    key: `rule-${key}`,
    words: line(
      thing({ kind: "norm", id: norm.norm, name, card: [name] }),
      norm.portion === null ? null : called(String(norm.portion)),
      apart !== null && norm.dated?.days ? daysShown(norm.dated.days, apart.act) : null,
    ),
    says: outcomeOf(norm, standing),
  });
  return { view, removed };
}
/** Why a determination is undetermined whatever its rules read: what it rests on fell. A cause about a thing the reader may
 *  not see is told by nobody, so that something fell is said by itself. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
const fallenFor = (because: Extract<Determination["standing"], { readonly is: "undetermined" }>["because"]): View =>
  sentences(
    said("screen.assistant.states-fell"),
    ...[...new Set(because)].map((why) => said(codeWord("determinations", why))),
  );

/** What the evidence shows of one rule: its outcome in a word or two, and beneath it the whole of what Civicsmith says,
 *  which alone tells what it rests on and what is missing; or that nothing is stated, and why. Something of it that the
 *  reader isn't told is said to be withheld. All outcomes look alike, and undetermined as it does everywhere. While the
 *  determination itself is undetermined nothing is stated by it, so what the documents show then isn't said here. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
// canon:j3jp1x — "Undetermined" is one component, rendered identically everywhere it appears
function outcomeOf({ reads, shows, says, withheld }: Beside, standing: Determination["standing"]): View {
  const more = withheld ? small("screen.assistant.states-withheld") : null;
  if (standing.is === "undetermined") return layout("stack", undetermined(fallenFor(standing.because)), more);
  const none = "none" in shows ? shows.none : null;
  if (none === "withheld") return gap("withheld");
  const outcome =
    reads === null
      ? layout(
          "small",
          sentences(
            said("screen.assistant.states-none"),
            none === null ? null : together(said(codeWord("norm-answers", none)), called(".")),
          ),
        )
      : reads === "undetermined"
        ? undetermined(said("screen.assistant.states-unsettled"))
        : strong(said(codeWord("rule-questions", reads)));
  return layout("stack", outcome, says === null ? null : layout("small", called(says)), more);
}
