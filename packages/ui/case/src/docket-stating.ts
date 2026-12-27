// What a member states of something to be filed on a case's docket: the form, for something new, something sent, something
// suggested, or a filing stated anew; and what the op is given from it.

import { codeWord } from "@civicsmith/edge-words";
import type { CameNamed, FiledWhere, FilingKind, FilingStated, HomeDetailsPrinted } from "@civicsmith/slice-docket";
import {
  type Choice,
  called,
  day,
  field,
  type Given,
  layout,
  list,
  type Missing,
  moment,
  type Phrase,
  press,
  type Reading,
  said,
  searchBox,
  state,
  strong,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type DocketView, editionSaid, editionsIn, isFiling, statedIn } from "./docket-seen.ts";
import type { Answer } from "./ops.ts";
import { asked, choicesOf, line, missing, orNull, small, unreadSaid, valueIn, way } from "./parts.ts";

/** The bounds of what is written here (`DOCKET_TEXT_MAX` of `slice/docket`). */
const MOST = { reason: 2000, summary: 600, says: 2000, name: 200, origin: 500, note: 2000 } as const;
const KINDS = ["response", "statement", "reaction", "outcome", "disclosure"] as const satisfies readonly FilingKind[];
const WHO = ["subject", "holder", "other"] as const;
type Who = (typeof WHO)[number];
type Outcome = Extract<FilingStated, { kind: "outcome" }>["outcome"];

/** What is known already of what is stated: at which place of the screen; its case; the kind and the edition, where the
 *  member doesn't choose them; whether its document is chosen here; and the words that stand in the fields to begin
 *  with, which are what a filing states now, or what was suggested. */
export type Preset = {
  readonly at: string;
  readonly case: string;
  readonly kind?: FilingKind;
  readonly kinds?: readonly FilingKind[];
  readonly edition?: number;
  readonly picks: boolean;
  readonly starts?: Partial<Record<"name" | "received" | "origin" | "summary" | "says" | "on" | "note", string>>;
  /** Whether something the filing rests on is a document, where none is chosen here. */
  readonly rests?: boolean;
  /** Whether whoever files it has read already what its giver has to know. */
  readonly told?: boolean;
  /** Whether the summary that stands in its field is a machine's. */
  readonly machine?: boolean;
  /** The mark of the machine's draft that the words began as. */
  readonly drafted?: Extract<FilingStated, { kind: "outcome" }>["drafted"];
};

const chosenAt = ({ memory }: DocketView, { at }: Preset): Readonly<Partial<Record<string, string>>> =>
  memory.stating?.at === at ? memory.stating.chosen : {};
/** One of several to choose from, whose choice may bring more fields. */
function pick(
  view: DocketView,
  preset: Preset,
  what: string,
  given: { readonly label: Phrase; readonly help?: Phrase; readonly one: readonly Choice[]; readonly menu?: true },
): View {
  const chosen = chosenAt(view, preset);
  return field({
    name: `${preset.at}-${what}-${view.memory.done}`,
    label: given.label,
    ...(given.help !== undefined && { help: given.help }),
    takes: { one: given.one },
    choices: given.menu ? "menu" : "plain",
    atOnce: {
      stands: chosen[what] ?? "",
      choose: (value) => view.remember({ stating: { at: preset.at, chosen: { ...chosen, [what]: value } } }),
    },
  });
}
const nameOf = (view: DocketView, preset: Preset, what: string): string => `${preset.at}-${what}-${view.memory.done}`;
const words = (
  view: DocketView,
  preset: Preset,
  what: "name" | "origin" | "summary" | "says" | "note" | "reason",
  label: Phrase,
  help?: Phrase,
): View =>
  field({
    name: nameOf(view, preset, what),
    label,
    ...(help !== undefined && { help }),
    takes: what === "name" || what === "origin" ? "line" : "lines",
    most: MOST[what],
    ownWords: what !== "name" && what !== "origin",
    // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
    ...(what === "summary" && preset.machine === true && { draft: said("screen.case.began-machine") }),
    ...(what !== "reason" && preset.starts?.[what] !== undefined && { starts: preset.starts[what] }),
  });
const onDay = (view: DocketView, preset: Preset, what: "received" | "on", label: Phrase, help?: Phrase): View =>
  field({
    name: nameOf(view, preset, what),
    label,
    ...(help !== undefined && { help }),
    takes: "day",
    ...(preset.starts?.[what] !== undefined && { starts: preset.starts[what] }),
  });
