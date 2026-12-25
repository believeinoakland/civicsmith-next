// Proceeding: a matter before a court, a commission or another forum, with its parties, its register, its own dates
// beside what the team did, its decisions, and what they require of whom by when.

import { codeWord } from "@civicsmith/edge-words";
import type { StandingAnswer } from "@civicsmith/substrate-judgments";
import {
  called,
  heading,
  identifier,
  lanes,
  layout,
  link,
  look,
  moment,
  row,
  type Screen,
  said,
  section,
  state,
  strong,
  tag,
  taken,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { lookForSource, lookForWhom } from "./choosing.ts";
import { dayTold, dueInLine } from "./due-working.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  atTimes,
  basisOf,
  bundled,
  documentsOf,
  dueDateOf,
  entityNamed,
  entityThing,
  gapless,
  gradeOf,
  inLine,
  type Named,
  named,
  note,
  passageNamed,
  proceedingAt,
  thisMinute,
  timelineOf,
  today,
  wordFor,
} from "./parts.ts";
import {
  aCopy,
  aLink,
  anOrder,
  aParty,
  aRegister,
  kindSaid,
  kindsOf,
  newProceeding,
  registering,
} from "./proceeding-forms.ts";
import {
  BEGUN,
  type Judged,
  type JudgedAsked,
  type Memory,
  type OrdersAsked,
  opens,
  type ProceedingView,
  type Reads,
  type WhomKey,
} from "./proceeding-page.ts";
import { cameFrom, whatItIs } from "./timeline-lanes.ts";

const LISTED = 50;
const DATES = 50;
const WHOM: readonly WhomKey[] = ["forum", "party", "obligor"];
type Read = NonNullable<Reads["read"]> extends Named<infer T> ? Named<T> : never;

const roleSaid = (role: string | null): ViewPart =>
  role === null ? null : said(wordFor("screen.person", `role-${role}`) ?? "screen.person.role-unworded");

/** Its parties, each in its role, with what says so. */
function partiesOn(view: ProceedingView, id: string, { given, names }: Read): View {
  const { parties, undetermined: unsure, truncated } = given.parties;
  const rowOf = ({ party, role, line }: (typeof parties)[number]): View =>
    row({
      key: line.id,
      mark: withIcon("group"),
      words: inLine(roleSaid(role), entityNamed(names, party)),
      end: gradeOf(line.assertion),
      beneath: basisOf(names, line.basis),
    });
  return section(
    "screen.proceeding.parties",
    together(
      parties.length + unsure.length === 0 ? note("screen.proceeding.parties-none") : null,
      parties.length === 0 ? null : layout("sheet", ...parties.map(rowOf)),
      unsure.length === 0 ? null : note("screen.proceeding.parties-unsure"),
      unsure.length === 0
        ? null
        : layout("sheet", ...unsure.map(({ party, line }) => rowOf({ party, line, role: line.role }))),
      truncated ? note("screen.proceeding.parties-cut") : null,
      layout("acts", opens(view, "party", "screen.proceeding.add-party")),
      view.memory.form === "party" ? section("screen.proceeding.add-party", aParty(view, id)) : null,
    ),
  );
}

/** The registers followed for it, when each was last read and what that found; and following one. */
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
function registerOn(view: ProceedingView, id: string): View {
  const { readings, memory } = view;
  return section(
    "screen.proceeding.register-title",
    state(atTimes(readings.follows) ?? { is: "waiting" }, ({ items, next }) => {
      const byHand = items.filter(({ settings: { access } }) => access !== "open").map(({ follow }) => follow);
      return together(
        items.length === 0
          ? note("screen.proceeding.register-none")
          : layout(
              "sheet",
              ...items.map(({ follow, subject, settings: { every, access }, running, lastReached }) =>
                row({
                  key: follow,
                  mark: withIcon("changed"),
                  words: "address" in subject ? identifier(subject.address) : said(codeWord("following", subject.of)),
                  end: said(running.runs ? codeWord("standing", every) : "screen.person.follow-not-read"),
                  beneath: [
                    lastReached === null
                      ? said("screen.proceeding.register-unread")
                      : together(said("screen.proceeding.register-read"), gapless, moment(lastReached)),
                    access === "open" ? null : said(codeWord("following", access)),
                    ...(running.runs ? [] : running.why.map((why) => said(codeWord("following", why)))),
                  ],
                }),
              ),
            ),
        next === null ? null : note("screen.person.follows-more"),
        layout(
          "acts",
          opens(view, "register", "screen.proceeding.follow-register"),
          byHand.length === 0 ? null : opens(view, "copy", "screen.proceeding.copy"),
        ),
        memory.form === "register" ? section("screen.proceeding.follow-register", aRegister(view, id)) : null,
        memory.form === "copy" ? section("screen.proceeding.copy", aCopy(view, byHand)) : null,
      );
    }),
  );
}

