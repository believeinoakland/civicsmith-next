// Standard: a rule the team's record holds, what it asks for and of whom, and whether it was in force on a day; and,
// where none is named, every rule held, those proposed, and entering one.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { HeldProposal, NormRead, NormsProposal, PartTaken } from "@civicsmith/substrate-norm-binding";
import type { Norm, Relation } from "@civicsmith/substrate-norms";
import {
  type Address,
  type Ask,
  act,
  called,
  day,
  explained,
  field,
  fold,
  gap,
  heading,
  layout,
  link,
  look,
  machineWork,
  moment,
  origin,
  type Phrase,
  paragraph,
  press,
  type Reading,
  type RemovedFrom,
  row,
  type Screen,
  said,
  searchBox,
  section,
  setAside,
  state,
  strong,
  subsection,
  taken,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { lookForLaw, lookForSource, lookForWhom } from "./choosing.ts";
import { askStated, editionSays } from "./edition-says.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  after,
  askHeld,
  askWordsOf,
  atTimes,
  bundled,
  dateOf,
  dateShown,
  ELSEWHERE,
  entityNamed,
  fromUntil,
  gapless,
  gradeOf,
  inLine,
  isOnePlace,
  isProject,
  LABELS,
  labelIn,
  menu,
  menuAtOnce,
  type Named,
  type Names,
  named,
  namedWith,
  namesFrom,
  note,
  pager,
  passageNamed,
  placed,
  placeZone,
  proceedingAt,
  removedSaid,
  settingAside,
  standardAt,
  type Turned,
  wordFor,
  wordsSaid,
} from "./parts.ts";
import { actsBeside, askActs } from "./standard-acts.ts";
import {
  adopted,
  benchmark,
  entering,
  imposed,
  leavesOpen,
  related,
  stillInForce,
  takingUp,
  takingUpOpen,
} from "./standard-forms.ts";
import { apartFrom } from "./standard-outside.ts";
import {
  askNorm,
  asWithdrawal,
  BEGUN,
  type Beside,
  type Bundled,
  type Cited,
  citations,
  citedIn,
  eventNamed,
  isKind,
  issuerSaid,
  KINDS,
  type LawKey,
  type Memory,
  normIn,
  type Proposed,
  provision,
  type Reads,
  type Relations,
  recordedBy,
  type SourceKey,
  type StandardView,
  sent,
  type Taking,
  type WhomKey,
} from "./standard-page.ts";
import { askRelations, kindsOf, linkSaid } from "./standard-parts.ts";
import { enteringProvision, overridesOn, provisionsWithdrawn, withdrawingSays } from "./standard-provisions.ts";
import { citedByTarget, targetTold } from "./standard-target.ts";
import { askEventsOf } from "./timeline-page.ts";
import { withdrawnBehind } from "./timeline-withdrawn.ts";

const SOURCES: readonly SourceKey[] = [
  "through",
  "adopt",
  "impose",
  "relate",
  "declare",
  "rely",
  "outside",
  "portion",
  "metric",
  "limit",
  "definition",
];
/** Those looked for in the documents named alone. */
const WITHIN: readonly SourceKey[] = ["portion", "metric", "limit", "definition"];
const WHOM: readonly WhomKey[] = [
  ...(["adopt", "impose", "benchmark", "issuer", "proceeding", "rely", "outside", "override"] as const),
];
const LAW_KEYS: readonly LawKey[] = ["adopt", "impose", "relate", "supersedes", "override"];
const LISTED = 50;
/** The most passages of its text whose words are read out, and of what its provisions require. */
const PASSAGES = 3;
const REQUIRED = 12;

// ---- what is asked ----

/** The event by which a version was enacted, where one is recorded. */
const enactedBy = ({ basis }: Norm): readonly string[] =>
  basis !== null && "enactment" in basis && "event" in basis.enactment ? [basis.enactment.event] : [];
/** The events that tell when a rule is in force, and for whom. */
const eventsBehind = ({ norm, overrides, whom: { adoptions } }: NormRead): readonly string[] => [
  ...enactedBy(norm),
  ...adoptions
    .filter(({ withdrawn }) => withdrawn === null)
    .flatMap(({ act: by, from }) => [...("event" in by ? [by.event] : []), ...("event" in from ? [from.event] : [])]),
  ...[norm.period.start, norm.period.end].flatMap((bound) => ("event" in bound ? [bound.event] : [])),
  ...overrides.flatMap(({ until }) => ("event" in until ? [until.event] : [])),
];
/** A rule with the names of what it names; which of the events that it goes by were withdrawn; and of what had reversed or
 *  amended one of them, and was withdrawn, each event once. */
const askNamed = (norm: string): Ask<NonNullable<Reads["read"]>> =>
  taken(askTold(norm), ({ beside, given, names }) => ({
    given,
    names,
    withdrawn: beside.flatMap((one) =>
      one.is === "read" && one.value.withdrawn !== null && names.event(one.value.event) === "unseen"
        ? [one.value.withdrawn]
        : [],
    ),
    undone: [
      ...new Map(
        beside.flatMap((one) =>
          one.is === "read" ? one.value.undone.map((by) => [by.was.id as string, by] as const) : [],
        ),
      ).values(),
    ],
  }));
/** What a rule names, for their names. */
const askTold = (norm: string) =>
  namedWith(
    askNorm(norm),
    (read) => {
      const { portions, withdrawnPortions = [], forces, overrides, whom, knownThrough } = read;
      const { issuer, held, period, copy, detail } = read.norm;
      const { adoptions, impositions, benchmarks, commitments, reliances, outside } = whom;
      const under = Array.isArray(commitments) ? commitments : [];
      const bounds = [period.start, period.end];
      const own = detailOf(detail);
      return {
        entities: [
          ...("entity" in issuer ? [issuer.entity] : []),
          ...(own.madeIn?.proceeding === undefined ? [] : [own.madeIn.proceeding]),
          ...[...adoptions, ...impositions, ...benchmarks, ...reliances, ...outside].map(({ body }) => body),
          ...outside.flatMap(({ of }) => ("allOf" in of ? [of.allOf] : [])),
          ...forces.flatMap(({ detail }) => holderOf(detail) ?? []),
          ...under.flatMap(({ contract, party }) => [contract, ...(party === null ? [] : [party])]),
        ],
        events: [
          ...enactedBy(read.norm),
          ...adoptions.flatMap(({ act: by, from }) => [
            ...("event" in by ? [by.event] : []),
            ...("event" in from ? [from.event] : []),
          ]),
          ...bounds.flatMap((bound) => ("event" in bound ? [bound.event] : [])),
          ...reliances.flatMap(({ decision }) => decision ?? []),
          ...overrides.flatMap(({ until }) => ("event" in until ? [until.event] : [])),
        ],
        documents: [
          ...knownThrough.map(({ source }) => source.document),
          ...citedByTarget(detail),
          ...(held.state === "text" ? held.text : []).map(({ document }) => document),
          ...(held.state === "cited" && held.citedBy !== null ? [held.citedBy.document] : []),
          ...(held.state === "not_found"
            ? [...held.search.places, held.search.answer].flatMap((place) =>
                typeof place === "string" || place === null ? [] : [place.document],
              )
            : []),
          ...[
            ...copy.saysOfItself,
            ...[copy.currentThrough, own.editionDate ?? null].flatMap((one) => (one === null ? [] : [one.cites])),
            ...[...portions, ...withdrawnPortions].flatMap(({ passage, requires }) => [passage, ...requires]),
          ].map(({ document }) => document),
          ...[...forces, ...overrides, ...adoptions, ...impositions, ...under, ...reliances, ...outside].map(
            ({ cites }) => cites.document,
          ),
        ],
      };
    },
    (read) =>
      [...new Set(eventsBehind(read))].map((event) =>
        taken(look(OPS.eventPutRight, { event }), ({ withdrawn, undone }) => ({ event, withdrawn, undone })),
      ),
  );