const YES: readonly Choice[] = [
  { value: "yes", words: said("screen.docket.yes") },
  { value: "no", words: said("screen.docket.no") },
];

const kindIn = (view: DocketView, preset: Preset): FilingKind | null =>
  preset.kind ?? KINDS.find((one) => one === chosenAt(view, preset).kind) ?? null;
/** From whom a filing of a kind can be. */
const whoFor = (kind: FilingKind): readonly Who[] =>
  kind === "response" ? WHO : kind === "statement" ? ["subject", "holder"] : ["other"];
const whoIn = (view: DocketView, preset: Preset, kind: FilingKind): Who | null => {
  const all = whoFor(kind);
  return all.length === 1 ? (all[0] ?? null) : (all.find((one) => one === chosenAt(view, preset).who) ?? null);
};
const isOutside = (kind: FilingKind): boolean => kind === "response" || kind === "statement" || kind === "reaction";
/** Whether a response or a statement of theirs has to be on the public docket. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
const mustBeListed = (kind: FilingKind, who: Who | null): boolean => isOutside(kind) && who !== null && who !== "other";

// ---- the parts of the form ----

/** The document it rests on, found by its name. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
function document(view: DocketView, preset: Preset, kind: FilingKind): View {
  const { memory, readings, remember } = view;
  const of = nameOf(view, preset, "find");
  const found = asked(readings.found);
  const named = (one: Answer<"search">["documents"][number]): string =>
    one.name?.trim() || one.address || one.uncaptured || "";
  return layout(
    "stack",
    strong(said("screen.docket.document")),
    small(said(isOutside(kind) ? "screen.docket.document-help" : "screen.docket.document-optional")),
    searchBox(
      { name: of, label: "screen.docket.document" },
      press({
        key: of,
        label: "screen.document.find",
        means: "screen.document.find-means",
        icon: "search",
        does: ({ typed }) => remember({ looked: typed(of).trim(), document: null, unclear: null }),
      }),
    ),
    memory.looked === ""
      ? null
      : state(found, ({ documents }) => {
          const all = documents.map((one) => ({ id: String(one.document), name: named(one) }));
          return all.length === 0
            ? small(said("screen.document.none-found"))
            : field({
                name: `${of}-one`,
                label: "screen.document.choose-one",
                takes: {
                  one: all.map(({ id, name }) => ({
                    value: id,
                    words: name === "" ? said("screen.intake.no-name") : called(name),
                  })),
                },
                choices: "menu",
                atOnce: {
                  stands: memory.document?.id ?? "",
                  choose: (id) => remember({ document: all.find((one) => one.id === id) ?? null, unclear: null }),
                },
              });
        }),
    memory.document === null
      ? null
      : small(said("screen.document.chosen"), called(" "), called(memory.document.name || memory.document.id)),
    small(said("screen.docket.not-captured"), called(" "), layout("links", toAdd)),
  );
}
const toAdd = way("/app/add", "screen.docket.capture-first");

/** By which arrival a response came, once that had to be asked. */
// canon:37xj01 — Where a response may have come by several arrivals, the member who files it is asked which
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function whichArrival(view: DocketView, preset: Preset): View | null {
  if (view.memory.unclear === null) return null;
  return state(asked(view.readings.arrivals), ({ arrivals, whole }) =>
    layout(
      "stack",
      small(said("screen.docket.arrival-say")),
      field({
        name: nameOf(view, preset, "came"),
        label: "screen.docket.arrival",
        takes: {
          one: [
            ...arrivals.map((one, at) => ({
              value: String(at),
              words: line(
                moment(one.reached ?? one.at),
                one.reached === null ? said("screen.docket.arrival-reached-untold") : null,
                one.throughInbox ? said("screen.docket.arrival-inbox") : null,
                one.own ? said("screen.docket.arrival-own") : null,
                said(codeWord("docket", one.gave)),
              ),
            })),
            { value: "not_told", words: said(codeWord("docket", "not_told")) },
          ],
        },
        choices: "plain",
      }),
      whole ? null : small(said("screen.docket.arrival-more")),
    ),
  );
}
/** The arrival chosen, `null` where nothing was asked. */
export function cameGiven(view: DocketView, preset: Preset, { chosen }: Given): CameNamed | null | Missing {
  if (view.memory.unclear === null) return null;
  const which = chosen(nameOf(view, preset, "came"));
  if (which === null) return missing("screen.docket.arrival-needed");
  const one = valueIn(asked(view.readings.arrivals))?.arrivals[Number(which)];
  return which === "not_told" || one === undefined ? "not_told" : { of: one.of, at: one.at };
}

