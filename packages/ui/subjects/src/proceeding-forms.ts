// What a member records of a proceeding: entering it from its caption, or correcting that; that it was entered twice; a
// party in its role; following its register, or giving a copy of one that needs an account; what an order or a report
// requires, of whom and by when, with what an office reported of it; and what a decision makes of a law or rule.

import { codeWord } from "@civicsmith/edge-words";
import type { FollowSettings } from "@civicsmith/slice-follow-readings";
import type { Follow } from "@civicsmith/slice-following";
import type { EntityKind } from "@civicsmith/substrate-entities";
import type { LinkKind, ProceedingFacet } from "@civicsmith/substrate-judgments";
import {
  act,
  type Choice,
  called,
  field,
  form,
  type Given,
  identifier,
  layout,
  linkBeside,
  type Phrase,
  press,
  row,
  said,
  searchBox,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { alreadyThere } from "./adding.ts";
import { chooseSource, chooseWhom, lookAtSector, NOWHERE } from "./choosing.ts";
import { failingTold, notRunTold } from "./followed.ts";
import { OPS } from "./ops.ts";
import { atTimes, ELSEWHERE, inLine, labelSaid, note, proceedingAt, standardAt, zoneIn } from "./parts.ts";
import { everyField, isEvery, settings } from "./person-follow.ts";
import { chooseKind, kindKept } from "./proceeding-kinds.ts";
import {
  type DutyFrom,
  FORUMS,
  type Judged,
  type Memory,
  type ProceedingView,
  recorded,
  registerIn,
  type WhomKey,
} from "./proceeding-page.ts";
import { NONE_QUOTED, quotedOf, quoting } from "./response-statuses.ts";

const menu = (name: string, label: Phrase, one: readonly Choice[], help?: Phrase): View =>
  field({ name, label, ...(help !== undefined && { help }), takes: { one }, choices: "menu" });
const sourceIn = ({ memory, remember, readings }: ProceedingView, label: Phrase): View =>
  chooseSource({
    key: "source",
    label,
    stands: memory.source,
    change: (source) => remember({ source }),
    found: atTimes(readings.source),
  });
/** What may be looked for in each place, by what a duty comes of. */
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
export const kindsOf = (key: WhomKey, from: Memory["from"]): readonly EntityKind[] | null =>
  key === "party"
    ? null
    : key === "stands"
      ? ["proceeding"]
      : key === "obligor" && from === "court"
        ? [...FORUMS, "person"]
        : FORUMS;
/** `clears` are the choices that no longer hold once this one is another; `but` is the one that is never offered. */
const whomIn = (
  { memory, remember, readings }: ProceedingView,
  key: WhomKey,
  label: Phrase,
  help: Phrase,
  clears: readonly WhomKey[] = [],
  but: string | null = null,
): View =>
  chooseWhom({
    key: `whom-${key}`,
    label,
    help,
    stands: memory.whom[key],
    change: (stands) =>
      remember({
        whom: { ...memory.whom, ...Object.fromEntries(clears.map((one) => [one, NOWHERE])), [key]: stands },
      }),
    found: atTimes(readings[`whom-${key}`]),
    kinds: kindsOf(key, memory.from),
    but,
  });

// ---- entering it ----

/** Entering a new proceeding by a name: its court, number and the rest are entered on its own page, which then opens. */
export const newProceeding = ({ memory, remember, readings, go }: ProceedingView): View => {
  const name = `name-${memory.made}`;
  return form(
    note("screen.proceeding.new-says"),
    field({
      name,
      label: "screen.proceeding.new-name",
      help: "screen.proceeding.new-name-help",
      takes: "line",
      paused: (typed) => remember({ near: typed.trim() }),
    }),
    alreadyThere(atTimes(readings.near), memory.near, {
      near: "screen.proceeding.near",
      none: "screen.proceeding.near-none",
      unread: "screen.proceeding.near-unread",
      named: ({ id, label }) => linkBeside(proceedingAt(id), called(label)),
    }),
    layout(
      "acts",
      act(OPS.createEntity, {
        key: "proceeding",
        label: "screen.proceeding.new",
        tone: "primary",
        args: ({ typed }) => {
          const label = typed(name).trim();
          return label === ""
            ? { missing: "screen.proceeding.new-name-needed" }
            : { kind: "proceeding", label, aliases: [] };
        },
        then: ({ written: { entity } }) => {
          remember({ made: memory.made + 1, near: "" });
          go(proceedingAt(entity));
        },
      }),
    ),
  );
};

/** A number by its letters and digits alone: a court's papers write one number in more than one way. */
const bare = (number: string): string => number.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
/** The cases that the record holds of the court chosen with the number typed, but for the case itself: named, and none
 *  refused, since one number may serve two matters. */
function sameNumber({ memory, readings }: ProceedingView, proceeding: string, facet: ProceedingFacet | null): ViewPart {
  const court = atTimes(readings.sameCourt);
  const number = bare(memory.numbered.number || (facet?.number ?? ""));
  if (court === undefined || court.is === "waiting" || number === "") return null;
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  if (court.is !== "read") return note("screen.proceeding.same-unread");
  const {
    given: { items, next },
    names,
  } = court.value;
  const same = items.filter((one) => one.proceeding !== proceeding && bare(one.number) === number);
  return together(
    same.length === 0
      ? null
      : layout(
          "box",
          note("screen.proceeding.same-number"),
          layout(
            "sheet",
            ...same.map((one) =>
              row({
                key: one.proceeding,
                mark: withIcon("case"),
                words: linkBeside(proceedingAt(one.proceeding), labelSaid(names, one.proceeding)),
                end: identifier(one.number),
              }),
            ),
          ),
        ),
    next === null ? null : note("screen.proceeding.same-cut"),
  );
}

// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
// canon:9f155y — Civicsmith registers the proceeding from its caption: court, number, a neutral label
// canon:4w0qyr — A forum is an organization: a court, a commission, a grand jury, an auditor
export function registering(view: ProceedingView, proceeding: string, facet: ProceedingFacet | null): View {
  const { memory, remember } = view;
  const { made } = memory;
  const kinds = atTimes(view.readings.kinds);
  const args = ({ typed, reason }: Pick<Given, "typed" | "reason">) => {
    const [number, description] = ["number", "description"].map((name) => typed(`${name}-${made}`).trim());
    const kind = memory.kind ?? kindKept(facet, kinds);
    const forum = memory.whom.forum.chosen?.id ?? facet?.forum;
    if (forum === undefined) return { missing: "screen.proceeding.forum-needed" } as const;
    if (!number) return { missing: "screen.proceeding.number-needed" } as const;
    if (!kind) return { missing: "screen.proceeding.kind-needed" } as const;
    if (!description) return { missing: "screen.proceeding.label-needed" } as const;
    return {
      proceeding,
      forum,
      number,
      kind,
      description,
      caption: memory.source.chosen?.passage ?? facet?.caption ?? null,
      reason,
    };
  };
  const options = {
    key: "facet",
    tone: "primary",
    args,
    then: () => remember({ ...recorded(memory), form: "" }),
  } as const;
  const starts = (value: string | undefined): object => (value === undefined ? {} : { starts: value });
  return form(
    whomIn(
      view,
      "forum",
      "screen.proceeding.forum",
      facet === null ? "screen.proceeding.forum-help" : "screen.proceeding.forum-stays",
    ),
    field({
      name: `number-${made}`,
      label: "screen.proceeding.number",
      takes: "line",
      ...starts(facet?.number),
      paused: (number) => remember({ numbered: { number: number.trim(), forum: facet?.forum ?? null } }),
    }),
    sameNumber(view, proceeding, facet),
    chooseKind(view, facet, kinds, memory.kind, (kind) => remember({ kind })),
    field({
      name: `description-${made}`,
      label: "screen.proceeding.label",
      help: "screen.proceeding.label-help",
      takes: "line",
      ownWords: true,
      ...starts(facet?.description),
    }),
    sourceIn(view, facet === null ? "screen.proceeding.caption" : "screen.proceeding.caption-stays"),
    layout(
      "acts",
      facet === null
        ? act(OPS.registerProceeding, { ...options, label: "screen.proceeding.register" })
        : act(OPS.correctProceeding, options),
    ),
  );
}

/** Saying that the case is entered twice, and which of the two stays: this one is withdrawn in favor of that one. */
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export function enteredTwice(view: ProceedingView, proceeding: string): View {
  const { memory, remember } = view;
  return form(
    note("screen.proceeding.twice-says"),
    whomIn(view, "stands", "screen.proceeding.twice-which", "screen.proceeding.twice-help", [], proceeding),
    layout(
      "acts",
      act(OPS.withdrawProceeding, {
        key: "stands",
        tone: "primary",
        args: ({ reason }) =>
          memory.whom.stands.chosen === null
            ? { missing: "screen.proceeding.twice-needed" }
            : { proceeding, stands: memory.whom.stands.chosen.id, reason },
        then: () => remember({ ...recorded(memory), form: "" }),
      }),
    ),
  );
}

// ---- its parties ----

/** The roles a party takes, as `record_line` has them. Their words are those of a line. */
export const PARTY_ROLES = [
  "plaintiff",
  "defendant",
  "petitioner",
  "respondent",
  "appellant",
  "appellee",
  "cross_complainant",
  "cross_defendant",
  "intervenor",
  "real_party_in_interest",
  "amicus",
  "applicant",
  "protestant",
  "complainant",
  "interested_party",
  "other",
] as const;

// canon:qs3xk5 — The member adds the parties by role, people included
export function aParty(view: ProceedingView, proceeding: string): View {
  const { memory, remember } = view;
  const role = `role-${memory.made}`;
  return form(
    whomIn(view, "party", "screen.proceeding.party", "screen.proceeding.party-help", [], proceeding),
    menu(
      role,
      "screen.proceeding.role",
      PARTY_ROLES.map((value) => ({ value, words: said(`screen.person.role-${value}`) })),
    ),
    sourceIn(view, "screen.subject.source"),
    layout(
      "acts",
      act(OPS.recordLine, {
        key: "party",
        label: "screen.proceeding.add-party",
        tone: "primary",
        args: ({ chosen }) => {
          const [party, as, source] = [memory.whom.party.chosen, chosen(role), memory.source.chosen];
          if (party === null) return { missing: "screen.proceeding.party-needed" };
          if (as === null || as === "") return { missing: "screen.proceeding.role-needed" };
          if (source === null) return { missing: "screen.subject.source-needed" };
          return {
            kind: "party_to",
            from: party.id,
            to: proceeding,
            role: as,
            capacity: null,
            title: null,
            valid: { valid: { from: null, to: null, precision: "day" } },
            basis: { passage: source.passage },
          };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}

// ---- its register ----

const ACCESS = ["open", "account", "fee"] as const satisfies readonly FollowSettings["access"][];

// canon:dnexe7 — The member follows the court's register
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export function aRegister(view: ProceedingView, proceeding: string): View {
  const { memory, remember } = view;
  const { made } = memory;
  return form(
    field({
      name: `address-${made}`,
      label: "screen.proceeding.register-address",
      help: "screen.proceeding.register-address-help",
      takes: "line",
    }),
    field({
      name: `access-${made}`,
      label: "screen.proceeding.register-access",
      takes: { one: ACCESS.map((value) => ({ value, words: said(codeWord("following", value)) })) },
      choices: "plain",
    }),
    everyField(`every-${made}`),
    note("screen.proceeding.register-login"),
    layout(
      "acts",
      act(OPS.followSubject, {
        key: "register",
        label: "screen.proceeding.follow-register",
        tone: "primary",
        args: ({ typed, chosen }) => {
          const address = typed(`address-${made}`).trim();
          const access = ACCESS.find((one) => one === chosen(`access-${made}`));
          const every = chosen(`every-${made}`);
          if (address === "") return { missing: "screen.proceeding.register-address-needed" };
          if (access === undefined) return { missing: "screen.proceeding.register-access-needed" };
          if (!isEvery(every)) return { missing: "screen.person.follow-every-needed" };
          return {
            subject: { of: "register" as const, address, about: { of: "proceeding" as const, id: proceeding } },
            settings: settings(every, access),
            project: null,
            until: null,
          };
        },
        // One that is followed already is left as it was, and nothing of what was asked here is taken.
        then: ({ written: { follow, stood } }) => remember({ ...recorded(memory), stood: stood ? follow : null }),
      }),
    ),
    stoodSaid(memory.stood),
  );
}
/** That a register was followed already, and how: what was asked here changed nothing of it. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
const stoodSaid = (stood: Follow | null): ViewPart => {
  if (stood === null) return null;
  const { settings: asIs, subject } = stood;
  const isElsewhere = !(subject.of === "register" && subject.about?.of === "proceeding");
  return layout(
    "box",
    note("screen.proceeding.register-stood"),
    inLine(
      identifier(registerIn(stood) ?? ""),
      said(codeWord("standing", asIs.every)),
      said(codeWord("following", asIs.access)),
      ...notRunTold(stood),
    ),
    failingTold(stood),
    isElsewhere ? note("screen.proceeding.register-stood-elsewhere") : null,
  );
};

/** Giving a copy of a register that no unattended reading reaches, once the member has captured it. */
export const aCopy = (view: ProceedingView, followed: readonly Follow[]): View => {
  const { memory, remember } = view;
  return form(
    note("screen.proceeding.copy-says"),
    layout("links", linkBeside(ELSEWHERE.add, withIcon("add", said("screen.proceeding.copy-capture")))),
    sourceIn(view, "screen.proceeding.copy-which"),
    // Each register by its address, so that it can be told which one the copy is given to.
    layout(
      "sheet",
      ...followed.map((one) =>
        row({
          key: one.follow,
          mark: withIcon("changed"),
          words: identifier(registerIn(one) ?? one.follow),
          says: layout(
            "acts",
            act(OPS.giveReading, {
              on: one.follow,
              key: one.follow,
              tone: "primary",
              args: () =>
                memory.source.chosen === null
                  ? { missing: "screen.proceeding.copy-needed" }
                  : { followed: one.follow, document: memory.source.chosen.passage.document, taken: null },
              then: () => remember(recorded(memory)),
            }),
          ),
        }),
      ),
    ),
  );
};

// ---- its decisions, and what they require ----

const judgments = (judged: readonly Judged[]): readonly Choice[] =>
  judged.map(({ norm, form: is, citation }) => ({
    value: norm,
    words: together(said(codeWord("judgments", is)), called(`: ${citation}`)),
  }));

/** Draws what is chosen among the decisions held, of which the page's list shows a page at a time. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const amongDecisions = ({ readings, memory }: ProceedingView, drawing: (judged: readonly Judged[]) => View): View =>
  state(atTimes(readings.judged) ?? { is: "waiting" }, ({ given: { items, next } }) =>
    items.length === 0
      ? note("screen.proceeding.no-decisions")
      : together(
          drawing(items),
          next === null && memory.turnedDecisions.length === 0 ? null : note("screen.proceeding.decisions-paged"),
        ),
  );

/** The decision chosen, where it is still among those offered: a field keeps its choice when the list's page is turned. */
const decisionChosen = ({ readings }: ProceedingView, { chosen }: Pick<Given, "chosen">, name: string) => {
  const [judged, one] = [atTimes(readings.judged), chosen(name)];
  return judged?.is === "read" && judged.value.given.items.some(({ norm }) => norm === one) ? one : null;
};

const DUTY_FROM = {
  court: "screen.proceeding.order-from-decision",
  recommendation: "screen.proceeding.order-from-report",
} as const satisfies Readonly<Record<DutyFrom, Phrase>>;

// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function anOrder(view: ProceedingView, proceeding: string): View {
  const { memory, remember, readings } = view;
  const { made, from, whom } = memory;
  const isCourt = from === "court";
  const statuses = atTimes(readings.statuses);
  // The day, the paragraph and what an office answered are the document's, so they are given anew where it is another;
  // what has to be done, and by whom, are what the member says.
  const [clauseIn, byIn] = [`clause-${from}-${made}`, `by-${from}-${made}`];
  const choose = (value: string): void =>
    remember({
      ...NONE_QUOTED,
      from: value as DutyFrom,
      source: NOWHERE,
      whom: { ...whom, maker: NOWHERE, ...(whom.obligor.chosen?.kind === "person" && { obligor: NOWHERE }) },
    });
  const obligorKind = whom.obligor.chosen?.kind;
  const mayBeOutside = obligorKind === "institution" || obligorKind === "body";
  const fields = (): readonly ViewPart[] => [
    isCourt
      ? amongDecisions(view, (judged) => menu(`order-${made}`, "screen.proceeding.which-order", judgments(judged)))
      : whomIn(view, "maker", "screen.proceeding.maker", "screen.proceeding.maker-help"),
    whomIn(
      view,
      "obligor",
      "screen.proceeding.obligor",
      isCourt ? "screen.proceeding.obligor-help" : "screen.proceeding.obligor-help-report",
      ["actingFor", "enforcer"],
    ),
    lookAtSector(whom.obligor.chosen),
    // canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
    ...(mayBeOutside
      ? [
          whomIn(view, "actingFor", "screen.proceeding.acting-for", "screen.proceeding.acting-for-help"),
          lookAtSector(whom.actingFor.chosen),
          whomIn(view, "enforcer", "screen.proceeding.enforcer", "screen.proceeding.enforcer-help"),
        ]
      : []),
    field({ name: `act-${made}`, label: "screen.proceeding.order-act", takes: "lines", ownWords: true }),
    field({
      name: clauseIn,
      label: "screen.proceeding.order-clause",
      help: "screen.proceeding.order-clause-help",
      takes: "lines",
    }),
    field({ name: byIn, label: "screen.proceeding.order-by", takes: "day" }),
    sourceIn(view, "screen.proceeding.order-source"),
    strong(said("screen.subject.reported")),
    note("screen.proceeding.reported-later"),
    quoting(view, { statuses, found: atTimes(readings.reported), memory, change: remember }),
  ];
  return form(
    field({
      name: `from-${made}`,
      label: "screen.proceeding.order-from",
      takes: { one: Object.entries(DUTY_FROM).map(([value, words]) => ({ value, words: said(words) })) },
      choices: "plain",
      atOnce: { stands: from, choose },
    }),
    ...(from === "" ? [] : fields()),
    layout(
      "acts",
      act(OPS.declareObligation, {
        key: "order",
        label: "screen.proceeding.hold-order",
        tone: "primary",
        args: (given) => {
          const [what, clause, by] = [`act-${made}`, clauseIn, byIn].map((name) => given.typed(name).trim());
          const order = decisionChosen(view, given, `order-${made}`);
          const [obligor, source] = [whom.obligor.chosen, memory.source.chosen];
          if (from === "") return { missing: "screen.proceeding.order-from-needed" };
          if (isCourt && !order) return { missing: "screen.proceeding.order-needed" };
          if (obligor === null) return { missing: "screen.proceeding.obligor-needed" };
          if (!what) return { missing: "screen.proceeding.order-act-needed" };
          if (!clause) return { missing: "screen.proceeding.order-clause-needed" };
          if (!by) return { missing: "screen.proceeding.order-by-needed" };
          if (source === null) return { missing: "screen.subject.source-needed" };
          const reported = quotedOf(memory, statuses);
          if ("missing" in reported) return reported;
          // canon:5zvp8j — Every wait says by when; dates are written out, and times carry their zone
          const place = zoneIn(atTimes(readings.zone));
          if ("missing" in place) return place;
          const cites = source.passage;
          return {
            clause,
            fields: {
              modality: "duty",
              obligor: obligor.id,
              obligee: null,
              actingFor: whom.actingFor.chosen?.id ?? null,
              performance: { act: what, moneyFacts: [], reaches: [] },
              source: isCourt
                ? { kind: "court", norm: order, path: null }
                : { kind: "recommendation", cites, by: whom.maker.chosen?.id ?? null },
              commitsTo: null,
              trigger: { kind: "date", date: { value: by, precision: "day", zone: place.zone } },
              // canon:fgdedr — Only a rule may be called a deadline the law sets
              due: isCourt
                ? { basis: "rule", statedBy: "law", norm: null, date: null, cites }
                : { basis: "commitment", statedBy: "report", date: null, cites },
              exceptions: [],
              enforcer: whom.enforcer.chosen?.id ?? null,
              observers: [],
              matter: { proceeding },
              reported,
              delegation: null,
              reviews: null,
              focus: null,
            },
          };
        },
        then: ({ written }) => remember({ ...recorded(memory), went: written.removed }),
      }),
    ),
  );
}

const LINKS = {
  interprets: true,
  applies: true,
  holds_invalid: true,
  requires: true,
} as const satisfies Readonly<Record<LinkKind, true>>;

/** The field of a law's part, by the law: a part chosen of one is never taken for another's. */
const portionOf = (law: string, made: number): string => `portion-${law}-${made}`;
/** Finding a law or rule the record holds by its citation, and the part of it that a decision reads. */
function chooseLaw({ memory, remember, readings }: ProceedingView): View {
  const { law, made } = memory;
  const { chosen: held } = law;
  if (held !== null)
    return layout(
      "stack",
      strong(said("screen.proceeding.law")),
      layout("box", called(held.citation)),
      state(atTimes(readings.law) ?? { is: "waiting" }, ({ portions }) =>
        portions.length === 0
          ? together(
              note("screen.proceeding.law-no-parts"),
              layout(
                "links",
                // Beside this page, where what was filled in waits.
                linkBeside(standardAt(held.id), withIcon("standard", said("screen.proceeding.link-part-there"))),
              ),
            )
          : menu(
              portionOf(held.id, made),
              "screen.proceeding.law-part",
              portions.map(({ path }) => ({ value: path, words: called(path) })),
            ),
      ),
      layout(
        "acts",
        press({
          key: "law-other",
          label: "screen.subject.choose-other",
          means: "screen.subject.choose-other-means",
          tone: "quiet",
          does: () => remember({ law: NOWHERE }),
        }),
      ),
    );
  const laws = atTimes(readings.laws);
  return layout(
    "stack",
    strong(said("screen.proceeding.law")),
    note("screen.proceeding.law-help"),
    searchBox(
      { name: "law-words", label: "screen.proceeding.law-words" },
      press({
        key: "law-look",
        label: "screen.subject.look",
        means: "screen.subject.look-means",
        icon: "search",
        tone: "primary",
        does: ({ typed }) => {
          const words = typed("law-words").trim();
          remember({ law: { words, chosen: null, empty: words === "" } });
        },
      }),
    ),
    law.empty === true ? note("screen.find.look-words-needed") : null,
    laws === undefined
      ? null
      : state(laws, ({ items, next }) =>
          together(
            items.length === 0
              ? note("screen.proceeding.law-none")
              : field({
                  name: "law-found",
                  label: "screen.subject.choose",
                  takes: { one: items.map(({ id, citation }) => ({ value: id, words: called(citation) })) },
                  atOnce: {
                    stands: "",
                    choose: (value) => {
                      const one = items.find(({ id }) => id === value);
                      if (one !== undefined)
                        remember({ law: { ...law, chosen: { id: one.id, citation: one.citation } } });
                    },
                  },
                }),
            next === null ? null : note("screen.subject.choose-more"),
          ),
        ),
  );
}

// canon:zkmsah — The member links a decision to the provision it interprets; each citation shows "verified" or "not verified"
export function aLink(view: ProceedingView): View {
  const { memory, remember } = view;
  const { made } = memory;
  return form(
    amongDecisions(view, (judged) => menu(`decision-${made}`, "screen.proceeding.which-decision", judgments(judged))),
    menu(
      `link-${made}`,
      "screen.proceeding.link-kind",
      Object.keys(LINKS).map((value) => ({ value, words: said(codeWord("judgments", value as LinkKind)) })),
    ),
    chooseLaw(view),
    sourceIn(view, "screen.proceeding.link-source"),
    layout(
      "acts",
      act(OPS.linkJudgment, {
        key: "link",
        label: "screen.proceeding.link",
        tone: "primary",
        args: (given) => {
          const { chosen: law } = memory.law;
          const norm = decisionChosen(view, given, `decision-${made}`);
          const kind = given.chosen(`link-${made}`);
          const path = law === null ? null : given.chosen(portionOf(law.id, made));
          const source = memory.source.chosen;
          if (!norm) return { missing: "screen.proceeding.decision-needed" };
          if (!kind) return { missing: "screen.proceeding.link-kind-needed" };
          if (law === null || !path) return { missing: "screen.proceeding.law-needed" };
          if (source === null) return { missing: "screen.subject.source-needed" };
          return {
            link: kind,
            from: { norm, path: null },
            to: { norm: law.id, path },
            cites: source.passage,
            reason: given.reason,
          };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}