/** The other rules that whom it binds rests on, and those it replaces or is replaced by. */
const askCited = (norm: string): Ask<Cited> =>
  bundled(askNorm(norm), ({ norm: { supersedes, supersededBy }, overrides, whom }) =>
    citations([
      ...overrides.map(({ by }) => by.norm),
      ...whom.adoptions.flatMap(({ act: by }) => ("norm" in by ? [by.norm] : [])),
      ...whom.impositions.map(({ by }) => by.norm),
      ...[supersedes, supersededBy].filter((one) => one !== null),
    ]),
  );
/** Another rule with the provisions it lists, and the documents that these are in. */
const askParts = (norm: string): Ask<Named<NormRead>> =>
  named(askNorm(norm), ({ portions }) => ({ documents: portions.map(({ passage }) => passage.document) }));
/** Whether it was in force on a day, with what the answer names: the versions, another rule, and the event of a bound. */
const askInForce = (norm: string, path: string, date: string): Ask<NonNullable<Reads["inForce"]>> =>
  bundled(look(OPS.inForceAt, { norm, instrument: null, path: path === "" ? null : path, date }), ({ reason }) => ({
    ...citations([
      ...("versionsCover" in reason ? reason.versionsCover : []),
      ...("noVersionDecides" in reason ? reason.noVersionDecides : []),
      ...("overriddenBy" in reason ? [reason.overriddenBy.norm] : []),
    ]),
    ...askHeld([
      ...("eventUndated" in reason ? [reason.eventUndated] : []),
      ...("takenBackBy" in reason ? [reason.takenBackBy] : []),
      ...("covered" in reason
        ? [reason.covered.start, reason.covered.end].flatMap((bound) => ("event" in bound ? [bound.event] : []))
        : []),
    ]),
  }));
/** The project whose proposals are listed, empty for none: the one chosen here, or else the one that the address names. */
const listedFor = ({ subject }: Address, { project }: Pick<Memory, "project">): string =>
  project ?? (subject !== null && isProject(subject) ? subject : "");
/** The most of those set aside that are listed at a time. */
const SET_ASIDE = 10;
/** What was proposed for a project, or for none, with the rules, bodies, documents and events that each names: what is
 *  open, or what members set aside. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
const askProposals = (project: string, turned: Turned, which: "open" | "set_aside"): Ask<Proposed> =>
  bundled(
    look(OPS.proposals, {
      project: project === "" ? null : project,
      state: which,
      after: after(turned),
      limit: which === "open" ? LISTED : SET_ASIDE,
    }),
    ({ items }) => besideThese(items),
  );
/** The one whose form stands open, by itself: that a page of them lacks it doesn't tell what became of it. */
const askTaking = (proposal: string): Ask<Taking> =>
  bundled(look(OPS.readProposal, { proposal }), (held) => besideThese([held]));
/** What proposals name, each asked for by its id. */
function besideThese(items: readonly HeldProposal[]): { readonly [K in keyof Beside]: Ask<Beside[K]> } {
  const all = items.map(({ proposal }) => namedIn(proposal));
  const entities = [...new Set(all.flatMap(({ entities: ids }) => ids))];
  return {
    ...citations(all.flatMap(({ norms }) => norms)),
    ...askHeld(all.flatMap(({ held }) => held)),
    ...(entities.length > 0 && { [LABELS]: look(OPS.labelsOf, { ids: entities }) as unknown as Ask<never> }),
  };
}
/** The ids that a proposal names: rules; entities; and documents and events. */
function namedIn(proposal: NormsProposal): {
  readonly norms: readonly string[];
  readonly entities: readonly string[];
  readonly held: readonly string[];
} {
  if ("norm" in proposal) {
    const { issuer, text } = proposal.norm;
    return {
      norms: [],
      entities: issuer !== null && "entity" in issuer ? [issuer.entity] : [],
      held: text.map(({ document }) => document),
    };
  }
  if ("force" in proposal) return { norms: [proposal.force.norm], entities: [], held: [proposal.force.cites.document] };
  if ("relation" in proposal) {
    const { from, to, cites, effective } = proposal.relation.write;
    const event = effective !== null && "event" in effective ? [effective.event] : [];
    return { norms: [from.norm, to.norm], entities: [], held: [cites.document, ...event] };
  }
  if ("adoption" in proposal) {
    const { norm, act: by, cites } = proposal.adoption;
    return {
      norms: [norm, ...("norm" in by ? [by.norm] : [])],
      entities: [],
      held: [cites.document, ...("event" in by ? [by.event] : [])],
    };
  }
  const { norm, body, by, cites } = proposal.imposition;
  return { norms: [norm, by.norm], entities: [body], held: [cites.document] };
}
const wordsKey = (nth: number): string => `words ${nth}`;
const requiredKey = (portion: string, nth: number): string => `required ${portion} ${nth}`;
/** The passages whose words are read out: the first of its text, and what the first of its provisions require. */
const readOut = ({ norm: { held }, portions }: NormRead): readonly (readonly [string, CitedPassage])[] => [
  ...(held.state === "text" ? held.text : [])
    .slice(0, PASSAGES)
    .map((passage, nth) => [wordsKey(nth), passage] as const),
  ...portions
    .flatMap(({ id, requires }) => requires.map((passage, nth) => [requiredKey(id, nth), passage] as const))
    .slice(0, REQUIRED),
];
/** The words of those passages. One that is a whole document is opened, and not read out here. */
const askWords = (norm: string): Ask<NonNullable<Reads["words"]>> =>
  bundled(askNorm(norm), (read) =>
    Object.fromEntries(
      readOut(read).flatMap(([key, { document, extent }]) =>
        extent.kind === "document" ? [] : [[key, askWordsOf({ document, extent })]],
      ),
    ),
  );

// ---- what it says ----

const holderOf = (detail: unknown): string | null =>
  typeof detail === "object" && detail !== null && "holder" in detail ? String(detail.holder) : null;
