// Standard: a rule the team's record holds, what it asks for and of whom, and whether it was in force on a day; and,
// where none is named, every rule held, those proposed, and entering one.

import { codeWord } from "@civicsmith/edge-words";
import type { NormRead } from "@civicsmith/substrate-norm-binding";
import type { InForceAnswer, Norm, Relation } from "@civicsmith/substrate-norms";
import {
  type Ask,
  act,
  called,
  day,
  field,
  fold,
  gap,
  heading,
  layout,
  link,
  look,
  machineWork,
  moment,
  type Phrase,
  press,
  type Reading,
  row,
  type Screen,
  said,
  searchBox,
  section,
  state,
  strong,
  taken,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { lookForLaw, lookForSource, lookForWhom } from "./choosing.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  after,
  atTimes,
  bundled,
  dateOf,
  dateShown,
  ELSEWHERE,
  entityNamed,
  gapless,
  inLine,
  menuAtOnce,
  type Named,
  type Names,
  named,
  note,
  pager,
  passageNamed,
  placeZone,
  standardAt,
  timelineOf,
  wordFor,
} from "./parts.ts";
import { adopted, benchmark, entering, imposed, kindsOf, related, stillInForce, takingUp } from "./standard-forms.ts";
import {
  BEGUN,
  type Cited,
  isKind,
  issuerSaid,
  KINDS,
  type LawKey,
  type Memory,
  type Reads,
  type Relations,
  type SourceKey,
  type StandardView,
  sent,
  type WhomKey,
  type Words,
} from "./standard-page.ts";
import { askEventsOf, eventSaid } from "./timeline-page.ts";

const SOURCES: readonly SourceKey[] = ["through", "adopt", "impose", "relate", "declare"];
const WHOM: readonly WhomKey[] = ["adopt", "impose", "benchmark", "issuer", "proceeding"];
const LAW_KEYS: readonly LawKey[] = ["adopt", "impose", "relate", "supersedes"];
const LISTED = 50;
const RELATED = 100;
/** The most passages of its text whose words are read out. */
const PASSAGES = 3;

// ---- what is asked ----

const askNorm = (norm: string): Ask<NormRead> => look(OPS.readNorm, { norm });
const isEvent = (id: string): boolean => id.startsWith("EVT-");
/** What a rule names, for their names. */
const askNamed = (norm: string): Ask<Named<NormRead>> =>
  named(askNorm(norm), ({ norm: { issuer, held, period }, forces, whom }) => {
    const { adoptions, impositions, benchmarks, commitments } = whom;
    const under = Array.isArray(commitments) ? commitments : [];
    const bounds = [period.start, period.end];
    return {
      entities: [
        ...("entity" in issuer ? [issuer.entity] : []),
        ...[...adoptions, ...impositions, ...benchmarks].map(({ body }) => body),
        ...forces.flatMap(({ detail }) => holderOf(detail) ?? []),
        ...under.flatMap(({ contract, party }) => [contract, ...(party === null ? [] : [party])]),
      ],
      events: [
        ...adoptions.flatMap(({ act: by, from }) => [
          ...("event" in by ? [by.event] : []),
          ...("event" in from ? [from.event] : []),
        ]),
        ...bounds.flatMap((bound) => ("event" in bound ? [bound.event] : [])),
      ],
      documents: [
        ...(held.state === "text" ? held.text : []).map(({ document }) => document),
        ...(held.state === "cited" && held.citedBy !== null ? [held.citedBy.document] : []),
        ...(held.state === "not_found"
          ? held.search.places.flatMap((place) => (typeof place === "string" ? [] : [place.document]))
          : []),
        ...[...forces, ...adoptions, ...impositions, ...under].map(({ cites }) => cites.document),
      ],
    };
  });
/** The other rules that whom it binds rests on, and those it replaces or is replaced by. */
const askCited = (norm: string): Ask<Cited> =>
  bundled(askNorm(norm), ({ norm: { supersedes, supersededBy }, whom }) =>
    citations([
      ...whom.adoptions.flatMap(({ act: by }) => ("norm" in by ? [by.norm] : [])),
      ...whom.impositions.map(({ by }) => by.norm),
      ...[supersedes, supersededBy].filter((one) => one !== null),
    ]),
  );
const citations = (ids: readonly string[]): Readonly<Record<string, Ask<Norm>>> =>
  Object.fromEntries([...new Set(ids)].map((id) => [id, taken(askNorm(id), ({ norm }) => norm)]));