/** What whoever gives a response has to know before they give it, for the member who files it for them. */
// canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
function tellThem(view: DocketView): View {
  const its = subjectsRead(view);
  const told = valueIn(its)?.told ?? null;
  return layout(
    "note",
    said("screen.docket.tell-them"),
    told === null ? unreadSaid(its) : list(told.map((one) => said(codeWord("docket-inbox", one)))),
  );
}
/** Whom the edition names, and what whoever gives a response to it is told. */
function subjectsRead(view: DocketView): Reading<Answer<"subjectsOf">> {
  const [docket, filing] = [asked(view.readings.docket), asked(view.readings.filingTold)];
  const all = isFiling(view.address.subject) ? valueIn(filing)?.each : valueIn(docket)?.each;
  return all?.[0] ?? { is: "waiting" };
}
const subjects = (view: DocketView): readonly string[] => valueIn(subjectsRead(view))?.subjects ?? [];
const grants = (view: DocketView) =>
  isFiling(view.address.subject)
    ? (valueIn(asked(view.readings.filingGrants))?.each[0] ?? { is: "waiting" as const })
    : asked(view.readings.granted);

function fromOutside(view: DocketView, preset: Preset, kind: FilingKind): readonly (View | null)[] {
  const who = whoIn(view, preset, kind);
  const all = whoFor(kind);
  const given = grants(view);
  const holders = valueIn(given)?.items ?? [];
  const named = subjects(view);
  const where = chosenAt(view, preset).where;
  const must = mustBeListed(kind, who);
  const received = (valueIn(asked(view.readings.filed))?.given.items ?? []).filter(
    ({ stands }) => stands.is === "received",
  );
  return [
    kind === "response" && preset.told !== true ? tellThem(view) : null,
    all.length === 1
      ? null
      : pick(view, preset, "who", {
          label: "screen.docket.who",
          one: all.map((value) => ({ value, words: said(codeWord("docket-inbox", value)) })),
        }),
    who === "holder"
      ? together(
          holders.length === 0
            ? small(said(given.is === "read" ? "screen.docket.no-holder" : "screen.project.choices-unread"))
            : pick(view, preset, "grant", {
                label: "screen.docket.which-holder",
                menu: true,
                one: holders.map((one) => ({
                  value: String(one.grant),
                  words: line(
                    called(one.holder),
                    day(one.from),
                    one.ended === null ? null : together(said("screen.docket.until"), called(" "), day(one.ended.day)),
                  ),
                })),
              }),
          choicesOf([given, valueIn(given)?.next != null]).beside,
        )
      : words(view, preset, "name", "screen.docket.name", "screen.docket.from-help"),
    who === "subject" && named.length > 0
      ? small(said("screen.docket-public.named-here"), called(" "), called(named.join(", ")))
      : null,
    onDay(view, preset, "received", kind === "response" ? "screen.docket.received" : "screen.docket.made-public"),
    words(view, preset, "origin", "screen.docket.origin", "screen.docket.origin-help"),
    pick(view, preset, "contests", { label: "screen.docket.contests", one: YES }),
    pick(view, preset, "private", {
      label: "screen.docket.names-private",
      help: kind === "reaction" ? "screen.docket.names-private-reaction" : "screen.docket.names-private-help",
      one: YES,
    }),
    kind === "reaction"
      ? words(view, preset, "summary", "screen.docket.summary", "screen.docket.summary-help")
      : pick(view, preset, "home", {
          label: "screen.docket.home",
          one: (["none", "not_to_show"] as const).map((value) => ({
            value,
            words: said(codeWord("docket.home-details", value)),
          })),
        }),
    kind === "response" && received.length > 0
      ? pick(view, preset, "instead", {
          label: "screen.docket.in-place-of",
          help: "screen.docket.in-place-of-help",
          menu: true,
          one: [
            { value: "none", words: said("screen.docket.in-place-of-none") },
            ...received.map((one) => {
              const its = statedIn(one);
              return {
                value: one.filing as string,
                words:
                  its !== null && "from" in its ? line(called(its.from.name), day(its.received)) : called(one.filing),
              };
            }),
          ],
        })
      : null,
    pick(view, preset, "where", {
      label: "screen.docket.where",
      help: must ? "screen.docket.where-must" : "screen.docket.where-help",
      one: (must ? (["public", "both"] as const) : (["record_only", "public", "both"] as const)).map((value) => ({
        value,
        words: said(codeWord("docket", value)),
      })),
    }),
    where === "both" ? words(view, preset, "note", "screen.docket.note", "screen.docket.note-help") : null,
  ];
}