/** What a kind's layer holds of a rule: a standard's designation, edition and access; a decision's form and case. */
type Detail = {
  readonly designation?: string;
  readonly edition?: string;
  readonly editionDate?: { readonly date: string; readonly cites: CitedPassage } | null;
  readonly access?: "free" | "reading_room" | "paywalled" | null;
  readonly form?: "decision" | "order" | "ruling";
  readonly madeIn?: { readonly proceeding?: string } | null;
};
const detailOf = (detail: unknown): Detail => (typeof detail === "object" && detail !== null ? (detail as Detail) : {});
/** A name within a sentence where it is known, and where it isn't, what is said in its place. */
const naming = (names: Names, id: string, known: (name: string) => View, untold: WordKey): View => {
  const name = labelIn(names, id);
  return name === null ? together(said(untold), gapless, entityNamed(names, id)) : known(name);
};
type Told = Named<NormRead>;
/** What stands at the head of it: what each of its provisions asks, how its text may be read, and what copy it is. */
// canon:qczjb6 — What members read of a norm
function atAGlance(told: Told): View {
  const { given, names } = told;
  const { norm, forces } = given;
  const { held, copy, notPublic, detail } = norm;
  const line = (key: string, words: ViewPart, ...beneath: readonly ViewPart[]): View =>
    row({ key, mark: withIcon("standard"), words, beneath: beneath.filter((one) => one !== null) });
  const own = detailOf(detail);
  const access = norm.kind === "standard" ? own.access : undefined;
  const { proceeding } = own.madeIn ?? {};
  return layout(
    "sheet",
    own.designation === undefined || own.edition === undefined
      ? null
      : line(
          "edition",
          inLine(
            called(own.designation),
            said({ key: "screen.standard.edition-is", values: { edition: own.edition } }),
          ),
          own.editionDate == null
            ? null
            : inLine(dateShown(own.editionDate.date), passageNamed(names, own.editionDate.cites)),
        ),
    own.form === undefined
      ? null
      : line(
          "form",
          strong(said(codeWord("judgments", own.form))),
          proceeding === undefined
            ? null
            : inLine(
                together(said("screen.standard.made-in"), gapless, entityNamed(names, proceeding)),
                link(proceedingAt(proceeding), said("screen.standard.the-case")),
              ),
        ),
    targetTold(told),
    ...forces
      .filter(({ withdrawn }) => withdrawn === null)
      .map(({ id, path, force, cites, detail: more, placeUndetermined }) => {
        const holder = holderOf(more);
        const word = codeWord("norms", force);
        return line(
          id,
          holder === null
            ? said(word)
            : naming(
                names,
                holder,
                (name) => said({ key: word, values: { holder: name } }),
                "screen.standard.discretion-of",
              ),
          inLine(called(path), passageNamed(names, placed(cites, placeUndetermined))),
          holder === null || typeof more !== "object" || more === null
            ? null
            : said(
                "criteria" in more && Array.isArray(more.criteria)
                  ? "screen.standard.criteria-stated"
                  : "screen.standard.criteria-none",
              ),
        );
      }),
    // canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
    access === undefined
      ? null
      : line(
          "access",
          access === null ? undetermined(said("screen.standard.access-none")) : said(codeWord("standards", access)),
        ),
    held.state === "text"
      ? line(
          "copy",
          copy.declared === "undetermined"
            ? undetermined(said("screen.standard.copy-untold"))
            : said(codeWord("norms", copy.declared)),
          copy.currentThrough === null
            ? null
            : inLine(
                together(said("screen.standard.current-through"), gapless, dateShown(copy.currentThrough.date)),
                passageNamed(names, placed(copy.currentThrough.cites, norm.placeUndetermined)),
              ),
          ...copy.saysOfItself.map((passage) =>
            together(
              said("screen.standard.copy-says"),
              gapless,
              passageNamed(names, placed(passage, norm.placeUndetermined)),
            ),
          ),
        )
      : line(
          "held",
          strong(said(codeWord("norms", held.state))),
          ...(held.state === "cited"
            ? [
                held.citedBy === null
                  ? gap("withheld")
                  : together(
                      said("screen.standard.cited-in"),
                      gapless,
                      passageNamed(names, placed(held.citedBy, norm.placeUndetermined)),
                    ),
              ]
            : [
                ...held.search.places.map((place) =>
                  together(
                    said("screen.standard.looked-in"),
                    gapless,
                    typeof place === "string" ? written(place) : passageNamed(names, place),
                  ),
                ),
                held.search.request === null
                  ? null
                  : together(said("screen.standard.asked-by"), gapless, written(held.search.request)),
                held.search.answer === null
                  ? null
                  : together(said("screen.standard.answered-in"), gapless, passageNamed(names, held.search.answer)),
              ]),
        ),
    notPublic === null
      ? null
      : line("not-public", strong(said("screen.standard.not-public")), said("screen.standard.not-public-says")),
  );
}
function wordsAt({ readings }: StandardView, key: string, passage: CitedPassage): ViewPart {
  const words = atTimes(readings.words);
  return wordsSaid(passage, words?.is === "read" ? words.value.more[key] : words);
}
/** Its own words, as they were read, and where they stand. */
function itsWords(view: StandardView, { given: { norm }, names }: Told): ViewPart {
  if (norm.held.state !== "text") return null;
  return layout(
    "stack",
    ...norm.held.text
      .slice(0, PASSAGES)
      .map((passage, nth) =>
        together(
          wordsAt(view, wordsKey(nth), passage),
          layout("small", passageNamed(names, placed(passage, norm.placeUndetermined))),
        ),
      ),
    norm.held.text.length > PASSAGES
      ? note({ key: "screen.standard.more-passages", values: { count: norm.held.text.length - PASSAGES } })
      : null,
    norm.passages.some(({ newerCapture }) => newerCapture === "held") ? note(codeWord("norms", "held")) : null,
  );
}

/** Whether two passages are one place, which is then named once. */
const isSamePlace = (one: CitedPassage, other: CitedPassage): boolean =>
  one.document === other.document && isOnePlace(one.extent, other.extent);
/** What each of its provisions requires, in the rule's own words. */
function provisionsOn(view: StandardView, { given, names }: Told): ViewPart {
  const { norm, portions } = given;
  const isText = norm.held.state === "text";
  if (portions.length === 0 && !isText) return null;
  const read = new Set(readOut(given).map(([key]) => key));
  return section(
    "screen.standard.provisions",
    together(
      portions.length === 0
        ? note("screen.standard.provisions-none")
        : layout(
            "sheet",
            ...portions.map(({ id, path, passage, requires, placeUndetermined }) =>
              row({
                key: id,
                mark: withIcon("standard"),
                words: strong(provision(path)),
                end: withdrawing(id),
                beneath: passageNamed(names, placed(passage, placeUndetermined)),
                says:
                  requires.length === 0
                    ? said("screen.standard.requires-none")
                    : layout(
                        "stack",
                        ...requires.map((one, nth) => {
                          const key = requiredKey(id, nth);
                          return together(
                            read.has(key) ? wordsAt(view, key, one) : null,
                            isSamePlace(one, passage)
                              ? null
                              : layout("small", passageNamed(names, placed(one, placeUndetermined))),
                          );
                        }),
                      ),
              }),
            ),
          ),
      withdrawingSays(given),
      provisionsWithdrawn({ given, names }),
      isText
        ? fold(`portion-${view.memory.made.portion}`, "screen.standard.record-portion", enteringProvision(view, norm))
        : null,
    ),
  );
}

type Bound = Norm["period"]["start"];
/** What went with a passage of a letter, of a rule itself or of when it was in force. */
const wentOf = ({ removed, period }: Norm): readonly RemovedFrom[] => [
  ...removed,
  ...[period.start, period.end].flatMap((bound) => (bound.stated ? [] : bound.removed)),
];
/** A bound as it is said; `null` where none is stated. One stated at an event that was lost to the member is no such bound: it
 *  reads as it did once that event was withdrawn, but leads to none. */
const boundSaid = (bound: Bound, names: Names): View | null => {
  if (!bound.stated) return bound.withdrawn === true ? said("screen.explore.an-event") : null;
  if ("date" in bound) return dateShown(dateOf(bound.date as never) ?? bound.date.value);
  return eventNamed(names, bound.event);
};
/** When it was in force: from when, and until when. An end that isn't stated is said to be so. */
const heldFor = ({ start, end }: Pick<Norm["period"], "start" | "end">, names: Names): View =>
  fromUntil(boundSaid(start, names), boundSaid(end, names));
// ---- in force on a day ----

