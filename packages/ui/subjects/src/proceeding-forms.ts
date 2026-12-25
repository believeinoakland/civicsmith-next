// What a member records of a proceeding: entering it from its caption, or correcting that; a party in its role; following
// its register, or giving a copy of one that needs an account; what an order requires, and of whom by when; and what a
// decision makes of a law or rule.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { Follow, FollowSettings } from "@civicsmith/slice-following";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { LinkKind, ProceedingFacet } from "@civicsmith/substrate-judgments";
import {
  act,
  type Choice,
  called,
  field,
  form,
  identifier,
  layout,
  link,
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
import { chooseSource, chooseWhom, NOWHERE } from "./choosing.ts";
import { OPS } from "./ops.ts";
import { atTimes, ELSEWHERE, inLine, note, proceedingAt, zoneIn } from "./parts.ts";
import { everyField, isEvery, settings } from "./person-follow.ts";
import { FORUMS, type Judged, type ProceedingView, recorded, registerIn, type WhomKey } from "./proceeding-page.ts";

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
/** What may be looked for in each place. */
export const kindsOf = (key: WhomKey): typeof FORUMS | null => (key === "party" ? null : FORUMS);
const whomIn = ({ memory, remember, readings }: ProceedingView, key: WhomKey, label: Phrase, help: Phrase): View =>
  chooseWhom({
    key: `whom-${key}`,
    label,
    help,
    stands: memory.whom[key],
    change: (stands) => remember({ whom: { ...memory.whom, [key]: stands } }),
    found: atTimes(readings[`whom-${key}`]),
    kinds: kindsOf(key),
    but: null,
  });

// ---- entering it ----

/** The kinds of proceeding that places commonly have, by the names their rules use; the team's places settle which hold. */
const KINDS: Readonly<Record<string, WordKey>> = {
  civil: "screen.proceeding.kind-civil",
  writ: "screen.proceeding.kind-writ",
  appeal: "screen.proceeding.kind-appeal",
  complaint: "screen.proceeding.kind-complaint",
};
/** What kind of proceeding it is, in words, or by its place's own name for it. */
export const kindSaid = (kind: string): View => {
  const word = KINDS[kind];
  return word === undefined ? called(kind) : said(word);
};

/** Entering a new proceeding by a name: its court, number and the rest are entered on its own page, which then opens. */
export const newProceeding = ({ memory, remember, go }: ProceedingView): View => {
  const name = `name-${memory.made}`;
  return form(
    note("screen.proceeding.new-says"),
    field({ name, label: "screen.proceeding.new-name", help: "screen.proceeding.new-name-help", takes: "line" }),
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
          remember({ made: memory.made + 1 });
          go(proceedingAt(entity));
        },
      }),
    ),
  );
};

// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
// canon:9f155y — Civicsmith registers the proceeding from its caption: court, number, a neutral label
// canon:4w0qyr — A forum is an organization: a court, a commission, a grand jury, an auditor
export function registering(view: ProceedingView, proceeding: string, facet: ProceedingFacet | null): View {
  const { memory, remember } = view;
  const { made } = memory;
  const args = ({ typed, reason }: { readonly typed: (name: string) => string; readonly reason: string }) => {
    const [number, kind, description] = ["number", "kind", "description"].map((name) =>
      typed(`${name}-${made}`).trim(),
    );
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
    field({ name: `number-${made}`, label: "screen.proceeding.number", takes: "line", ...starts(facet?.number) }),
    field({
      name: `kind-${made}`,
      label: "screen.proceeding.kind",
      help: "screen.proceeding.kind-help",
      takes: "line",
      suggests: Object.entries(KINDS).map(([value, words]) => ({ value, words: said(words) })),
      ...starts(facet?.kind),
    }),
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
    whomIn(view, "party", "screen.proceeding.party", "screen.proceeding.party-help"),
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
  const { settings: asIs, running, subject } = stood;
  const isElsewhere = !(subject.of === "register" && subject.about?.of === "proceeding");
  return layout(
    "box",
    note("screen.proceeding.register-stood"),
    inLine(
      identifier(registerIn(stood) ?? ""),
      said(codeWord("standing", asIs.every)),
      said(codeWord("following", asIs.access)),
      ...(running.runs ? [] : running.why.map((why) => said(codeWord("following", why)))),
    ),
    isElsewhere ? note("screen.proceeding.register-stood-elsewhere") : null,
  );
};

/** Giving a copy of a register that no unattended reading reaches, once the member has captured it. */
export const aCopy = (view: ProceedingView, followed: readonly Follow[]): View => {
  const { memory, remember } = view;
  return form(
    note("screen.proceeding.copy-says"),
    layout("links", link(ELSEWHERE.add, withIcon("add", said("screen.proceeding.copy-capture")))),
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

// ---- its orders ----

const judgments = (judged: readonly Judged[]): readonly Choice[] =>
  judged.map(({ norm, form: is, citation }) => ({
    value: norm,
    words: together(said(codeWord("judgments", is)), called(`: ${citation}`)),
  }));

// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
export function anOrder(view: ProceedingView, proceeding: string, forum: EntityId, judged: readonly Judged[]): View {
  const { memory, remember, readings } = view;
  const { made, from } = memory;
  return form(
    field({
      name: `from-${made}`,
      label: "screen.proceeding.order-from",
      takes: {
        one: [
          { value: "court", words: said("screen.proceeding.order-from-decision") },
          { value: "recommendation", words: said("screen.proceeding.order-from-report") },
        ],
      },
      choices: "plain",
      atOnce: { stands: from, choose: (value) => remember({ from: value }) },
    }),
    from === "court"
      ? judged.length === 0
        ? note("screen.proceeding.no-decisions")
        : menu(`order-${made}`, "screen.proceeding.which-order", judgments(judged))
      : null,
    whomIn(view, "obligor", "screen.proceeding.obligor", "screen.proceeding.obligor-help"),
    field({ name: `act-${made}`, label: "screen.proceeding.order-act", takes: "lines", ownWords: true }),
    field({
      name: `clause-${made}`,
      label: "screen.proceeding.order-clause",
      help: "screen.proceeding.order-clause-help",
      takes: "line",
    }),
    field({ name: `by-${made}`, label: "screen.proceeding.order-by", takes: "day" }),
    sourceIn(view, "screen.proceeding.order-source"),
    layout(
      "acts",
      act(OPS.declareObligation, {
        key: "order",
        label: "screen.proceeding.hold-order",
        tone: "primary",
        args: ({ typed, chosen }) => {
          const [what, clause, by] = ["act", "clause", "by"].map((name) => typed(`${name}-${made}`).trim());
          const [obligor, source, order] = [memory.whom.obligor.chosen, memory.source.chosen, chosen(`order-${made}`)];
          if (from === "") return { missing: "screen.proceeding.order-from-needed" };
          if (from === "court" && !order) return { missing: "screen.proceeding.order-needed" };
          if (obligor === null) return { missing: "screen.proceeding.obligor-needed" };
          if (!what) return { missing: "screen.proceeding.order-act-needed" };
          if (!clause) return { missing: "screen.proceeding.order-clause-needed" };
          if (!by) return { missing: "screen.proceeding.order-by-needed" };
          if (source === null) return { missing: "screen.subject.source-needed" };
          // canon:5zvp8j — Every wait says by when; dates are written out, and times carry their zone
          const place = zoneIn(atTimes(readings.zone));
          if ("missing" in place) return place;
          return {
            clause,
            fields: {
              modality: "duty",
              obligor: obligor.id,
              obligee: null,
              actingFor: null,
              performance: { act: what, moneyFacts: [], reaches: [] },
              source:
                from === "court"
                  ? { kind: "court", norm: order, path: null }
                  : { kind: "recommendation", cites: source.passage, by: forum },
              commitsTo: null,
              trigger: { kind: "date", date: { value: by, precision: "day", zone: place.zone } },
              // The day is the one the order or the report states, cited: of the four bases a duty takes, the stated one.
              due: { basis: "commitment", date: null, cites: source.passage },
              exceptions: [],
              enforcer: null,
              observers: [],
              matter: { proceeding },
              reported: [],
              delegation: null,
              reviews: null,
              focus: null,
            },
          };
        },
        then: () => remember(recorded(memory)),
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

/** Finding a law or rule the record holds by its citation, and the part of it that a decision reads. */
function chooseLaw({ memory, remember, readings }: ProceedingView): View {
  const { law, made } = memory;
  if (law.chosen !== null)
    return layout(
      "stack",
      strong(said("screen.proceeding.law")),
      layout("box", called(law.chosen.citation)),
      state(atTimes(readings.law) ?? { is: "waiting" }, ({ portions }) =>
        portions.length === 0
          ? note("screen.proceeding.law-no-parts")
          : menu(
              `portion-${made}`,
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
        does: ({ typed }) => remember({ law: { words: typed("law-words").trim(), chosen: null } }),
      }),
    ),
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
export function aLink(view: ProceedingView, judged: readonly Judged[]): ViewPart {
  const { memory, remember } = view;
  const { made } = memory;
  if (judged.length === 0) return note("screen.proceeding.no-decisions");
  return form(
    menu(`decision-${made}`, "screen.proceeding.which-decision", judgments(judged)),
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
        args: ({ chosen, reason }) => {
          const [norm, kind, path] = ["decision", "link", "portion"].map((name) => chosen(`${name}-${made}`));
          const { chosen: law } = memory.law;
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
            reason,
          };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}