const otherEnd = ({ from, to }: Relation, norm: string): string => (from.norm === norm ? to.norm : from.norm);
const askRelations = (norm: string, set: "temporal" | "referential"): Ask<Relations> =>
  bundled(
    look(OPS.normRelationsOf, { norm, set, side: "both", withdrawn: false, after: null, limit: RELATED }),
    ({ items }) => citations(items.map((one) => otherEnd(one, norm))),
  );
const wordsKey = (nth: number): string => `words ${nth}`;
/** The words of the first passages of its text. One that is a whole document is opened, and not read out here. */
const askWords = (norm: string): Ask<NonNullable<Reads["words"]>> =>
  bundled(askNorm(norm), ({ norm: { held } }) =>
    Object.fromEntries(
      (held.state === "text" ? held.text : []).slice(0, PASSAGES).flatMap(({ document, extent }, nth) =>
        extent.kind === "document"
          ? []
          : [
              [
                wordsKey(nth),
                taken(
                  look(OPS.readText, { document, from: { place: extent as never }, limit: 1 }),
                  ({ items }): Words => ({
                    items,
                  }),
                ),
              ],
            ],
      ),
    ),
  );

// ---- what it says ----

const holderOf = (detail: unknown): string | null =>
  typeof detail === "object" && detail !== null && "holder" in detail ? String(detail.holder) : null;
const normIn = (cited: Reading<Bundled> | undefined, id: string): View => {
  const one = cited?.is === "read" ? cited.value.more[id] : cited;
  return one?.is === "read" && "citation" in one.value
    ? link(standardAt(id), called(one.value.citation))
    : link(standardAt(id), said("screen.standard.another"));
};
type Bundled = { readonly more: Readonly<Record<string, Reading<Norm>>> };