/** Why it was in force, or wasn't, or can't be told. */
// canon:z17m3g — "In force on this date?" has four answers, each with its reason
export function whyInForce(
  { given: { answer, reason }, more }: NonNullable<Reads["inForce"]>,
  days: NormRead["knownThrough"],
  { memory: { path }, readings }: Pick<StandardView, "memory" | "readings">,
  { id, period }: Pick<Norm, "id" | "period">,
): View {
  const names = namesFrom(more);
  const each = (ids: readonly string[]): readonly View[] =>
    ids.map((id) => normIn({ is: "read", value: { more } }, id));
  const because = ((): View => {
    if ("covered" in reason) return together(said("screen.standard.covered"), gapless, heldFor(reason.covered, names));
    if ("knownThrough" in reason) {
      const known = days.find(({ id }) => id === reason.knownThrough);
      // It may be a record of another version, or one made since this rule was read.
      return known === undefined
        ? said("screen.standard.known-later")
        : together(said("screen.standard.known-through"), gapless, day(known.through));
    }
    if ("excludedBy" in reason)
      return said(reason.excludedBy === "start" ? "screen.standard.before-start" : "screen.standard.after-end");
    if ("overriddenBy" in reason)
      return together(
        said("screen.standard.overridden-by"),
        gapless,
        inLine(...each([reason.overriddenBy.norm]), provision(reason.overriddenBy.path)),
      );
    if ("boundNotStated" in reason && reason.lastKnown !== undefined)
      return together(said("screen.standard.last-known"), gapless, day(reason.lastKnown.on));
    if ("boundNotStated" in reason)
      return said(reason.boundNotStated === "start" ? "screen.standard.start-untold" : "screen.standard.end-untold");
    if ("eventUndated" in reason)
      return inLine(said("screen.standard.event-undated"), eventNamed(names, reason.eventUndated));
    if ("takenBackBy" in reason)
      return inLine(said("screen.standard.taken-back"), eventNamed(names, reason.takenBackBy));
    if ("movedBy" in reason) {
      const temporal = atTimes(readings.temporal);
      const came = temporal?.is === "read" ? temporal.value : null;
      const moved = came?.given.items.find(({ id }) => id === reason.movedBy);
      const place =
        moved === undefined || came === null
          ? said("screen.standard.moved-elsewhere")
          : together(said("screen.standard.moved-by"), gapless, normIn({ is: "read", value: came }, moved.from.norm));
      return inLine(
        place,
        provision(moved?.from.path ?? null),
        said("screen.standard.moved-text"),
        path === "" ? null : said("screen.standard.moved-provision"),
      );
    }
    if ("partChanged" in reason) {
      const temporal = atTimes(readings.temporal);
      const changed =
        temporal?.is === "read" ? temporal.value.given.items.find(({ id }) => id === reason.partChanged) : undefined;
      return inLine(
        said("screen.standard.part-changed"),
        changed === undefined || changed.to.path === null
          ? null
          : together(said("screen.standard.part-changed-on"), gapless, provision(changed.to.path)),
        said("screen.standard.part-text"),
      );
    }
    if ("versionsCover" in reason) return inLine(said("screen.standard.versions-cover"), ...each(reason.versionsCover));
    // One that goes by an event lost to the member, whose day can't be told, and no other version, is unsettled by that.
    if (
      "noVersionDecides" in reason &&
      reason.noVersionDecides.every((one) => one === id) &&
      [period.start, period.end].some((bound) => !bound.stated && bound.withdrawn === true)
    )
      return said("screen.standard.event-undated");
    if ("noVersionDecides" in reason)
      return inLine(said("screen.standard.no-version"), ...each(reason.noVersionDecides));
    if ("provisionWithdrawn" in reason) return said("screen.standard.provision-withdrawn");
    if ("textNotHeld" in reason) return said("screen.standard.text-not-held");
    return together(said("screen.standard.past-current"), gapless, dateShown(reason.pastCurrentThrough));
  })();
  return answer === "undetermined" ? undetermined(because) : because;
}

function onADay(view: StandardView, { given: { norm, portions, knownThrough } }: Told): View {
  const { memory, remember, readings } = view;
  const [name, part] = [`day-${memory.made.day}`, `day-of-${memory.made.day}`];
  return section(
    "screen.standard.in-force",
    together(
      field({ name, label: "screen.standard.day", help: "screen.standard.day-help", takes: "day" }),
      memory.dayless ? note("screen.standard.day-first") : null,
      // Only a provision is ever overridden, so it is asked of each by itself.
      portions.length === 0
        ? null
        : menu(
            part,
            "screen.standard.day-of",
            [...new Set(portions.map(({ path }) => path))].map((path) => ({
              value: path,
              words: together(provision(path)),
            })),
            "screen.standard.day-of-help",
          ),
      layout(
        "acts",
        press({
          key: "day",
          label: "screen.standard.check",
          means: "screen.standard.check-means",
          does: ({ typed, chosen }) =>
            remember({ day: typed(name), dayless: typed(name) === "", path: chosen(part) ?? "" }),
        }),
      ),
      memory.day === ""
        ? null
        : state(atTimes(readings.inForce) ?? { is: "waiting" }, (whole) => {
            const { given: told } = whole;
            return layout(
              "sheet",
              row({
                mark: withIcon("timeline"),
                words: together(
                  said("screen.standard.on-day"),
                  gapless,
                  day(memory.day),
                  memory.path === "" ? null : together(called(", "), provision(memory.path)),
                  called(": "),
                  strong(
                    said(
                      told.answer === "undetermined"
                        ? codeWord("norms", "undetermined")
                        : codeWord("norms.in-force-answer.answer", told.answer),
                    ),
                  ),
                ),
                beneath: [
                  whyInForce(whole, knownThrough, view, norm),
                  removedSaid(told.removed ?? [], view.liking.language),
                  told.version === null || told.version === norm.id
                    ? null
                    : link(standardAt(told.version), said("screen.standard.that-version")),
                ],
                end: "knownThrough" in told.reason ? withdrawing(told.reason.knownThrough) : null,
              }),
            );
          }),
    ),
    { means: "screen.standard.in-force-means" },
  );
}

/** The provision of a rule that says something of this one; or that which it is isn't recorded. */
// canon:8ghvb1 — Undetermined is a first-class answer
const sayingSo = (path: string | null): ViewPart => provision(path) ?? said("screen.standard.part-unsaid");

const withdrawing = (fact: string): View => act(OPS.withdrawNormFact, asWithdrawal(fact));

// ---- whom it binds ----

/** The kind of link by which a law takes a standard in. */
const TAKES_IN = "law_incorporates";
/** How much of a rule was taken in, in words. */
const takesSaid = (takes: PartTaken): View =>
  said(
    takes.whole
      ? "screen.standard.takes-all"
      : takes.path === null
        ? "screen.standard.takes-unknown"
        : { key: "screen.standard.takes-only", values: { path: takes.path } },
  );
/** How much of a standard a law takes in: the provision that the link runs to, else the whole only where its detail says so. */
const takenBy = ({ to, detail }: Pick<Relation, "to" | "detail">): PartTaken =>
  to.path === null && typeof detail === "object" && detail !== null && "whole" in detail && detail.whole === true
    ? { whole: true }
    : { whole: false, path: to.path };
/** Who has to follow it then, by how much of it that is. */
const boundBy = (takes: PartTaken): View =>
  said(
    takes.whole
      ? "screen.standard.taken-in-binds"
      : takes.path === null
        ? "screen.standard.taken-in-untold"
        : "screen.standard.taken-in-binds-part",
  );