/** What a document of the team's own prints of where a person lives, by the member's reading. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const printedField = (view: DocketView, preset: Preset): View =>
  pick(view, preset, "printed", {
    label: "screen.docket.printed",
    help: "screen.docket.printed-help",
    one: (["none", "covered", "to_cover"] as const).map((value) => ({
      value,
      words: said(codeWord("docket.home-details-printed", value)),
    })),
  });
export const printedIn = (view: DocketView, preset: Preset): HomeDetailsPrinted | null => {
  const is = chosenAt(view, preset).printed;
  return is === "none" || is === "covered" || is === "to_cover" ? { is } : null;
};
export { document as documentField };

const hasDocument = (view: DocketView, preset: Preset): boolean =>
  preset.picks ? view.memory.document !== null : preset.rests === true;

function ofOurs(view: DocketView, preset: Preset, kind: "outcome" | "disclosure"): readonly (View | null)[] {
  return [
    kind === "outcome"
      ? pick(view, preset, "outcome", {
          label: "screen.docket.outcome",
          one: (["success", "harm_addressed", "cure"] as const satisfies readonly Outcome[]).map((value) => ({
            value,
            words: said(codeWord("public-docket", value)),
          })),
        })
      : null,
    kind === "outcome" ? onDay(view, preset, "on", "screen.docket.on") : null,
    words(view, preset, "says", "screen.docket.says", "screen.docket.says-help"),
    hasDocument(view, preset)
      ? together(
          words(view, preset, "origin", "screen.docket.origin", "screen.docket.origin-help"),
          printedField(view, preset),
        )
      : null,
  ];
}

/** The whole form but its reason and its act. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function statingForm(view: DocketView, preset: Preset): View {
  const kind = kindIn(view, preset);
  const all = preset.kinds ?? KINDS;
  return together(
    preset.kind !== undefined
      ? null
      : pick(view, preset, "kind", {
          label: "screen.docket.kind",
          one: all.map((value) => ({ value, words: said(codeWord("docket", value)) })),
        }),
    preset.edition !== undefined
      ? small(editionSaid(preset.edition))
      : pick(view, preset, "edition", {
          label: "screen.docket.edition",
          help: "screen.docket.edition-help",
          menu: true,
          one: editionsIn(view).map(({ edition, publishedAt }) => ({
            value: String(edition),
            words: line(editionSaid(edition), said("screen.published.published-on"), moment(publishedAt)),
          })),
        }),
    kind === null || !preset.picks ? null : document(view, preset, kind),
    ...(kind === null
      ? [small(said("screen.docket.kind-first"))]
      : kind === "outcome" || kind === "disclosure"
        ? ofOurs(view, preset, kind)
        : fromOutside(view, preset, kind)),
    kind === null ? null : words(view, preset, "reason", "screen.docket.why", "screen.docket.why-help"),
  );
}
// ---- what it comes to ----

/** What the member stated, as the op takes it, or what is missing. */
export function stated(view: DocketView, preset: Preset, given: Given): FilingStated | Missing {
  const chosen = chosenAt(view, preset);
  const kind = kindIn(view, preset);
  const typed = (what: string): string => given.typed(nameOf(view, preset, what)).trim();
  const edition = preset.edition ?? Number(chosen.edition ?? Number.NaN);
  if (kind === null) return missing("screen.docket.kind-needed");
  if (Number.isNaN(edition)) return missing("screen.docket.edition-needed");
  if (preset.picks && isOutside(kind) && view.memory.document === null) return missing("screen.docket.document-needed");
  const reason = typed("reason");
  const base = { case: preset.case, edition, reason } as Pick<FilingStated, "case" | "edition" | "reason">;
  const origin = orNull(typed("origin"));
  if (kind === "outcome" || kind === "disclosure") {
    const says = typed("says");
    const [outcome, on] = [chosen.outcome as Outcome | undefined, typed("on")];
    if (kind === "outcome" && outcome === undefined) return missing("screen.docket.outcome-needed");
    if (kind === "outcome" && on === "") return missing("screen.docket.on-needed");
    if (says === "") return missing("screen.docket.says-needed");
    if (reason === "") return missing("screen.docket.why-needed");
    const has = hasDocument(view, preset);
    const rest = {
      ...{ says, drafted: preset.drafted ?? null, origin: has ? origin : null },
      printed: has ? printedIn(view, preset) : null,
    };
    return kind === "outcome"
      ? { ...base, kind, outcome: outcome as Outcome, on, ...rest }
      : { ...base, kind, ...rest };
  }
  const who = whoIn(view, preset, kind);
  if (who === null) return missing("screen.docket.who-needed");
  const holder = valueIn(grants(view))?.items.find(({ grant }) => String(grant) === chosen.grant);
  const name = who === "holder" ? (holder?.holder ?? "") : typed("name");
  if (name === "") return missing(who === "holder" ? "screen.docket.holder-needed" : "screen.docket.from-needed");
  const received = typed("received");
  if (received === "") return missing("screen.docket.day-needed");
  if (chosen.contests === undefined) return missing("screen.docket.contests-needed");
  if (chosen.private === undefined) return missing("screen.docket.private-needed");
  if (kind !== "reaction" && chosen.home === undefined) return missing("screen.docket.home-needed");
  const { where } = chosen;
  if (where === undefined || (where === "record_only" && mustBeListed(kind, who)))
    return missing("screen.docket.where-needed");
  if (where === "both" && typed("note") === "") return missing("screen.docket.note-needed");
  if (reason === "") return missing("screen.docket.why-needed");
  const from = who === "holder" ? { who, name, grant: holder?.grant ?? 0 } : { who, name };
  const outside = {
    ...{ received, origin, contests: chosen.contests === "yes", namesPrivatePerson: chosen.private === "yes" },
    where: (where === "both" ? { on: where, note: typed("note") } : { on: where }) as FiledWhere,
  };
  if (kind === "reaction") {
    const summary = orNull(typed("summary"));
    return {
      ...{ ...base, ...outside, kind },
      from: { who: "other", name },
      summary: summary === null ? null : { words: summary, drafted: preset.drafted ?? null },
    };
  }
  const homeDetails = chosen.home === "none" ? "none" : "not_to_show";
  const inPlaceOf = chosen.instead === undefined || chosen.instead === "none" ? null : chosen.instead;
  return (
    kind === "response"
      ? { ...base, ...outside, kind, from, homeDetails, inPlaceOf }
      : { ...base, ...outside, kind, from, homeDetails }
  ) as FilingStated;
}