type Told = Named<NormRead>;
/** What stands at the head of it: what each of its provisions asks, how its text may be read, and what copy it is. */
// canon:qczjb6 — What members read of a norm
function atAGlance({ given: { norm, forces }, names }: Told): View {
  const { held, copy, notPublic, detail } = norm;
  const line = (key: string, words: ViewPart, ...beneath: readonly ViewPart[]): View =>
    row({ key, mark: withIcon("standard"), words, beneath: beneath.filter((one) => one !== null) });
  const access =
    norm.kind === "standard" && typeof detail === "object" && detail !== null && "access" in detail
      ? (detail.access as "free" | "reading_room" | "paywalled" | null)
      : undefined;
  return layout(
    "sheet",
    ...forces
      .filter(({ withdrawn }) => withdrawn === null)
      .map(({ id, path, force, cites, detail: more }) => {
        const holder = holderOf(more);
        const word = codeWord("norms", force);
        return line(
          id,
          holder === null ? said(word) : said({ key: word, values: { holder: labelOf(names, holder) } }),
          inLine(called(path), passageNamed(names, cites)),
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
        )
      : line(
          "held",
          strong(said(codeWord("norms", held.state))),
          ...(held.state === "cited"
            ? [
                held.citedBy === null
                  ? gap("withheld")
                  : together(said("screen.standard.cited-in"), gapless, passageNamed(names, held.citedBy)),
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
              ]),
        ),
    notPublic === null
      ? null
      : line("not-public", strong(said("screen.standard.not-public")), said("screen.standard.not-public-says")),
  );
}
const labelOf = (names: Names, id: string): string => {
  const known = names.entity(id);
  return typeof known === "string" || known === null ? "…" : known.label;
};

/** Its own words, as they were read, and where they stand. */
function itsWords({ readings }: StandardView, { given: { norm }, names }: Told): ViewPart {
  if (norm.held.state !== "text") return null;
  const words = atTimes(readings.words);
  return layout(
    "stack",
    ...norm.held.text.slice(0, PASSAGES).map((passage, nth) => {
      const one = words?.is === "read" ? words.value.more[wordsKey(nth)] : undefined;
      const units = one?.is === "read" ? one.value.items : [];
      return together(
        ...units.map(({ text }) => layout("passage", written(text))),
        layout("small", passageNamed(names, passage)),
      );
    }),
    norm.held.text.length > PASSAGES
      ? note({ key: "screen.standard.more-passages", values: { count: norm.held.text.length - PASSAGES } })
      : null,
    norm.passages.some(({ newerCapture }) => newerCapture === "held") ? note(codeWord("norms", "held")) : null,
  );
}

type Bound = Norm["period"]["start"];
/** When it was in force: from when, and until when. An end that isn't stated is said to be so. */
const boundSaid = (bound: Bound, names: Names, which: "start" | "end"): View => {
  if (!bound.stated) return said(which === "start" ? "screen.subject.no-start" : "screen.subject.no-end");
  if ("date" in bound) return dateShown(dateOf(bound.date as never) ?? bound.date.value);
  const event = names.event(bound.event);
  return link(
    timelineOf([bound.event]),
    typeof event === "string" ? said("screen.explore.an-event") : eventSaid({ event, names }),
  );
};

// ---- in force on a day ----

/** Why it was in force, or wasn't, or can't be told. */
// canon:z17m3g — "In force on this date?" has four answers, each with its reason
function whyInForce({ answer, reason }: InForceAnswer, names: Names, known: Memory["known"]): View {
  const because = ((): View => {
    if ("covered" in reason)
      return inLine(
        together(said("screen.standard.began"), gapless, boundSaid(reason.covered.start, names, "start")),
        boundSaid(reason.covered.end, names, "end"),
      );
    if ("knownThrough" in reason)
      return known?.id === reason.knownThrough
        ? together(said("screen.standard.known-through"), gapless, day(known.through))
        : said("screen.standard.known-later");
    if ("excludedBy" in reason)
      return said(reason.excludedBy === "start" ? "screen.standard.before-start" : "screen.standard.after-end");
    if ("overriddenBy" in reason)
      return together(
        said("screen.standard.overridden-by"),
        gapless,
        link(standardAt(reason.overriddenBy.norm), said("screen.standard.another")),
      );
    if ("boundNotStated" in reason)
      return said(reason.boundNotStated === "start" ? "screen.standard.start-untold" : "screen.standard.end-untold");
    if ("eventUndated" in reason) return said("screen.standard.event-undated");
    if ("versionsCover" in reason) return said("screen.standard.versions-cover");
    if ("noVersionDecides" in reason) return said("screen.standard.no-version");
    if ("textNotHeld" in reason) return said("screen.standard.text-not-held");
    return together(said("screen.standard.past-current"), gapless, dateShown(reason.pastCurrentThrough));
  })();
  return answer === "undetermined" ? undetermined(because) : because;
}

function onADay(view: StandardView, { given: { norm }, names }: Told): View {
  const { memory, remember, readings } = view;
  const name = `day-${memory.made.day}`;
  return section(
    "screen.standard.in-force",
    together(
      field({ name, label: "screen.standard.day", help: "screen.standard.day-help", takes: "day" }),
      layout(
        "acts",
        press({
          key: "day",
          label: "screen.standard.check",
          means: "screen.standard.check-means",
          does: ({ typed }) => remember({ day: typed(name) }),
        }),
      ),
      memory.day === ""
        ? null
        : state(atTimes(readings.inForce) ?? { is: "waiting" }, (told) =>
            layout(
              "sheet",
              row({
                mark: withIcon("timeline"),
                words: together(
                  said("screen.standard.on-day"),
                  gapless,
                  day(memory.day),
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
                  whyInForce(told, names, memory.known),
                  told.version === null || told.version === norm.id
                    ? null
                    : link(standardAt(told.version), said("screen.standard.that-version")),
                ],
                // The record it rests on is known here by its id alone, which is what taking it back asks for.
                end: "knownThrough" in told.reason ? withdrawing(told.reason.knownThrough) : null,
              }),
            ),
          ),
    ),
    { means: "screen.standard.in-force-means" },
  );
}

const withdrawing = (fact: string): View =>
  act(OPS.withdrawNormFact, {
    key: fact,
    label: "screen.standard.withdraw",
    tone: "quiet",
    args: ({ reason }) => ({ fact, reason }),
  });

// ---- whom it binds ----

const recordedBy = (by: string, at: string): View =>
  together(said({ key: "screen.standard.recorded-by", values: { member: by } }), gapless, moment(at));

/** Whom it binds, by what, and for whom it is a benchmark alone; what contracts commit to it stands apart. */
// canon:t780te — Every norm's read lists whom it binds: each adoption, each imposition and each benchmark declaration
// canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
function whomItBinds(view: StandardView, { given: { norm, whom }, names }: Told): View {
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
      end: withdrawing(id),
      beneath: [says, recordedBy(by, at), written(reason)],
    });
  const eventIn = (id: string): View => {
    const event = names.event(id);
    return link(
      timelineOf([id]),
      typeof event === "string" ? said("screen.explore.an-event") : eventSaid({ event, names }),
    );
  };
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
          "norm" in is.act ? normIn(cited, is.act.norm) : eventIn(is.act.event),
        ),
        inLine(
          more.edition === undefined
            ? null
            : said({ key: "screen.standard.edition-is", values: { edition: more.edition } }),
          mode === null ? null : said(mode),
          "date" in is.from
            ? together(said("screen.standard.from"), gapless, dateShown(is.from.date))
            : eventIn(is.from.event),
          passageNamed(names, is.cites),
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
          normIn(cited, is.by.norm),
        ),
        passageNamed(names, is.cites),
        is.author,
        is.at,
        is.reason,
      ),
    ),
    ...standing(benchmarks).map((is) =>
      one(
        is.id,
        together(said({ key: codeWord("norms", "benchmark"), values: { body: labelOf(names, is.body) } })),
        null,
        is.by,
        is.at,
        is.reason,
      ),
    ),
  ];
  const under = Array.isArray(commitments) ? commitments : null;
  const { made } = memory;
  return section(
    "screen.standard.whom",
    together(
      note("screen.standard.whom-says"),
      known.length === 0 ? note("screen.standard.whom-none") : layout("sheet", ...known),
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
      memory.known !== null
        ? layout(
            "sheet",
            row({
              mark: withIcon("timeline"),
              words: together(said("screen.standard.known-through"), gapless, day(memory.known.through)),
              end: withdrawing(memory.known.id),
              beneath: said(codeWord("norms", memory.known.as)),
            }),
          )
        : norm.held.state === "text" && norm.period.start.stated && !norm.period.end.stated
          ? note("screen.standard.no-end-says")
          : null,
      // A form's fields begin anew once it was sent, and so does what holds it.
      norm.held.state === "text"
        ? fold(`through-${made.through}`, "screen.standard.record-through", stillInForce(view, norm.id))
        : null,
      fold(`adopt-${made.adopt}`, "screen.standard.record-adoption", adopted(view, norm)),
      fold(`impose-${made.impose}`, "screen.standard.record-imposition", imposed(view, norm.id)),
      fold(`benchmark-${made.benchmark}`, "screen.standard.record-benchmark", benchmark(view, norm.id)),
    ),
  );
}