/** Whom it binds, by what, and for whom it is a benchmark alone; what contracts commit to it stands apart. */
// canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
// canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
function whomItBinds(view: StandardView, { given: { norm, portions, whom, knownThrough }, names }: Told): View {
  const { memory, readings } = view;
  const cited = atTimes(readings.cited) as Reading<Bundled> | undefined;
  const { adoptions, impositions, benchmarks, commitments } = whom;
  const standing = <T extends { readonly withdrawn: unknown }>(all: readonly T[]): readonly T[] =>
    all.filter(({ withdrawn }) => withdrawn === null);
  const one = (id: string, words: View, says: ViewPart, by: string, at: string, reason: string): View =>
    row({
      key: id,
      mark: withIcon("standard"),
      words,
      end: act(OPS.withdrawBinding, asWithdrawal(id)),
      beneath: [says, recordedBy(by, at), written(reason)],
    });
  const known = [
    ...standing(adoptions).map((is) => {
      const { detail } = is;
      const more = typeof detail === "object" && detail !== null ? (detail as { edition?: string; mode?: string }) : {};
      const mode = more.mode === undefined ? null : wordFor("standards", more.mode);
      return one(
        is.id,
        together(
          said("screen.standard.adopted"),
          gapless,
          entityNamed(names, is.body),
          called(" · "),
          "norm" in is.act
            ? inLine(normIn(cited, is.act.norm), sayingSo(is.act.path ?? null))
            : "event" in is.act
              ? eventNamed(names, is.act.event)
              : null,
        ),
        inLine(
          more.edition === undefined
            ? null
            : said({ key: "screen.standard.edition-is", values: { edition: more.edition } }),
          takesSaid(is.takes),
          mode === null ? null : said(mode),
          "date" in is.from
            ? together(said("screen.standard.from"), gapless, dateShown(is.from.date))
            : "event" in is.from
              ? eventNamed(names, is.from.event)
              : null,
          passageNamed(names, placed(is.cites, is.placeUndetermined)),
        ),
        is.by,
        is.at,
        is.reason,
      );
    }),
    ...standing(impositions).map((is) =>
      one(
        is.id,
        together(
          said("screen.standard.imposed"),
          gapless,
          entityNamed(names, is.body),
          called(" · "),
          inLine(normIn(cited, is.by.norm), sayingSo(is.by.path)),
        ),
        inLine(takesSaid(is.takes), passageNamed(names, placed(is.cites, is.placeUndetermined))),
        is.author,
        is.at,
        is.reason,
      ),
    ),
    ...standing(benchmarks).map((is) =>
      one(
        is.id,
        naming(
          names,
          is.body,
          (body) => said({ key: codeWord("norms", "benchmark"), values: { body } }),
          "screen.standard.benchmark-for",
        ),
        said("screen.standard.benchmark-declared"),
        is.by,
        is.at,
        is.reason,
      ),
    ),
  ];
  const under = Array.isArray(commitments) ? commitments : null;
  const { made } = memory;
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  const issued = "entity" in norm.issuer ? norm.issuer.entity : null;
  // What holds for a body holds for its parts: by its issue but of a standard, by its adoption of any, and nothing decided.
  const isDecided = norm.kind === "court" || norm.kind === "agency";
  // Only where a body makes a rule does its issue bind it: a decision binds those it names, and a standard who takes it up.
  const isStandard = norm.kind === "standard";
  const isMade = issued !== null && !isDecided && !isStandard;
  const { proceeding } = detailOf(norm.detail).madeIn ?? {};
  const isAdopted = !isDecided && standing(adoptions).length > 0;
  const links = atTimes(readings.referential);
  const takenIn =
    links?.is === "read"
      ? links.value.given.items.filter(
          ({ kind, to, withdrawn }) => kind === TAKES_IN && to.norm === norm.id && withdrawn === null,
        )
      : [];
  const byItself = [
    issued === null
      ? null
      : row({
          key: "issued",
          mark: withIcon("standard"),
          words: together(said("screen.standard.issued-by"), gapless, entityNamed(names, issued)),
          beneath: isDecided
            ? null
            : said(isStandard ? "screen.standard.issued-standard" : "screen.standard.issued-binds"),
        }),
    ...(links?.is === "read" ? takenIn : []).map(({ id, from, to, detail }) =>
      row({
        key: `taken-in ${id}`,
        mark: withIcon("standard"),
        words: together(
          said("screen.standard.taken-in"),
          gapless,
          inLine(
            normIn({ is: "read", value: links?.is === "read" ? links.value : { more: {} } }, from.norm),
            sayingSo(from.path),
          ),
        ),
        beneath: [takesSaid(takenBy({ to, detail })), boundBy(takenBy({ to, detail }))],
      }),
    ),
  ].filter((one) => one !== null);
  return section(
    "screen.standard.whom",
    together(
      note("screen.standard.whom-says"),
      removedSaid(
        [...whom.adoptionsRemoved, ...whom.impositionsRemoved, ...whom.commitmentsRemoved],
        view.liking.language,
      ),
      known.length + byItself.length === 0 ? null : layout("sheet", ...byItself, ...known),
      isMade || isAdopted ? note(isMade ? "screen.standard.binds-parts" : "screen.standard.binds-parts-adopted") : null,
      isDecided ? note("screen.standard.decided-binds") : null,
      isDecided && proceeding !== undefined
        ? layout(
            "note",
            said("screen.standard.decided-case"),
            gapless,
            link(proceedingAt(proceeding), said("screen.standard.the-case")),
          )
        : null,
      // That a law takes it in is a link, read apart: until it is read, nobody can say that nothing binds.
      links === undefined || links.is === "waiting"
        ? note("screen.shell.loading")
        : links.is !== "read"
          ? note("screen.standard.taken-in-unread")
          : isDecided || known.length + takenIn.length > 0
            ? null
            : note(isMade ? "screen.standard.whom-none-else" : "screen.standard.whom-none"),
      under === null
        ? note("screen.standard.commitments-unread")
        : under.length === 0
          ? null
          : together(
              note("screen.standard.commitments"),
              layout(
                "sheet",
                ...under.map(({ contract, clause, party, cites }, nth) =>
                  row({
                    key: `under ${nth}`,
                    mark: withIcon("document"),
                    words: inLine(entityNamed(names, contract), called(clause.path)),
                    beneath: [
                      party === null ? said("screen.standard.party-none") : entityNamed(names, party),
                      passageNamed(names, cites),
                    ],
                  }),
                ),
              ),
            ),
      standing(knownThrough).length > 0
        ? layout(
            "sheet",
            ...standing(knownThrough).map((is) =>
              one(
                is.id,
                together(said("screen.standard.known-through"), gapless, day(is.through)),
                inLine(said(codeWord("norms", is.as)), passageNamed(names, placed(is.source, is.placeUndetermined))),
                is.by,
                is.at,
                is.reason,
              ),
            ),
          )
        : norm.held.state === "text" &&
            norm.period.start.stated &&
            !norm.period.end.stated &&
            !norm.period.end.withdrawn
          ? note("screen.standard.no-end-says")
          : null,
      // A form's fields begin anew once it was sent, and so does what holds it.
      norm.held.state === "text"
        ? fold(`through-${made.through}`, "screen.standard.record-through", stillInForce(view, norm.id))
        : null,
      fold(`adopt-${made.adopt}`, "screen.standard.record-adoption", adopted(view, norm, portions)),
      fold(`impose-${made.impose}`, "screen.standard.record-imposition", imposed(view, norm.id, portions)),
      fold(`benchmark-${made.benchmark}`, "screen.standard.record-benchmark", benchmark(view, norm.id)),
    ),
  );
}

// ---- how it stands to others ----

/** What a later entry is to the one it replaces, as its member said, and what each is told as on the other's page. */
// canon:qczjb6 — What members read of a norm
const toldAs = (later: Pick<Norm, "corrects"> | null): "correction" | "later" | "unsaid" =>
  later === null || later.corrects === null ? "unsaid" : later.corrects ? "correction" : "later";
