// Proceeding: a matter before a court, a commission or another forum, with its parties, its register, its own dates
// beside what the team did, its decisions, and what they require of whom by when.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { RowCounts } from "@civicsmith/slice-follow-readings";
import type { Follow } from "@civicsmith/slice-following";
import type { StandingAnswer } from "@civicsmith/substrate-judgments";
import type { TimelineItem } from "@civicsmith/substrate-time";
import {
  act,
  called,
  heading,
  identifier,
  lanes,
  layout,
  link,
  look,
  moment,
  type Phrase,
  type Reading,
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
import { wentOf } from "./due-date.ts";
import { doubtOnDue, doubtOnForce, dueInLine, endedSaid } from "./due-working.ts";
import { failingTold, isFailing, notRunTold } from "./followed.ts";
import { askPlaces } from "./from-places.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  after,
  atTimes,
  basisOf,
  bundled,
  dateShown,
  daysAhead,
  documentsOf,
  dueDateOf,
  ELSEWHERE,
  entityNamed,
  entityThing,
  gapless,
  gradeOf,
  inLine,
  labelSaid,
  type Named,
  named,
  namesFrom,
  note,
  noticed,
  pager,
  passageNamed,
  placed,
  placeZone,
  powerAt,
  proceedingAt,
  removedSaid,
  standardAt,
  standsBy,
  thisMinute,
  timelineOf,
  today,
  UNTOLD,
  wordFor,
} from "./parts.ts";
import {
  aCopy,
  aLink,
  anOrder,
  aParty,
  aRegister,
  enteredTwice,
  kindsOf,
  newProceeding,
  registering,
} from "./proceeding-forms.ts";
import { askKinds, kindSaid } from "./proceeding-kinds.ts";
import {
  BEGUN,
  type JudgedAsked,
  type Memory,
  type OrdersAsked,
  opens,
  type ProceedingView,
  type Reads,
  type WhomKey,
} from "./proceeding-page.ts";
import { askStatuses } from "./response-statuses.ts";
import { asWithdrawal, type Bundled, normIn, provision, type Relations, recordedBy } from "./standard-page.ts";
import { askRelations, linkSaid } from "./standard-parts.ts";
import { cameFrom, merged, unreadSources, untoldSaid, whatItIs, whenOf } from "./timeline-lanes.ts";
import { askEventsOf, becameOf, knownFrom } from "./timeline-page.ts";

const LISTED = 50;
/** The most courts and numbers the op gives at once. */
const FACETS = 200;
const DATES = 50;
const WHOM = Object.keys(BEGUN.whom) as readonly WhomKey[];
type Read = NonNullable<Reads["read"]> extends Named<infer T> ? Named<T> : never;

const roleSaid = (role: string | null): ViewPart =>
  role === null ? null : said(wordFor("screen.person", `role-${role}`) ?? "screen.person.role-unworded");

/** Its parties, each in its role, with what says so. */
function partiesOn(view: ProceedingView, id: string, { given, names }: Read): View {
  const { parties, undetermined: unsure, truncated, removed } = given.parties;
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
      removedSaid(removed, view.liking.language),
      parties.length + unsure.length === 0 ? note("screen.proceeding.parties-none") : null,
      parties.length === 0 ? null : layout("sheet", ...parties.map(rowOf)),
      unsure.length === 0 ? null : note("screen.proceeding.parties-unsure"),
      unsure.length === 0
        ? null
        : layout("sheet", ...unsure.map(({ party, line }) => rowOf({ party, line, role: line.role }))),
      truncated ? note("screen.proceeding.parties-cut") : null,
      parties.length + unsure.length === 0 ? null : note("screen.proceeding.parties-wrong"),
      layout("acts", opens(view, "party", "screen.proceeding.add-party")),
      view.memory.form === "party" ? section("screen.proceeding.add-party", aParty(view, id)) : null,
    ),
  );
}