/** What a filing states now, as the choices and the words that its form begins with. */
export function beginsAs(states: FilingStated): {
  readonly chosen: Readonly<Partial<Record<string, string>>>;
  readonly starts: NonNullable<Preset["starts"]>;
} {
  const yes = (is: boolean): string => (is ? "yes" : "no");
  if (states.kind === "outcome" || states.kind === "disclosure")
    return {
      chosen: {
        ...(states.kind === "outcome" && { outcome: states.outcome }),
        ...(states.printed !== null && { printed: states.printed.is }),
      },
      starts: {
        says: states.says,
        ...(states.kind === "outcome" && { on: states.on }),
        ...(states.origin !== null && { origin: states.origin }),
      },
    };
  return {
    chosen: {
      ...{ who: states.from.who, contests: yes(states.contests), private: yes(states.namesPrivatePerson) },
      where: states.where.on,
      ...(states.from.who === "holder" && { grant: String(states.from.grant) }),
      ...("homeDetails" in states && { home: states.homeDetails }),
      ...(states.kind === "response" && states.inPlaceOf !== null && { instead: states.inPlaceOf }),
    },
    starts: {
      ...{ name: states.from.name, received: states.received },
      ...(states.origin !== null && { origin: states.origin }),
      ...(states.where.on === "both" && { note: states.where.note }),
      ...(states.kind === "reaction" && states.summary !== null && { summary: states.summary.words }),
    },
  };
}