const REPLACES = {
  correction: "screen.standard.corrects",
  later: "screen.standard.follows",
  unsaid: "screen.standard.replaces",
} as const;
const REPLACED = {
  correction: "screen.standard.corrected-by",
  later: "screen.standard.followed-by",
  unsaid: "screen.standard.replaced-by",
} as const;

/** How it stands to other rules, each named by its citation, and the versions of it. */
function relationsOn(view: StandardView, whole: Told): View {
  const { norm, portions } = whole.given;
  const { readings, memory, remember } = view;
  const cited = atTimes(readings.cited) as Reading<Bundled> | undefined;
  const { temporal, referential, court } = {
    temporal: atTimes(readings.temporal),
    referential: atTimes(readings.referential),
    court: atTimes(readings.court),
  };
  const versions = atTimes(readings.versions);
  const all = versions?.is === "read" ? versions.value.more.all : (versions ?? { is: "waiting" });
  /** One set of links under its own name, since no two are ever one list; nothing where it holds none. */
  // canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
  const linesOf = (
    label: WordKey,
    reading: Reading<Relations> | undefined,
    pages: "turnedTemporal" | "turnedReferential" | "turnedCourt",
  ): ViewPart =>
    reading?.is === "read" && reading.value.given.items.length === 0 && memory[pages].length === 0
      ? null
      : subsection(
          label,
          state(reading ?? { is: "waiting" }, (came) => {
            const names = namesFrom(came.more);
            const end = (one: Relation["from"]): View =>
              inLine(
                one.norm === norm.id
                  ? strong(said("screen.standard.this-rule"))
                  : normIn({ is: "read", value: came }, one.norm),
                provision(one.path),
              );
            return together(
              layout(
                "sheet",
                ...came.given.items.map((one) =>
                  row({
                    key: one.id,
                    mark: withIcon("connection"),
                    words: linkSaid(one.kind, end(one.from), end(one.to)),
                    end: withdrawing(one.id),
                    // canon:hn20wy — A temporal relation cites the amending passage with its effective date or enactment event; a referential one cites the referring passage
                    beneath: [
                      effectiveSaid(one.effective, names),
                      passageNamed(names, placed(one.cites, one.placeUndetermined)),
                      gradeOf(one.grade),
                      recordedBy(one.by, one.at),
                      explained(one.reason),
                    ],
                  }),
                ),
              ),
              pager(pages, memory[pages], came.given.next, (turned) => remember({ [pages]: turned })),
            );
          }),
        );
  return section(
    "screen.standard.relations",
    together(
      norm.supersedes === null ? null : together(said(REPLACES[toldAs(norm)]), gapless, normIn(cited, norm.supersedes)),
      norm.supersededBy === null
        ? null
        : together(
            said(REPLACED[toldAs(citedIn(cited, norm.supersededBy))]),
            gapless,
            normIn(cited, norm.supersededBy),
          ),
      all?.is === "read" && all.value.length > 1
        ? layout(
            "sheet",
            ...all.value
              .filter(({ id }) => id !== norm.id)
              .map((one) =>
                row({
                  key: one.id,
                  mark: withIcon("changed"),
                  words: link(standardAt(one.id), called(one.citation)),
                  end: said("screen.standard.version"),
                }),
              ),
          )
        : all === undefined
          ? note("screen.standard.versions-untold")
          : all.is === "waiting"
            ? note("screen.shell.loading")
            : all.is === "read"
              ? null
              : note("screen.standard.versions-unread"),
      linesOf("screen.standard.relations-temporal", temporal, "turnedTemporal"),
      linesOf("screen.standard.relations-referential", referential, "turnedReferential"),
      // canon:zkmsah — The member links a decision to the provision it interprets; each citation shows "verified" or "not verified"
      linesOf("screen.standard.relations-court", court, "turnedCourt"),
      memory.turnedTemporal.length + memory.turnedReferential.length + memory.turnedCourt.length === 0 &&
        [temporal, referential, court].every((one) => one?.is === "read" && one.value.given.items.length === 0)
        ? note("screen.standard.relations-none")
        : null,
      fold(`relate-${memory.made.relate}`, "screen.standard.relate", related(view, norm, portions)),
      overridesOn(view, whole),
    ),
  );
}

const effectiveSaid = (effective: Relation["effective"], names: Names): ViewPart =>
  effective === null
    ? null
    : together(
        said("screen.standard.from"),
        gapless,
        "date" in effective ? dateShown(effective.date) : eventNamed(names, effective.event),
      );

// ---- the list ----

/** What a proposal would have the record hold: of which rule, body and passage, so that a member decides on what is
 *  shown. */
// canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
function proposalSaid({ proposal, placeUndetermined }: HeldProposal, more: Bundled["more"]): View {
  const names = namesFrom(more);
  const rule = ({ norm, path = null }: { readonly norm: string; readonly path?: string | null }): View =>
    inLine(normIn({ is: "read", value: { more } }, norm), provision(path));
  const passage = (cites: CitedPassage): View => passageNamed(names, placed(cites, placeUndetermined));
  if ("norm" in proposal) {
    const { citation, kind, issuer, text } = proposal.norm;
    return inLine(
      strong(called(citation)),
      kind === null ? null : said(KINDS[kind]),
      issuer === null ? null : issuerSaid({ issuer }, names),
      ...text.map(passage),
    );
  }
  if ("force" in proposal) {
    const { force, cites } = proposal.force;
    return inLine(
      rule(proposal.force),
      force === "discretionary" ? said("screen.standard.discretion") : said(codeWord("norms", force)),
      passage(cites),
    );
  }
  if ("relation" in proposal) {
    const { kind, from, to, cites, effective, detail } = proposal.relation.write;
    return inLine(
      linkSaid(kind, rule(from), rule(to)),
      kind === TAKES_IN ? takesSaid(takenBy({ to, detail })) : null,
      effectiveSaid(effective, names),
      passage(cites),
    );
  }
  if ("adoption" in proposal) {
    const { norm, act: by, cites } = proposal.adoption;
    return inLine(
      rule({ norm }),
      together(
        said("screen.standard.adopted-through"),
        gapless,
        "norm" in by ? rule({ norm: by.norm }) : eventNamed(names, by.event),
      ),
      passage(cites),
    );
  }
  const { norm, body, by, cites } = proposal.imposition;
  return inLine(
    rule({ norm }),
    together(said("screen.standard.imposed"), gapless, entityNamed(names, body)),
    rule(by),
    passage(cites),
  );
}