/** What a reading of a register found against the one before it: new entries first, as what the member looks for. */
// canon:dnexe7 — The member follows the court's register
const foundBy = ({ rows, brought, settled }: NonNullable<Follow["last"]>): readonly ViewPart[] => {
  if (settled === null) return [said("screen.proceeding.register-reading")];
  if (rows === null) return [said(brought === 0 ? "screen.proceeding.rows-same" : "screen.proceeding.rows-first")];
  if ("why" in rows) return [undetermined(said("screen.proceeding.rows-untold"))];
  const counted = (["changed", "removed", "undetermined"] as const).filter((one) => rows[one] > 0);
  const phraseOf = (one: keyof typeof rows): Phrase => ({ key: ROWS[one], values: { count: String(rows[one]) } });
  return [
    rows.added === 0 ? null : tag(phraseOf("added"), { as: "strong" }),
    ...counted.map((one) => said(phraseOf(one))),
    rows.added + counted.length === 0 ? said("screen.proceeding.rows-same") : null,
  ];
};
const ROWS = {
  added: "screen.proceeding.rows-added",
  changed: "screen.proceeding.rows-changed",
  removed: "screen.proceeding.rows-removed",
  undetermined: "screen.proceeding.rows-undetermined",
} as const satisfies Readonly<Record<keyof RowCounts, WordKey>>;