// ---- how it stands to others ----

/** How it stands to other rules, each named by its citation, and the versions of it. */
function relationsOn(view: StandardView, { given: { norm } }: Told): View {
  const { readings, memory } = view;
  const cited = atTimes(readings.cited) as Reading<Bundled> | undefined;
  const [temporal, referential] = [atTimes(readings.temporal), atTimes(readings.referential)];
  const versions = atTimes(readings.versions);
  const all = versions?.is === "read" ? versions.value.more.all : versions;
  const linesOf = (reading: Reading<Relations> | undefined): View =>
    state(
      reading ?? { is: "waiting" },
      (came) =>
        together(
          layout(
            "sheet",
            ...came.given.items.map((one) => {
              // The kind carries its family before it: `law_amends`, `court_interprets`.
              const [family, name] = [one.kind.split("_")[0], one.kind.slice(one.kind.indexOf("_") + 1)];
              const word = wordFor(family === "court" ? "judgments" : "norms", name) ?? "screen.standard.relates";
              const other = normIn({ is: "read", value: came }, otherEnd(one, norm.id));
              const own = strong(said("screen.standard.this-rule"));
              const verb = together(gapless, said(word), called(": "));
              return row({
                key: one.id,
                mark: withIcon("connection"),
                words: one.from.norm === norm.id ? together(own, verb, other) : together(other, verb, own),
                end: withdrawing(one.id),
                beneath: [
                  one.effective === null || !("date" in one.effective) ? null : dateShown(one.effective.date),
                  written(one.reason),
                ],
              });
            }),
          ),
          came.given.next === null ? null : note("screen.standard.relations-more"),
        ),
      { none: ({ given: { items } }) => items.length === 0, empty: together(null) },
    );
  return section(
    "screen.standard.relations",
    together(
      norm.supersedes === null
        ? null
        : together(said("screen.standard.replaces"), gapless, normIn(cited, norm.supersedes)),
      norm.supersededBy === null
        ? null
        : together(said("screen.standard.replaced-by"), gapless, normIn(cited, norm.supersededBy)),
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
        : null,
      linesOf(temporal),
      linesOf(referential),
      [temporal, referential].every((one) => one?.is === "read" && one.value.given.items.length === 0)
        ? note("screen.standard.relations-none")
        : null,
      fold(`relate-${memory.made.relate}`, "screen.standard.relate", related(view, norm)),
    ),
  );
}

// ---- the list ----