/** Its own dates beside what the team did, in two lanes. */
// canon:v6yft8 — The two lanes are never interleaved as one
function datesOn({ readings }: ProceedingView, id: string): View {
  return section(
    "screen.proceeding.dates",
    together(
      state(atTimes(readings.line) ?? { is: "waiting" }, ({ whatTheyDid, whatWeDid }) => {
        const dated = [...whatTheyDid, ...whatWeDid]
          .filter(({ when }) => when !== null)
          .toSorted((one, other) => (one.when?.value ?? "").localeCompare(other.when?.value ?? ""));
        return dated.length === 0
          ? note("screen.proceeding.dates-none")
          : lanes({
              theirs: "screen.proceeding.lane",
              ours: codeWord("time", "what_we_did"),
              events: dated.map(({ id: item, source, kind, when, lane }) => ({
                key: `${source} ${item} ${kind}`,
                when: when === null ? null : dayTold(when),
                what: strong(whatItIs({ kind, source })),
                says: cameFrom({ source }),
                ours: lane === "what_we_did",
              })),
            });
      }),
      layout("links", link(timelineOf([id]), withIcon("timeline", said("screen.proceeding.to-timeline")))),
    ),
    { means: "screen.proceeding.dates-means" },
  );
}

const standsKey = (norm: string): string => `stands ${norm}`;
const citesKey = (norm: string): string => `cites ${norm}`;
// canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
const standsSaid = ({ answer: { state: is, why } }: StandingAnswer): View =>
  is === "undetermined"
    ? undetermined(said(codeWord("judgments", why)))
    : together(said(codeWord("judgments", is)), gapless, said(codeWord("judgments", why)));

/** Its decisions and orders, whether each still stands and whether its citation is verified. */
// canon:zkmsah — The member links a decision to the provision it interprets; each citation shows "verified" or "not verified"
const decisionsOn = (view: ProceedingView): View =>
  section(
    "screen.proceeding.decisions",
    state(atTimes(view.readings.judged) ?? { is: "waiting" }, ({ given: { items, next }, more }) =>
      together(
        items.length === 0
          ? note("screen.proceeding.no-decisions")
          : layout(
              "sheet",
              ...items.map(({ norm, form: is, citation }) => {
                const [stands, cites] = [more[standsKey(norm)], more[citesKey(norm)]];
                const verdicts = cites?.is === "read" && "cites" in cites.value ? cites.value.cites.verdicts : null;
                return row({
                  key: norm,
                  mark: withIcon("case"),
                  words: inLine(said(codeWord("judgments", is)), strong(called(citation))),
                  beneath: [
                    stands?.is === "read" && "stands" in stands.value
                      ? standsSaid(stands.value.stands)
                      : stands?.is === "waiting"
                        ? null
                        : said("screen.proceeding.stands-unread"),
                    verdicts === null || verdicts.length === 0
                      ? null
                      : tag(
                          verdicts.every(({ verified }) => verified)
                            ? "screen.proceeding.verified"
                            : "screen.proceeding.not-verified",
                          { as: verdicts.every(({ verified }) => verified) ? "good" : "plain" },
                        ),
                  ],
                });
              }),
            ),
        next === null ? null : note("screen.proceeding.decisions-more"),
      ),
    ),
  );