const whyOf = ({ proposal }: HeldProposal): string => Object.values(proposal)[0]?.why ?? "";
/** What is remembered once the form that takes a proposal up closes, with nothing chosen or written in it. */
function closed(memory: Memory): Memory {
  const emptied = { ...memory, ...sent(memory, "declare") };
  return { ...emptied, ...sent(emptied, "adopt"), proposal: "" };
}
/** The view with the open form forgotten where its proposal can be taken up no more: it was taken up, or is as unknown to
 *  the member now. The program's answer about that one alone says so; while it is waited for or can't be read, the form
 *  stays. A list read before then offers it no more: its way to the form would lead nowhere. Drawing remembers nothing,
 *  so what is forgotten here is remembered with whatever the member does next. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
function withoutGone(view: StandardView): StandardView {
  const open = atTimes(view.readings.taking);
  const isGone =
    open?.is === "read"
      ? open.value.given.taken !== null
      : open?.is === "refused" && open.refusal.code === "proposal_unknown";
  if (!isGone) return view;
  const without = (which: "proposals" | "proposalsAside"): Partial<StandardView["readings"]> => {
    const read = atTimes(view.readings[which]);
    if (read?.is !== "read") return {};
    const { given, more } = read.value;
    const items = given.items.filter(({ id, taken }) => id !== view.memory.proposal || taken !== null);
    return { [which]: { is: "read", value: { given: { ...given, items }, more } } };
  };
  const memory = closed(view.memory);
  return {
    ...view,
    readings: { ...view.readings, ...without("proposals"), ...without("proposalsAside") },
    memory,
    remember: (some) => view.remember({ ...memory, ...some }),
  };
}
/** Those set aside, with the one whose form stands open where a member set it aside and it is on another page of them. */
function asideRead({ readings, memory }: StandardView): Reading<Proposed> {
  const read: Reading<Proposed> = atTimes(readings.proposalsAside) ?? { is: "waiting" };
  const open = atTimes(readings.taking);
  if (read.is !== "read" || open?.is !== "read") return read;
  const [{ given, more }, one] = [read.value, open.value.given];
  if (memory.proposal !== one.id || one.setAside === null || given.items.some(({ id }) => id === one.id)) return read;
  return { is: "read", value: { given: { ...given, items: [...given.items, one] }, more } };
}
/** The act that takes a proposal up; or, where it leaves something open, the way to the form in which that is given. */
function takingUpHere({ memory, remember }: StandardView, { id, proposal }: HeldProposal): View {
  if (!leavesOpen(proposal))
    return act(OPS.acceptNormsProposal, {
      key: `take-${id}`,
      label: "screen.standard.adopt-proposed",
      args: ({ reason }) => ({ proposal: id, taken: { uptake: "as_proposed" }, declaration: null, reason }) as never,
    });
  const norm = "norm" in proposal ? proposal.norm : null;
  return press({
    key: `adopt-${id}`,
    label: "screen.standard.adopt-proposed",
    means: "screen.standard.adopt-means",
    does: () =>
      remember(
        memory.proposal === id
          ? closed(memory)
          : {
              ...closed(memory),
              proposal: id,
              kind: norm?.kind ?? "",
              // Nobody can hold it as a rule without its text: the proposal's, or what the member names.
              held: norm === null ? "" : "text",
            },
      ),
  });
}
/** That form, where it stands open. */
function takingUpForm(view: StandardView, { id, proposal }: HeldProposal, more: Bundled["more"]): ViewPart {
  if (view.memory.proposal !== id || "relation" in proposal) return null;
  return section(
    "screen.standard.adopt-proposed",
    "norm" in proposal
      ? takingUp(view, id, proposal.norm)
      : takingUpOpen(
          view,
          id,
          proposal,
          "adoption" in proposal ? (more[proposal.adoption.norm] as Reading<Norm> | undefined) : undefined,
        ),
  );
}
function proposedRow(view: StandardView, held: HeldProposal, more: Bundled["more"]): View {
  const { memory, remember } = view;
  const { id, by, machine } = held;
  const what = together(
    paragraph(together(said("screen.standard.proposal"), gapless, proposalSaid(held, more))),
    explained(whyOf(held)),
    gapless,
    said("screen.standard.not-yet"),
  );
  const acts = [
    layout("acts", takingUpHere(view, held)),
    !view.offers(OPS.setAsideNormsProposal)
      ? null
      : settingAside(id, (reasonIn) =>
          act(OPS.setAsideNormsProposal, {
            key: id,
            tone: "quiet",
            reason: "own",
            args: (given) => ({ proposal: id, reason: reasonIn(given) }),
            // Its own form goes with it. What is written in any other stays.
            then: () => {
              if (memory.proposal === id) remember(closed(memory));
            },
          }),
        ),
  ];
  return together(
    machine ? machineWork(called(by), what, ...acts) : layout("box", what, called(" · "), called(by), ...acts),
    takingUpForm(view, held, more),
  );
}

/** Those that members set aside, apart, each to be taken up as an open one is; `null` for none. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function asideHere(view: StandardView, read: Reading<Proposed>): View | null {
  const { memory, remember } = view;
  const { given, more } = read.is === "read" ? read.value : { given: { items: [], next: null }, more: {} };
  const open = atTimes(view.readings.taking);
  const ways = pager("proposed-aside", memory.turnedAside, given.next, (turnedAside) =>
    remember({ ...closed(memory), turnedAside }),
  );
  return setAside(
    "proposed",
    given.items.map((held) => {
      const { id, by, machine, at, setAside: aside, taken } = held;
      // What the one whose form stands open names was asked with it: the page beside may not hold it.
      const besides = open?.is === "read" && open.value.given.id === id ? open.value.more : more;
      return {
        key: id,
        ...(machine && { mark: origin({ by: "machine" }) }),
        words: proposalSaid(held, besides),
        by: aside === null ? null : { who: called(aside.by), at: aside.at },
        reason: aside?.reason ?? null,
        says: layout(
          "stack",
          explained(whyOf(held)),
          layout(
            "small",
            inLine(together(said("screen.power.proposed-on"), gapless, moment(at)), machine ? null : called(by)),
          ),
          taken === null ? said("screen.standard.not-yet") : null,
        ),
        ...(taken !== null && { taken: { by: called(taken.by), at: taken.at } }),
        act: layout("stack", layout("acts", takingUpHere(view, held)), takingUpForm(view, held, besides)),
      };
    }),
    {
      rest:
        read.is === "refused" || read.is === "unreached"
          ? state(read, () => null)
          : ways === null
            ? null
            : layout("stack", layout("small", said("screen.shell.aside-more")), ways),
    },
  );
}

/** What was proposed, each as a proposal and never as a rule, and at the foot what was set aside of it. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
function proposedOn(view: StandardView): ViewPart {
  const { address, readings, memory, remember } = view;
  const proposals = atTimes(readings.proposals);
  const asides = asideRead(view);
  const apart = new Set<string>(asides.is === "read" ? asides.value.given.items.map(({ id }) => id) : []);
  const isNoneAside = asides.is === "read" && apart.size === 0 && memory.turnedAside.length === 0;
  const projects = atTimes(readings.projects);
  const mine = projects?.is === "read" ? projects.value.filter(({ position }) => SEES.includes(position)) : [];
  if (
    projects?.is === "read" &&
    mine.length === 0 &&
    proposals?.is === "read" &&
    proposals.value.given.items.length === 0 &&
    memory.turnedProposals.length === 0 &&
    (asides.is === "waiting" || isNoneAside)
  )
    return null;
  return section(
    "screen.standard.proposed",
    together(
      projects?.is === "refused" || projects?.is === "unreached" ? note("screen.standard.projects-unread") : null,
      mine.length === 0
        ? null
        : menuAtOnce(
            "proposed-for",
            "screen.standard.proposed-for",
            [
              { value: "", words: said("screen.standard.proposed-for-none") },
              ...mine.map(({ project, name }) => ({ value: project, words: called(name) })),
            ],
            listedFor(address, memory),
            (project) => remember({ ...sent(memory, "declare"), project, turnedProposals: [], turnedAside: [] }),
          ),
      state(
        proposals ?? { is: "waiting" },
        ({ given: { items, next }, more }) =>
          together(
            ...items.filter(({ id }) => !apart.has(id)).map((held) => proposedRow(view, held, more)),
            pager("proposals", memory.turnedProposals, next, (turnedProposals) =>
              remember({ ...sent(memory, "declare"), turnedProposals }),
            ),
          ),
        {
          none: ({ given: { items } }) => items.length === 0 && memory.turnedProposals.length === 0,
          // Never above one that was set aside, to which a project's list leads.
          empty:
            asides.is === "waiting"
              ? note("screen.shell.loading")
              : isNoneAside
                ? note("screen.standard.proposed-none")
                : together(),
        },
      ),
      // Not lost with the open ones where those can't be read.
      asideHere(view, asides),
    ),
  );
}
/** The places in a project from which it is seen in full. */
const SEES: readonly ProjectStanding["position"][] = ["joined", "owner"];