/** The registers followed for it, when each was last read and what that found; and following one. */
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
function registerOn(view: ProceedingView, id: string): View {
  const { readings, memory, remember } = view;
  return section(
    "screen.proceeding.register-title",
    state(atTimes(readings.follows) ?? { is: "waiting" }, ({ items, next }) => {
      const byHand = items.filter(({ settings: { access } }) => access !== "open");
      return together(
        items.length === 0 && memory.turnedFollows.length === 0
          ? note("screen.proceeding.register-none")
          : layout(
              "sheet",
              ...items.map((one) => {
                const { follow, subject, settings, running, lastReached, last } = one;
                const { every, access } = settings;
                return row({
                  key: follow,
                  mark: withIcon("changed"),
                  words: "address" in subject ? identifier(subject.address) : said(codeWord("following", subject.of)),
                  end: said(running.runs ? codeWord("standing", every) : "screen.person.follow-not-read"),
                  beneath: [
                    lastReached === null
                      ? said("screen.proceeding.register-unread")
                      : together(said("screen.proceeding.register-read"), gapless, moment(lastReached)),
                    // A reading that brought nothing has found nothing the same.
                    ...(last === null || (isFailing(one) && last.settled !== null) ? [] : foundBy(last)),
                    access === "open" ? null : said(codeWord("following", access)),
                    ...notRunTold(one),
                  ],
                  says: failingTold(one),
                });
              }),
            ),
        pager("follows", memory.turnedFollows, next, (turnedFollows) => remember({ turnedFollows })),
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
function datesOn({ readings, liking, now }: ProceedingView, id: string): View {
  const known = knownFrom(readings);
  /** What became of an event: one that was put off or canceled never stands as it was. */
  const saysOf = (item: TimelineItem): ViewPart => {
    if (item.source !== "time") return cameFrom(item);
    const whole = known.all.get(item.id);
    return whole === undefined
      ? untoldSaid(known)
      : together(
          becameOf(whole.event, today(now).value),
          removedSaid([...whole.event.removed, ...whole.event.participantsRemoved], liking.language),
        );
  };
  return section(
    "screen.proceeding.dates",
    together(
      state(atTimes(readings.line) ?? { is: "waiting" }, (line) => {
        const { whatTheyDid, whatWeDid, refused, removed } = line;
        const [theirs, ours] = [whatTheyDid, whatWeDid].map((items) => items.filter(({ when }) => when !== null));
        const dated = merged(theirs ?? [], ours ?? []);
        const undated = [...whatTheyDid, ...whatWeDid].filter(({ when }) => when === null);
        const keyOf = ({ id: item, source, kind }: TimelineItem): string => `${source} ${item} ${kind}`;
        return together(
          removedSaid(removed, liking.language),
          dated.length > 0
            ? lanes({
                theirs: "screen.proceeding.lane",
                ours: codeWord("time", "what_we_did"),
                events: dated.map((item) => ({
                  key: keyOf(item),
                  when: whenOf(item, known.all.get(item.id)),
                  what: strong(whatItIs(item)),
                  says: saysOf(item),
                  ours: item.lane === "what_we_did",
                })),
              })
            : undated.length > 0
              ? note("screen.timeline.none-dated")
              : note(refused.length > 0 ? "screen.timeline.none-read" : "screen.proceeding.dates-none"),
          // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
          ...unreadSources(line),
          undated.length === 0
            ? null
            : layout(
                "sheet",
                ...undated.map((item) =>
                  row({
                    key: keyOf(item),
                    mark: withIcon("timeline"),
                    words: strong(whatItIs(item)),
                    end: said("screen.timeline.undated-apart"),
                    beneath: saysOf(item),
                  }),
                ),
              ),
          [whatTheyDid, whatWeDid].some(({ length }) => length >= DATES) ? note("screen.proceeding.dates-cut") : null,
        );
      }),
      layout("links", link(timelineOf([id]), withIcon("timeline", said("screen.proceeding.to-timeline")))),
    ),
    { means: "screen.proceeding.dates-means" },
  );
}

const standsKey = (norm: string): string => `stands ${norm}`;
const citesKey = (norm: string): string => `cites ${norm}`;
const linksKey = (norm: string): string => `links ${norm}`;
// canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
const standsSaid = ({ answer: { state: is, why }, date }: StandingAnswer): View =>
  together(
    is === "undetermined"
      ? together(said("screen.proceeding.stands-whether"), gapless, undetermined(said(codeWord("judgments", why))))
      : together(said(codeWord("judgments", is)), gapless, said(codeWord("judgments", why))),
    // The day it was asked for, since a day begins later in one place than in another.
    called(" · "),
    said("screen.proceeding.stands-on"),
    gapless,
    dateShown(date),
  );
/** Whether a decision's citation is verified: only where every citation in it was read and is. */
// canon:zkmsah — The member links a decision to the provision it interprets; each citation shows "verified" or "not verified"
function verifiedSaid(cites: Reading<JudgedAsked> | undefined): View {
  if (cites === undefined || cites.is === "waiting") return said("screen.proceeding.cites-waiting");
  if (cites.is !== "read" || !("cites" in cites.value)) return undetermined(said("screen.proceeding.cites-unread"));
  const { verdicts, unread } = cites.value.cites;
  const isVerified = verdicts.length > 0 && unread.length === 0 && verdicts.every(({ verified }) => verified);
  return tag(isVerified ? "screen.proceeding.verified" : "screen.proceeding.not-verified", {
    as: isVerified ? "good" : "plain",
  });
}

/** What a decision says of rules, and what another says of it, each link with its passage, who recorded it and its
 *  withdrawal, so that none is entered twice unseen. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function linksOf(decision: string, asked: Reading<JudgedAsked> | undefined): readonly ViewPart[] {
  if (asked === undefined || asked.is === "waiting") return [];
  if (asked.is !== "read" || !("links" in asked.value)) return [said("screen.proceeding.links-unread")];
  const { links } = asked.value;
  const names = namesFrom(links.more);
  const end = ({ norm, path }: Relations["given"]["items"][number]["from"]): View =>
    inLine(normIn({ is: "read", value: links } satisfies Reading<Bundled>, norm), provision(path));
  return [
    ...links.given.items.map((one) =>
      together(
        inLine(
          linkSaid(
            one.kind,
            one.from.norm === decision && one.from.path === null ? null : end(one.from),
            one.to.norm === decision
              ? inLine(said("screen.proceeding.this-decision"), provision(one.to.path))
              : end(one.to),
          ),
          passageNamed(names, placed(one.cites, one.placeUndetermined)),
          gradeOf(one.grade),
          recordedBy(one.by, one.at),
        ),
        gapless,
        // One between two decisions of the case stands beneath both, and each has an act of its own.
        act(OPS.withdrawNormFact, { ...asWithdrawal(one.id), key: `${decision} ${one.id}` }),
      ),
    ),
    links.given.next === null ? null : link(standardAt(decision), said("screen.proceeding.links-more")),
  ];
}

/** Its decisions and orders, whether each still stands, whether its citation is verified, and its links to rules. */
// canon:zkmsah — The member links a decision to the provision it interprets; each citation shows "verified" or "not verified"
const decisionsOn = ({ readings, memory, remember, liking }: ProceedingView): View =>
  section(
    "screen.proceeding.decisions",
    state(atTimes(readings.judged) ?? { is: "waiting" }, ({ given: { items, next }, more }) =>
      together(
        items.length === 0 && memory.turnedDecisions.length === 0
          ? note("screen.proceeding.no-decisions")
          : layout(
              "sheet",
              ...items.map(({ norm, form: is, citation }) => {
                const [stands, cites] = [more[standsKey(norm)], more[citesKey(norm)]];
                return row({
                  key: norm,
                  mark: withIcon("case"),
                  words: inLine(said(codeWord("judgments", is)), strong(link(standardAt(norm), called(citation)))),
                  beneath: [
                    stands?.is === "read" && "stands" in stands.value
                      ? standsSaid(stands.value.stands)
                      : stands?.is === "waiting"
                        ? null
                        : said("screen.proceeding.stands-unread"),
                    verifiedSaid(cites),
                    ...linksOf(norm, more[linksKey(norm)]),
                    // Both tell of the decision, so one letter is told of once.
                    removedSaid(
                      [
                        ...(stands?.is === "read" && "stands" in stands.value ? stands.value.stands.removed : []),
                        ...(cites?.is === "read" && "cites" in cites.value ? cites.value.cites.removed : []),
                      ],
                      liking.language,
                    ),
                  ],
                });
              }),
            ),
        pager("decisions", memory.turnedDecisions, next, (turnedDecisions) => remember({ turnedDecisions })),
        layout("links", link(ELSEWHERE.standards, withIcon("standard", said("screen.proceeding.enter-decision")))),
      ),
    ),
  );

const NAMES = "names";
const LABELS = "labels";
const aheadKey = (obligation: string): string => `ahead ${obligation}`;
/** How far ahead the next day that something is due is looked for. */
const YEARS = 10;
/** What stands in place of something asked beside the duties, where it wasn't read. */
const untoldOf = (reading: Reading<unknown> | undefined): View =>
  said(UNTOLD[reading === undefined || reading.is === "waiting" ? "waiting" : "unread"]);
/** What its orders and reports require, of whom and by when, each date leading to how it was worked out. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
function ordersOn(view: ProceedingView, id: string): View {
  const { readings, memory } = view;
  return section(
    "screen.proceeding.orders",
    together(
      state(atTimes(readings.orders) ?? { is: "waiting" }, ({ given: { obligations }, more }) => {
        const [names, labels] = [more[NAMES], more[LABELS]];
        const acts = names?.is === "read" && "names" in names.value ? names.value.names : [];
        const owed = labels?.is === "read" && "labels" in labels.value ? labels.value.labels : [];
        return obligations.length === 0
          ? note("screen.proceeding.orders-none")
          : together(
              standsBy(),
              layout(
                "sheet",
                ...obligations.map(({ obligation, obligor, modality, dueInText, occurrences, unread }) => {
                  const act = acts.find((one) => one.id === obligation)?.name?.act;
                  const whose = owed.find((one) => one.id === obligor);
                  // The op tells those that have come: the next one still to come is asked for beside it.
                  const later = more[aheadKey(obligation)];
                  const ahead = later?.is === "read" && "ahead" in later.value ? later.value.ahead : null;
                  const next = ahead?.occurrences.find(({ key }) => !occurrences.some((one) => one.key === key));
                  const due = [...occurrences, ...(next === undefined ? [] : [{ ...next, ...next.derivation }])];
                  return row({
                    key: obligation,
                    mark: withIcon("todo"),
                    words:
                      act === undefined
                        ? together(
                            said(codeWord("obligations", modality)),
                            ...(names?.is === "read" ? [] : [called(" · "), untoldOf(names)]),
                          )
                        : written(act),
                    beneath: [
                      whose === undefined
                        ? untoldOf(labels)
                        : whose.label === null || whose.kind === null
                          ? said("screen.subject.no-name")
                          : entityThing({ id: obligor, label: whose.label, kind: whose.kind }),
                      // canon:8ghvb1 — Undetermined is a first-class answer
                      ...due.map((one) =>
                        inLine(
                          dueInLine(one.due),
                          together(
                            said(codeWord("obligations", one.state)),
                            one.reason === null ? null : together(gapless, said(codeWord("obligations", one.reason))),
                          ),
                          doubtOnDue(one, dueInText),
                          doubtOnForce(one.state, one.sourceInForce),
                          endedSaid(one.sourceEnded),
                          link(dueDateOf(obligation, one.key), said("screen.proceeding.worked-out")),
                        ),
                      ),
                      modality === "power"
                        ? link(powerAt(obligation), said("screen.due-date.to-power"))
                        : ahead === null
                          ? said(
                              later === undefined || later.is === "waiting"
                                ? "screen.proceeding.ahead-waiting"
                                : "screen.proceeding.ahead-unread",
                            )
                          : due.length > 0
                            ? null
                            : together(
                                said("screen.proceeding.no-day"),
                                called(" · "),
                                link(dueDateOf(obligation), said("screen.proceeding.worked-out")),
                              ),
                      due.some(({ state: at }) => at === "overdue") ? noticed() : null,
                      removedSaid(
                        [
                          ...occurrences.flatMap((one) => wentOf({ ...one, derivation: one })),
                          ...(ahead === null
                            ? []
                            : [...ahead.removed, ...[...ahead.occurrences, ...ahead.undated].flatMap(wentOf)]),
                        ],
                        view.liking.language,
                      ),
                      unread.length === 0 ? null : said("screen.due-date.unread"),
                    ],
                  });
                }),
              ),
            );
      }),
      layout(
        "acts",
        opens(view, "order", "screen.proceeding.hold-order"),
        opens(view, "link", "screen.proceeding.link"),
      ),
      removedSaid(memory.went, view.liking.language),
      memory.form === "order" ? section("screen.proceeding.hold-order", anOrder(view, id)) : null,
      memory.form === "link" ? section("screen.proceeding.link", aLink(view)) : null,
      note("screen.proceeding.facts"),
    ),
  );
}

/** Every proceeding entered, and entering another: among them those whose court and number are still to come, and those
 *  withdrawn as entered twice, of which the registry doesn't tell. */
const listed = (view: ProceedingView): View => {
  const { readings, memory, remember } = view;
  const facets = atTimes(readings.facets);
  const courts = facets?.is === "read" ? facets.value : null;
  return together(
    heading("screen.proceeding.purpose", "screen.proceeding.title", said("screen.proceeding.says")),
    state(
      atTimes(readings.list) ?? { is: "waiting" },
      ({ items, next }) =>
        together(
          layout(
            "sheet",
            ...items.map(({ id, label }) => {
              const facet = courts?.items.find(({ proceeding }) => proceeding === id);
              return row({
                key: id,
                mark: withIcon("case"),
                words: link(proceedingAt(id), called(label)),
                end: facet === undefined ? null : kindSaid(facet.kind, atTimes(readings.kinds)),
                beneath:
                  facet !== undefined
                    ? [called(facet.label), removedSaid(facet.removed, view.liking.language)]
                    : facets === undefined || facets.is === "waiting"
                      ? said("screen.shell.loading")
                      : said(
                          courts !== null && courts.next === null
                            ? "screen.proceeding.no-court"
                            : "screen.proceeding.court-unread",
                        ),
              });
            }),
          ),
          pager("proceedings", memory.turned, next, (turned) => remember({ turned })),
        ),
      {
        none: ({ items }) => items.length === 0 && memory.turned.length === 0,
        empty: note("screen.proceeding.list-none"),
      },
    ),
    section("screen.proceeding.new", newProceeding(view)),
  );
};

const isAbsent = (view: ProceedingView): boolean => {
  const read = atTimes(view.readings.read);
  return read?.is === "refused" && read.refusal.code === "proceeding_absent";
};

const isWithdrawn = ({ readings }: ProceedingView): boolean => {
  const right = atTimes(readings.right);
  return right?.is === "read" && right.value.given.withdrawn !== null;
};
/** That it was withdrawn as entered twice, by whom, when, why and in favor of which; and which others were for it. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function twiceTold({ readings }: ProceedingView): ViewPart {
  const right = atTimes(readings.right);
  if (right === undefined) return null;
  if (right.is !== "read")
    return note(right.is === "waiting" ? "screen.shell.loading" : "screen.proceeding.put-right-unread");
  const {
    given: { withdrawn, also },
    names,
  } = right.value;
  const named = (id: string): View => link(proceedingAt(id), labelSaid(names, id));
  return together(
    withdrawn === null
      ? null
      : layout(
          "box",
          inLine(
            together(
              said({ key: "screen.proceeding.withdrawn-by", values: { member: withdrawn.by } }),
              gapless,
              moment(withdrawn.at),
            ),
            written(withdrawn.reason),
          ),
          layout("note", said("screen.proceeding.stands-instead"), gapless, named(withdrawn.stands)),
          note("screen.proceeding.stands-again"),
        ),
    also.length === 0 ? null : layout("note", said("screen.proceeding.also"), gapless, inLine(...also.map(named))),
  );
}

// canon:ss9p66 — Proceeding
export const proceeding: Screen<Reads, Memory> = {
  id: "proceeding",
  at: AT.proceeding,
  frame: "working",
  title: "screen.proceeding.title",
  place: "projects",
  memory: BEGUN,
  asks: (
    { subject },
    { source, reported, whom, law, near, numbered, turned, turnedFollows, turnedDecisions, form, from },
    _me,
    _beside,
    now,
  ) => {
    const court = whom.forum.chosen?.id ?? numbered.forum;
    return {
      kinds: askKinds(),
      ...(subject === null
        ? {
            // By the registry, which holds each as soon as it is entered; its court and number are the other op's.
            list: look(OPS.entityDirectory, {
              kinds: ["proceeding"],
              order: "name",
              after: after(turned),
              limit: LISTED,
            }),
            facets: look(OPS.proceedings, { forum: null, kind: null, after: null, limit: FACETS }),
            ...(near !== "" && { near: lookForWhom(near, ["proceeding"], now) }),
          }
        : {
            places: askPlaces(),
            ...((numbered.number !== "" || form === "correct") &&
              court !== null && {
                sameCourt: named(
                  look(OPS.proceedings, { forum: court, kind: null, after: null, limit: FACETS }),
                  ({ items }) => ({ entities: items.map(({ proceeding }) => proceeding) }),
                ),
              }),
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
            right: named(look(OPS.proceedingPutRight, { proceeding: subject }), ({ withdrawn, also }) => ({
              entities: [...also, ...(withdrawn === null ? [] : [withdrawn.stands])],
            })),
            [`about-${subject}`]: askEventsOf(subject),
            ...(form === "order" && { zone: placeZone(now), statuses: askStatuses() }),
            line: look(OPS.timeline, { over: [subject], from: null, to: null, limit: DATES }),
            follows: look(OPS.follows, {
              which: "all",
              of: "register",
              project: null,
              about: subject,
              after: after(turnedFollows),
              limit: LISTED,
            }),
            judged: bundled(
              look(OPS.judgmentsIn, {
                kind: null,
                proceeding: subject,
                issuer: null,
                after: after(turnedDecisions),
                limit: LISTED,
              }),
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
                    [linksKey(norm), taken(askRelations(norm, "court_link", []), (links): JudgedAsked => ({ links }))],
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
                      ...Object.fromEntries(
                        obligations.map(({ obligation }) => [
                          aheadKey(obligation),
                          taken(
                            look(OPS.occurrencesOf, { obligation, asOf: thisMinute(now), ...daysAhead(now, YEARS) }),
                            (ahead): OrdersAsked => ({ ahead }),
                          ),
                        ]),
                      ),
                    },
            ),
          }),
      ...(source.words !== "" && source.chosen === null && { source: lookForSource(source.words) }),
      ...(reported.words !== "" && reported.chosen === null && { reported: lookForSource(reported.words) }),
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
            : [[`whom-${key}`, lookForWhom(whom[key].words, kindsOf(key, from), now)]],
        ),
      ),
    } as ReturnType<Screen<Reads, Memory>["asks"]>;
  },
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
              thing: inLine(called(label), facet === null || facet.number === "" ? null : called(facet.number)),
              card: [said("screen.proceeding.title")],
            },
        facet === null || names === null
          ? null
          : inLine(
              entityNamed(names, facet.forum),
              kindSaid(facet.kind, atTimes(readings.kinds)),
              facet.description === ""
                ? null
                : together(said("screen.proceeding.label-is"), called(": "), written(facet.description)),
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
                  twiceTold(view),
                  removedSaid(whole.given.facet.removed, view.liking.language),
                  whole.given.facet.caption === null
                    ? null
                    : layout(
                        "note",
                        said("screen.proceeding.caption"),
                        called(": "),
                        passageNamed(whole.names, whole.given.facet.caption),
                        // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
                        ...(whole.given.facet.placeUndetermined.length === 0
                          ? []
                          : [called(" · "), undetermined(said("screen.subject.unchecked"))]),
                      ),
                  partiesOn(view, id, whole),
                  registerOn(view, id),
                  datesOn(view, id),
                  decisionsOn(view),
                  ordersOn(view, id),
                  memory.form === "correct"
                    ? section("screen.proceeding.correct", registering(view, id, whole.given.facet))
                    : null,
                  memory.form === "stands" && !isWithdrawn(view)
                    ? section("screen.proceeding.twice", enteredTwice(view, id))
                    : null,
                  layout(
                    "acts",
                    opens(view, "correct", "screen.proceeding.correct"),
                    isWithdrawn(view) ? null : opens(view, "stands", "screen.proceeding.twice"),
                  ),
                ),
              ),
    );
  },
};