const NAMES = "names";
const LABELS = "labels";
/** What its orders and reports require, of whom and by when, each date leading to how it was worked out. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
function ordersOn(view: ProceedingView, id: string, { given }: Read): View {
  const { readings, memory } = view;
  const judged = atTimes(readings.judged);
  const decisions: readonly Judged[] = judged?.is === "read" ? judged.value.given.items : [];
  return section(
    "screen.proceeding.orders",
    together(
      state(atTimes(readings.orders) ?? { is: "waiting" }, ({ given: { obligations }, more }) => {
        const [names, labels] = [more[NAMES], more[LABELS]];
        const acts = names?.is === "read" && "names" in names.value ? names.value.names : [];
        const owed = labels?.is === "read" && "labels" in labels.value ? labels.value.labels : [];
        return obligations.length === 0
          ? note("screen.proceeding.orders-none")
          : layout(
              "sheet",
              ...obligations.map(({ obligation, obligor, modality, occurrences, unread }) => {
                const act = acts.find((one) => one.id === obligation)?.name?.act;
                const whose = owed.find((one) => one.id === obligor);
                return row({
                  key: obligation,
                  mark: withIcon("todo"),
                  words: act === undefined ? said(codeWord("obligations", modality)) : written(act),
                  beneath: [
                    whose === undefined || whose.label === null || whose.kind === null
                      ? null
                      : entityThing({ id: obligor, label: whose.label, kind: whose.kind }),
                    ...occurrences.map(({ key, due, state: at }) =>
                      together(
                        dueInLine(due),
                        called(" · "),
                        said(codeWord("obligations", at)),
                        called(" · "),
                        link(dueDateOf(obligation, key), said("screen.proceeding.worked-out")),
                      ),
                    ),
                    occurrences.length === 0 ? link(dueDateOf(obligation), said("screen.proceeding.worked-out")) : null,
                    unread.length === 0 ? null : said("screen.due-date.unread"),
                  ],
                });
              }),
            );
      }),
      layout(
        "acts",
        opens(view, "order", "screen.proceeding.hold-order"),
        opens(view, "link", "screen.proceeding.link"),
      ),
      memory.form === "order"
        ? section("screen.proceeding.hold-order", anOrder(view, id, given.facet.forum, decisions))
        : null,
      memory.form === "link" ? section("screen.proceeding.link", aLink(view, decisions)) : null,
      note("screen.proceeding.facts"),
    ),
  );
}

/** Every proceeding entered, and entering another. */
const listed = (view: ProceedingView): View =>
  together(
    heading("screen.proceeding.purpose", "screen.proceeding.title", said("screen.proceeding.says")),
    state(
      atTimes(view.readings.list) ?? { is: "waiting" },
      ({ items, next }) =>
        together(
          layout(
            "sheet",
            ...items.map(({ proceeding, label, kind }) =>
              row({
                key: proceeding,
                mark: withIcon("case"),
                words: link(proceedingAt(proceeding), called(label)),
                end: kindSaid(kind),
              }),
            ),
          ),
          next === null ? null : note("screen.proceeding.list-more"),
        ),
      { none: ({ items }) => items.length === 0, empty: note("screen.proceeding.list-none") },
    ),
    section("screen.proceeding.new", newProceeding(view)),
  );

const isAbsent = (view: ProceedingView): boolean => {
  const read = atTimes(view.readings.read);
  return read?.is === "refused" && read.refusal.code === "proceeding_absent";
};