function listed(view: StandardView): View {
  const { readings, memory, remember } = view;
  return together(
    heading("screen.standard.purpose", "screen.standard.list-title", said("screen.standard.says")),
    searchBox(
      { name: "words", label: "screen.standard.law-words" },
      press({
        key: "look",
        label: "screen.subject.look",
        means: "screen.subject.look-means",
        icon: "search",
        tone: "primary",
        does: ({ typed }) => remember({ words: typed("words").trim(), turned: [] }),
      }),
    ),
    menuAtOnce(
      "listed",
      "screen.standard.kind-shown",
      [
        { value: "", words: said("screen.standard.kind-all") },
        ...Object.entries(KINDS).map(([value, words]) => ({ value, words: said(words) })),
      ],
      memory.listed,
      (value) => remember({ listed: value, turned: [] }),
    ),
    state(
      atTimes(readings.list) ?? { is: "waiting" },
      ({ given: { items, next }, names }) =>
        together(
          layout(
            "sheet",
            ...items.map((norm) =>
              row({
                key: norm.id,
                mark: withIcon("standard"),
                words: strong(link(standardAt(norm.id), called(norm.citation))),
                end: said(KINDS[norm.kind]),
                beneath: [
                  issuerSaid(norm, names),
                  norm.held.state === "text" ? null : said(codeWord("norms", norm.held.state)),
                  removedSaid(norm.removed, view.liking.language),
                ],
              }),
            ),
          ),
          pager("norms", memory.turned, next, (turned) => remember({ turned })),
        ),
      {
        none: ({ given: { items } }) => items.length === 0 && memory.turned.length === 0,
        empty: note(
          memory.words === "" && memory.listed === "" ? "screen.standard.list-none" : "screen.standard.law-none",
        ),
      },
    ),
    proposedOn(view),
    // One form for a rule stands open at a time, since both keep what is chosen in one place.
    memory.proposal === "" ? section("screen.standard.new", entering(view)) : null,
  );
}

// canon:pex8b5 — Standard
export const standard: Screen<Reads, Memory> = {
  id: "standard",
  at: AT.standard,
  frame: "working",
  title: "screen.standard.title",
  place: "projects",
  opens: ["norm"],
  memory: BEGUN,
  asks: (address, memory, _me, _beside, now) => {
    const { subject } = address;
    const { source, whom, law, turned, words, listed: kind, held, adoptedBy, within } = memory;
    const events = adoptedBy === "event" ? whom.adopt.chosen : null;
    return {
      ...(subject === null || isProject(subject)
        ? {
            list: named(
              look(OPS.normsIn, {
                kind: isKind(kind) ? kind : null,
                instrument: null,
                path: null,
                citation: words === "" ? null : words,
                at: null,
                after: after(turned),
                limit: LISTED,
              }),
              ({ items }) => ({ entities: items.flatMap(({ issuer }) => ("entity" in issuer ? [issuer.entity] : [])) }),
            ),
            proposals: askProposals(listedFor(address, memory), memory.turnedProposals, "open"),
            proposalsAside: askProposals(listedFor(address, memory), memory.turnedAside, "set_aside"),
            ...(memory.proposal !== "" && { taking: askTaking(memory.proposal) }),
            projects: look(OPS.ownProjects, {}),
            ...(held === "text" && { zone: placeZone(now) }),
          }
        : {
            read: askNamed(subject),
            stated: askStated([subject]),
            words: askWords(subject),
            cited: askCited(subject),
            acts: askActs(subject, memory.turnedActs),
            temporal: askRelations(subject, "temporal", memory.turnedTemporal),
            referential: askRelations(subject, "referential", memory.turnedReferential),
            court: askRelations(subject, "court_link", memory.turnedCourt),
            versions: bundled(askNorm(subject), ({ norm: { instrument } }) =>
              "key" in instrument ? { all: look(OPS.versionsOf, { instrument: instrument.key }) } : {},
            ),
            ...(memory.day !== "" && {
              inForce: askInForce(subject, memory.path, memory.day),
            }),
          }),
      ...(events !== null && { events: askEventsOf(events.id) }),
      ...(whom.override.chosen !== null && { ends: askEventsOf(whom.override.chosen.id) }),
      ...(whom.rely.chosen !== null && {
        decisions: askEventsOf(whom.rely.chosen.id, after(memory.turnedDecisions[whom.rely.chosen.id] ?? [])),
      }),
      ...Object.fromEntries(
        SOURCES.flatMap((key) =>
          source[key].words === "" || source[key].chosen !== null
            ? []
            : [[`source-${key}`, lookForSource(source[key].words, WITHIN.includes(key) ? within : null)]],
        ),
      ),
      ...Object.fromEntries(
        WHOM.flatMap((key) =>
          whom[key].words === "" || whom[key].chosen !== null
            ? []
            : [[`whom-${key}`, lookForWhom(whom[key].words, kindsOf(key), now)]],
        ),
      ),
      ...Object.fromEntries(
        LAW_KEYS.flatMap((key) =>
          law[key].words === "" || law[key].chosen !== null ? [] : [[`law-${key}`, lookForLaw(law[key].words)]],
        ),
      ),
      // Which provisions each rule chosen lists, but of one that is only replaced.
      ...Object.fromEntries(
        LAW_KEYS.flatMap((key) => {
          const { chosen } = law[key];
          return chosen === null || key === "supersedes" ? [] : [[`parts-${key}`, askParts(chosen.id)]];
        }),
      ),
    } as ReturnType<Screen<Reads, Memory>["asks"]>;
  },
  named: ({ readings }) => {
    const read = atTimes(readings.read);
    return read?.is === "read" ? called(read.value.given.norm.citation) : null;
  },
  draw: (view) => {
    const { subject } = view.address;
    if (subject === null || isProject(subject)) return listed(withoutGone(view));
    const read = atTimes(view.readings.read) ?? { is: "waiting" };
    const told = read.is === "read" ? read.value : null;
    const norm = told?.given.norm ?? null;
    const kind: Phrase | null = norm === null ? null : KINDS[norm.kind];
    return together(
      heading(
        "screen.standard.purpose",
        norm === null || kind === null ? "screen.standard.title" : { thing: called(norm.citation), card: [said(kind)] },
        norm === null || told === null || kind === null
          ? null
          : inLine(
              said(kind),
              issuerSaid(norm, told.names),
              together(said("screen.standard.in-force-from"), gapless, heldFor(norm.period, told.names)),
            ),
      ),
      state(read, (whole) =>
        together(
          removedSaid(wentOf(whole.given.norm), view.liking.language),
          withdrawnBehind(whole.withdrawn ?? []),
          withdrawnBehind(whole.undone ?? [], "screen.standard.undone-withdrawn"),
          // Once, above all from which something of the rule is withdrawn.
          editionSays(atTimes(view.readings.stated), "rule"),
          atAGlance(whole),
          itsWords(view, whole),
          provisionsOn(view, whole),
          layout("note", said("screen.standard.why"), gapless, written(whole.given.norm.reason)),
          onADay(view, whole),
          whomItBinds(view, whole),
          apartFrom(view, whole),
          relationsOn(view, whole),
          actsBeside(view, whole.given.norm.id),
          layout("links", link(ELSEWHERE.standards, withIcon("standard", said("screen.standard.all")))),
        ),
      ),
    );
  },
};