/** What was proposed, each as a proposal and never as a rule. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
function proposedOn(view: StandardView): ViewPart {
  const { readings, memory, remember } = view;
  const proposals = atTimes(readings.proposals);
  if (proposals?.is === "read" && proposals.value.items.length === 0) return null;
  return section(
    "screen.standard.proposed",
    state(proposals ?? { is: "waiting" }, ({ items, next }) =>
      together(
        ...items.map(({ id, proposal, by, machine }) => {
          const norm = "norm" in proposal ? proposal.norm : null;
          const why = Object.values(proposal)[0]?.why ?? "";
          const what = together(
            said("screen.standard.proposal"),
            gapless,
            norm === null ? said("screen.standard.proposal-other") : strong(called(norm.citation)),
            gapless,
            written(why),
            gapless,
            said("screen.standard.not-yet"),
          );
          const acts = layout(
            "acts",
            norm === null
              ? null
              : press({
                  key: `adopt-${id}`,
                  label: "screen.standard.adopt-proposed",
                  means: "screen.standard.adopt-means",
                  does: () =>
                    remember({
                      ...sent(memory, "declare"),
                      proposal: memory.proposal === id ? "" : id,
                      kind: norm.kind ?? "",
                    }),
                }),
            act(OPS.setAsideNormsProposal, {
              key: id,
              tone: "quiet",
              reason: "none",
              args: () => ({ proposal: id, reason: null }),
            }),
          );
          return together(
            machine ? machineWork(called(by), what, acts) : layout("box", what, called(" · "), called(by), acts),
            memory.proposal === id && norm !== null
              ? section("screen.standard.adopt-proposed", takingUp(view, id, norm.citation))
              : null,
          );
        }),
        next === null ? null : note("screen.standard.proposals-more"),
      ),
    ),
  );
}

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
  asks: ({ subject }, memory, _me, _beside, now) => {
    const { source, whom, law, turned, words, listed: kind, held, adoptedBy } = memory;
    const events = adoptedBy === "event" ? whom.adopt.chosen : null;
    return {
      ...(subject === null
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
            proposals: look(OPS.proposals, { project: null, state: "open", after: null, limit: LISTED }),
            ...(held === "text" && { zone: placeZone(now) }),
          }
        : {
            read: askNamed(subject),
            words: askWords(subject),
            cited: askCited(subject),
            temporal: askRelations(subject, "temporal"),
            referential: askRelations(subject, "referential"),
            versions: bundled(askNorm(subject), ({ norm: { instrument } }) =>
              "key" in instrument ? { all: look(OPS.versionsOf, { instrument: instrument.key }) } : {},
            ),
            ...(memory.day !== "" && {
              inForce: look(OPS.inForceAt, { norm: subject, instrument: null, path: null, date: memory.day }),
            }),
          }),
      ...(events !== null && { events: askEventsOf(events.id) }),
      ...Object.fromEntries(
        SOURCES.flatMap((key) =>
          source[key].words === "" || source[key].chosen !== null
            ? []
            : [[`source-${key}`, lookForSource(source[key].words)]],
        ),
      ),
      ...Object.fromEntries(
        WHOM.flatMap((key) =>
          whom[key].words === "" || whom[key].chosen !== null
            ? []
            : [[`whom-${key}`, lookForWhom(whom[key].words, kindsOf(key))]],
        ),
      ),
      ...Object.fromEntries(
        LAW_KEYS.flatMap((key) =>
          law[key].words === "" || law[key].chosen !== null ? [] : [[`law-${key}`, lookForLaw(law[key].words)]],
        ),
      ),
    } as ReturnType<Screen<Reads, Memory>["asks"]>;
  },
  named: ({ readings }) => {
    const read = atTimes(readings.read);
    return read?.is === "read" ? called(read.value.given.norm.citation) : null;
  },
  draw: (view) => {
    if (view.address.subject === null) return listed(view);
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
              together(
                said("screen.standard.in-force-from"),
                gapless,
                boundSaid(norm.period.start, told.names, "start"),
                called(", "),
                boundSaid(norm.period.end, told.names, "end"),
              ),
            ),
      ),
      state(read, (whole) =>
        together(
          atAGlance(whole),
          itsWords(view, whole),
          layout("note", said("screen.standard.why"), gapless, written(whole.given.norm.reason)),
          onADay(view, whole),
          whomItBinds(view, whole),
          relationsOn(view, whole),
          layout("links", link(ELSEWHERE.standards, withIcon("standard", said("screen.standard.all")))),
        ),
      ),
    );
  },
};