// canon:ss9p66 — Proceeding
export const proceeding: Screen<Reads, Memory> = {
  id: "proceeding",
  at: AT.proceeding,
  frame: "working",
  title: "screen.proceeding.title",
  place: "projects",
  memory: BEGUN,
  asks: ({ subject }, { source, whom, law }, _me, _beside, now) =>
    ({
      ...(subject === null
        ? { list: look(OPS.proceedings, { forum: null, kind: null, after: null, limit: LISTED }) }
        : {
            entity: look(OPS.readEntity, { entity: subject }),
            read: named(look(OPS.readProceeding, { proceeding: subject, at: null }), ({ facet, parties }) => {
              const lines = [...parties.parties, ...parties.undetermined];
              return {
                entities: [facet.forum, ...lines.map(({ party }) => party)],
                documents: [
                  ...(facet.caption === null ? [] : [facet.caption.document]),
                  ...lines.flatMap(({ line }) => documentsOf(line)),
                ],
              };
            }),
            line: look(OPS.timeline, { over: [subject], from: null, to: null, limit: DATES }),
            follows: look(OPS.follows, {
              which: "all",
              of: "register",
              project: null,
              about: subject,
              after: null,
              limit: LISTED,
            }),
            judged: bundled(
              look(OPS.judgmentsIn, { kind: null, proceeding: subject, issuer: null, after: null, limit: LISTED }),
              ({ items }) =>
                Object.fromEntries(
                  items.flatMap(({ norm, citation }) => [
                    [
                      standsKey(norm),
                      taken(
                        look(OPS.stillStanding, { decision: norm, path: null, date: today(now).value }),
                        (stands): JudgedAsked => ({ stands }),
                      ),
                    ],
                    [
                      citesKey(norm),
                      taken(look(OPS.checkCitations, { text: citation }), (cites): JudgedAsked => ({ cites })),
                    ],
                  ]),
                ),
            ),
            orders: bundled(
              look(OPS.arisingIn, { matters: [{ proceeding: subject }], asOf: thisMinute(now) }),
              ({ obligations }) =>
                obligations.length === 0
                  ? {}
                  : {
                      [NAMES]: taken(
                        look(OPS.namesOfObligations, { ids: obligations.map(({ obligation }) => obligation) }),
                        (names): OrdersAsked => ({ names }),
                      ),
                      [LABELS]: taken(
                        look(OPS.labelsOf, { ids: [...new Set(obligations.map(({ obligor }) => obligor))] }),
                        (labels): OrdersAsked => ({ labels }),
                      ),
                    },
            ),
          }),
      ...(source.words !== "" && source.chosen === null && { source: lookForSource(source.words) }),
      ...(law.words !== "" &&
        law.chosen === null && {
          laws: look(OPS.normsIn, {
            kind: null,
            instrument: null,
            path: null,
            citation: law.words,
            at: null,
            after: null,
            limit: LISTED,
          }),
        }),
      ...(law.chosen !== null && { law: look(OPS.readNorm, { norm: law.chosen.id }) }),
      ...Object.fromEntries(
        WHOM.flatMap((key) =>
          whom[key].words === "" || whom[key].chosen !== null
            ? []
            : [[`whom-${key}`, lookForWhom(whom[key].words, kindsOf(key))]],
        ),
      ),
    }) as ReturnType<Screen<Reads, Memory>["asks"]>,
  draw: (view) => {
    const id = view.address.subject;
    if (id === null) return listed(view);
    const { memory, readings } = view;
    const entity = atTimes(readings.entity);
    const read = atTimes(readings.read);
    const facet = read?.is === "read" ? read.value.given.facet : null;
    const names = read?.is === "read" ? read.value.names : null;
    const label = entity?.is === "read" ? entity.value.label : null;
    return together(
      heading(
        "screen.proceeding.purpose",
        label === null
          ? "screen.proceeding.title"
          : {
              thing: inLine(called(label), facet === null ? null : called(facet.number)),
              card: [said("screen.proceeding.title")],
            },
        facet === null || names === null
          ? null
          : inLine(
              entityNamed(names, facet.forum),
              kindSaid(facet.kind),
              together(said("screen.proceeding.label-is"), called(": "), written(facet.description)),
            ),
      ),
      // An entity of another kind, or one that isn't there, has no proceeding to enter.
      entity !== undefined && entity.is !== "read"
        ? state(entity, () => null)
        : entity?.is === "read" && entity.value.kind !== "proceeding"
          ? note("screen.proceeding.not-one")
          : isAbsent(view)
            ? section("screen.proceeding.register", registering(view, id, null))
            : state(read ?? { is: "waiting" }, (whole) =>
                together(
                  whole.given.facet.caption === null
                    ? null
                    : layout(
                        "note",
                        said("screen.proceeding.caption"),
                        called(": "),
                        passageNamed(whole.names, whole.given.facet.caption),
                      ),
                  partiesOn(view, id, whole),
                  registerOn(view, id),
                  datesOn(view, id),
                  decisionsOn(view),
                  ordersOn(view, id, whole),
                  memory.form === "correct"
                    ? section("screen.proceeding.correct", registering(view, id, whole.given.facet))
                    : null,
                  layout("acts", opens(view, "correct", "screen.proceeding.correct")),
                ),
              ),
    );
  },
};
