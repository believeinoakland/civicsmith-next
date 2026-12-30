// The AIs there are, by provider and plan, as the list holds them: what each plan costs and binds to, what each AI was
// tested for, how it answers the checks, who receives what is sent, and whether it may be used here. None is recommended:
// providers and plans stand in the order of their names.

import { codeWord } from "@civicsmith/edge-words";
import type { AiPart, PartResult } from "@civicsmith/found-ai-gate";
import type {
  AiProviderId,
  CatalogEntry,
  CheckAnswer,
  ListedPlan,
  ListedStanding,
  PlanTerm,
  PriceLine,
  PrivacyCheck,
  TypicalUse,
  Unattended,
} from "@civicsmith/slice-ai-catalog";
import {
  called,
  day,
  facts,
  fold,
  layout,
  link,
  list,
  moment,
  paragraph,
  said,
  screenAddress,
  strong,
  subsection,
  table,
  tag,
  together,
  turnedAway,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  type AnyAi,
  AT,
  type Catalog,
  callsBetween,
  connectAt,
  doubtShown,
  factShown,
  inLanguage,
  isOwn,
  type Known,
  line,
  listing,
  memberNamed,
  moneyOf,
  moneySpan,
  providerNamed,
  quoted,
  receiversOf,
  sentences,
  sourceOf,
  space,
  told,
  type Whose,
  wayNamed,
} from "./parts.ts";

type Parts = { readonly [P in AiPart]: PartResult };
const partsOf = (given: object): readonly AiPart[] => Object.keys(given) as AiPart[];

/** How the list holds an AI or a plan, where that is anything but simply listed, and why. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
export const standingShown = ({ standing, from, because }: ListedStanding): View | null =>
  standing === "listed"
    ? null
    : together(
        tag(codeWord("ai-catalog", standing), { as: "attention" }),
        space,
        because === null ? null : [said(codeWord("ai-catalog", because)), called(", ")],
        said("screen.ai.since"),
        space,
        moment(from),
      );

/** The same on a line of its own. */
const standingLine = (of: ListedStanding): View | null => {
  const shown = standingShown(of);
  return shown === null ? null : layout("small", shown);
};

/** What a plan's provider says of work nobody is there for, in its words, and what that means for whoever pays. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
export const unattendedShown = (given: Unattended, language: string): View =>
  layout(
    "stack",
    layout(
      "note",
      given.answer === "allowed"
        ? given.condition === null
          ? said("screen.ai.unattended-allowed")
          : sentences(said("screen.ai.unattended-if"), written(inLanguage(given.condition, language)))
        : given.answer === "ruled_out"
          ? said("screen.ai.unattended-ruled-out")
          : sentences(
              together(
                said("screen.ai.unattended-unclear"),
                space,
                said(codeWord("ai-catalog", given.because)),
                called("."),
              ),
              said("screen.ai.unattended-judge"),
            ),
    ),
    ...given.words.map(quoted),
  );

// ---- what an AI was tested for ----

const abilities = (of: PartResult["limits"]): ViewPart =>
  of.length === 0 ? null : [called(" ("), listing(...of.map((one) => said(codeWord("ai-gate", one)))), called(")")];
/** The parts of a verdict, each with what it passed without, or what kept it from passing. */
const partsBy = (parts: Parts, verdict: PartResult["verdict"], why: (result: PartResult) => ViewPart): ViewPart => {
  const those = partsOf(parts).filter((part) => parts[part].verdict === verdict);
  return those.length === 0
    ? null
    : listing(...those.map((part) => [said(codeWord("ai-gate", part)), why(parts[part])]));
};
/** What tests found of an AI, part by part, each verdict apart: there is no one score. */
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
export const partsFound = (parts: Parts): View => {
  const rows = [
    ["screen.ai.passes", partsBy(parts, "passes", () => null)],
    ["screen.ai.passes-with-limits", partsBy(parts, "passes_with_limits", ({ limits }) => abilities(limits))],
    ["screen.ai.not-suitable", partsBy(parts, "not_suitable", ({ below }) => abilities(below))],
    [
      "screen.ai.not-rated",
      partsBy(parts, "not_rated", ({ because }) =>
        because === null ? null : [called(" ("), said(codeWord("ai-gate", because)), called(")")],
      ),
    ],
    ["screen.ai.not-tested", partsBy(parts, "not_tested", () => null)],
  ] as const;
  return facts(rows.flatMap(([name, those]) => (those === null ? [] : [[name, those] as const])));
};

/** What a piece of work of each part has typically taken, where that was measured. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
function typicalShown(typical: { readonly [P in AiPart]: TypicalUse | null }, name: string, language: string): View {
  const measured = partsOf(typical).flatMap((part) => {
    const one = typical[part];
    return one === null ? [] : [{ part, ...one }];
  });
  return fold(
    `typical-${name}`,
    "screen.ai.typical",
    measured.length === 0
      ? layout("small", undetermined(said("screen.ai.no-estimate")))
      : list(
          measured.map(({ part, money, calls, over }) =>
            together(
              said(codeWord("ai-gate", part)),
              called(": "),
              line(
                money === null ? said("screen.ai.no-money") : called(moneySpan(money, language)),
                callsBetween(calls),
                said({ key: "screen.ai.measured-over", values: { count: over } }),
              ),
            ),
          ),
        ),
  );
}

// ---- what a plan says of an AI ----

type OnPlan = {
  readonly prices: Parameters<typeof factShown<readonly PriceLine[]>>[0];
  readonly checks: Extract<AnyAi, { readonly checks: unknown }>["checks"];
};
/** What a plan says of an AI, or an AI of the team's own of itself; `null` where the plan doesn't reach it. */
export const onPlan = (ai: AnyAi, plan: string): OnPlan | null =>
  isOwn(ai) ? ai : (ai.plans.find((one) => one.plan === plan) ?? null);

/** What each thing the provider meters costs. */
export const pricesShown = (prices: readonly PriceLine[], language: string): View =>
  prices.length === 0
    ? said("screen.ai.prices-none")
    : list(
        prices.map(({ metered, units, price, aboveInput }) =>
          together(
            said(codeWord("ai-catalog", metered)),
            called(": "),
            said({
              key:
                metered === "search"
                  ? "screen.ai.price-search"
                  : aboveInput === null
                    ? "screen.ai.price"
                    : "screen.ai.price-above",
              values: {
                price: moneyOf(price, language),
                units: units.toLocaleString(language),
                above: aboveInput?.toLocaleString(language) ?? null,
              },
            }),
          ),
        ),
      );

/** An answer to a check, its exceptions whole. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
export const answerShown = ({ met, exceptions }: CheckAnswer): ViewPart => [
  strong(said(codeWord("ai-catalog.check-answer.met", met))),
  ...exceptions.map((one) => [called(": "), written(one)]),
];
type Checked = {
  readonly key: string;
  readonly name: ViewPart;
  readonly answer: ViewPart;
  readonly unknown: ViewPart;
  readonly source: ViewPart;
};
/** How an AI answers each check there is: the seven Civicsmith suggests, by what its provider states, and those the team
 *  wrote, by what an administrator recorded. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
export function checksShown(ai: AnyAi, checks: OnPlan["checks"], { catalog }: Known, name: string): View {
  const suggested = (Object.keys(checks) as PrivacyCheck[]).map((check): Checked => {
    const fact = checks[check];
    return {
      key: check,
      name: said(codeWord("ai-catalog", check)),
      answer: fact.known ? answerShown(fact.value) : null,
      unknown: fact.known ? null : said("screen.ai.not-known"),
      source: fact.known ? [sourceOf(fact), fact.quote === null ? null : [space, written(fact.quote)]] : null,
    };
  });
  const own = (catalog?.teamChecks ?? []).map(({ check, words, answers }): Checked => {
    const answer = answers.find((one) => one.ai === ai.ai);
    return {
      key: check,
      name: written(words),
      answer: answer === undefined ? null : answerShown(answer.answer),
      unknown: answer === undefined ? said("screen.ai.check-unanswered") : null,
      source:
        answer === undefined
          ? null
          : [memberNamed(answer.by), called(", "), moment(answer.at), called(": "), written(answer.basis)],
    };
  });
  return table({
    name: `checks-${name}`,
    rows: [...suggested, ...own],
    key: ({ key }) => key,
    columns: [
      { heading: "screen.ai.check", cell: (one) => one.name },
      { heading: "screen.ai.answer", cell: ({ answer }) => answer, undetermined: ({ unknown }) => unknown },
      { heading: "screen.ai.source", cell: ({ source }) => source },
    ],
  });
}

// ---- whether it may be used here ----

type Reason = CatalogEntry["notOffered"][AiPart][number];
/** Why an AI isn't offered for a piece of work, in words. */
export const reasonShown = (reason: Reason, { catalog, language }: Known): ViewPart => [
  said(codeWord("ai-catalog.not-offered.why", reason.why)),
  "by" in reason ? [space, said(codeWord("ai-catalog.not-offered.by", reason.by))] : null,
  "check" in reason
    ? [called(": "), checkNamed(reason.check, catalog)]
    : reason.why === "model_gone"
      ? [
          called(" ("),
          called(
            inLanguage(catalog?.plans.find(({ plan }) => plan === reason.plan)?.name ?? {}, language) || reason.plan,
          ),
          called(")"),
        ]
      : null,
];
/** A check by its words: one Civicsmith suggests, or one the team wrote. */
export const checkNamed = (check: string, catalog: Catalog | null): View => {
  const own = catalog?.teamChecks.find((one) => String(one.check) === check);
  return own === undefined ? said(codeWord("ai-catalog", check as PrivacyCheck)) : written(own.words);
};
/** For what an AI may be used here, and for what else it isn't, with every reason: one that holds for all parts once.
 *  What a test of a part itself found stands with the tests. */
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
function offeredShown({ notOffered }: Pick<CatalogEntry, "notOffered">, known: Known): View {
  const all = partsOf(notOffered);
  const offered = all.filter((part) => notOffered[part].length === 0);
  const reasons = new Map<string, { readonly reason: Reason; readonly parts: AiPart[] }>();
  for (const part of all)
    for (const reason of notOffered[part]) {
      if ("part" in reason) continue;
      const key = JSON.stringify(reason);
      const held = reasons.get(key) ?? { reason, parts: [] };
      held.parts.push(part);
      reasons.set(key, held);
    }
  const partsSaid = (parts: readonly AiPart[]): View =>
    listing(...parts.map((part) => said(codeWord("ai-gate", part))));
  return facts([
    [
      "screen.ai.usable-for",
      offered.length === 0
        ? said("screen.ai.usable-none")
        : offered.length === all.length
          ? said("screen.ai.usable-all")
          : partsSaid(offered),
    ],
    ...[...reasons.values()].map(
      ({ reason, parts }) =>
        [
          "screen.ai.usable-not",
          [
            reasonShown(reason, known),
            parts.length === all.length ? null : [called(" ("), partsSaid(parts), called(")")],
          ],
        ] as const,
    ),
  ]);
}

// ---- an AI, and a plan ----

/** One AI, as a plan reaches it. */
// canon:a77h97 — AI providers
function aiOf(entry: CatalogEntry, plan: ListedPlan, known: Known): View {
  const { ai } = entry;
  const name = `${plan.plan}-${ai.ai}`;
  const stated = onPlan(ai, plan.plan);
  const asked = isOwn(ai) ? [] : (ai.plans.find((one) => one.plan === plan.plan)?.asked ?? []);
  const forms = isOwn(ai) ? [] : ai.forms.filter(({ adapter }) => asked.some((one) => one.adapter.name === adapter));
  return layout(
    "stack",
    paragraph(strong(called(ai.name)), isOwn(ai) ? [space, tag("screen.ai.own")] : null),
    isOwn(ai) ? null : standingLine(ai.standing),
    layout("small", receiversOf(known, [ai.ai])),
    facts([
      [
        "screen.ai.made-by",
        isOwn(ai)
          ? called(ai.developer)
          : line(
              called(ai.developer.name),
              factShown(ai.developer.place, (place) => called(place)),
            ),
      ],
      ...(isOwn(ai) || !ai.endsOn.known ? [] : ([["screen.ai.ends-on", day(ai.endsOn.value)]] as const)),
      [
        "screen.ai.prices",
        stated === null ? null : factShown(stated.prices, (all) => pricesShown(all, known.language)),
      ],
    ]),
    offeredShown(entry, known),
    isOwn(ai)
      ? ai.result === null
        ? layout("small", said("screen.ai.never-tested"))
        : layout(
            "stack",
            layout("small", said("screen.ai.tested-by-team"), space, day(ai.result.day)),
            partsFound(ai.result.parts),
          )
      : layout(
          "stack",
          ...forms.map(({ adapter, parts, typical }) =>
            layout(
              "stack",
              // Asked in another form an AI may do otherwise, so what was found is said of the way of connecting.
              forms.length === 1
                ? null
                : layout(
                    "small",
                    listing(
                      ...asked
                        .filter((one) => one.adapter.name === adapter)
                        .flatMap(({ ways }) => ways.map((way) => said(codeWord("ai-catalog", way)))),
                    ),
                  ),
              partsFound(parts),
              typicalShown(typical, `${name}-${adapter}`, known.language),
            ),
          ),
          forms.length === 0 ? layout("small", said("screen.ai.no-tests")) : null,
        ),
    stated === null ? null : fold(`checks-${name}`, "screen.ai.checks", checksShown(ai, stated.checks, known, name)),
  );
}

/** One of a provider's terms: the document, from when it holds where that is still to come, and its words. */
export const quotedTerm = ({ document, quote, page, read, takesEffect }: PlanTerm): View =>
  layout(
    "stack",
    paragraph(
      strong(called(document)),
      takesEffect === null ? null : [called(" · "), said("screen.ai.term-from"), space, day(takesEffect)],
    ),
    quoted({ text: quote, page, read }),
  );
/** A provider's terms, there to be opened or not; nothing rests on their being read. */
// canon:n9zdvd — Each provider's binding terms are shown at connection as optional reading, and restrict only what they unambiguously rule out
export const termsShown = ({ plan, terms }: ListedPlan): View | null =>
  terms.length === 0 ? null : fold(`terms-${plan}`, "screen.ai.terms", layout("stack", ...terms.map(quotedTerm)));

/** The warning of a plan whose provider may read what is sent and train on it. */
// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
export const trainingWarning = ({ trainsOnContent }: ListedPlan, language: string): View | null =>
  trainsOnContent === null
    ? null
    : turnedAway(strong(said("screen.ai.trains")), space, written(inLanguage(trainsOnContent.warning, language)));

/** Whether a plan can be connected now. */
export const connectable = ({ standing, ways }: ListedPlan): boolean =>
  ways.length > 0 && (standing.standing === "listed" || standing.standing === "watch");

/** One plan: what is paid and how, what it binds to, the AIs it reaches, and the way to connect it for `whose`, `null`
 *  where whoever reads it may connect none. */
// canon:a77h97 — AI providers
function planShown(plan: ListedPlan, whose: Whose | null, known: Known): View {
  const reached = (known.catalog?.entries ?? []).filter(({ ai }) =>
    isOwn(ai) ? ai.plan === plan.plan : ai.plans.some((one) => one.plan === plan.plan),
  );
  const unattended = plan.unattended.map((given) =>
    layout(
      "stack",
      plan.unattended.length === 1 ? null : layout("small", listing(...given.ways.map((way) => wayNamed(way, plan)))),
      unattendedShown(given, known.language),
    ),
  );
  return fold(
    `plan-${plan.plan}`,
    {
      key: "screen.ai.plan-named",
      values: {
        name: inLanguage(plan.name, known.language),
        kind: { key: codeWord("ai-catalog.listed-plan.kind", plan.kind) },
      },
    },
    layout(
      "box",
      standingLine(plan.standing),
      trainingWarning(plan, known.language),
      doubtShown(plan.plan, known),
      facts([
        ["screen.ai.ways", listing(...plan.ways.map((way) => wayNamed(way, plan)))],
        ["screen.ai.cost", said(codeWord("ai-catalog.listed-plan.money", plan.money))],
        ...(plan.freeEachDay === null
          ? []
          : ([
              ["screen.ai.free", factShown(plan.freeEachDay, (most) => called(moneyOf(most, known.language)))],
            ] as const)),
      ]),
      ...(reached.length === 0
        ? [layout("small", said("screen.ai.reaches-none"))]
        : reached.map((entry) => aiOf(entry, plan, known))),
      fold(`unattended-${plan.plan}`, "screen.ai.unattended", layout("stack", ...unattended)),
      termsShown(plan),
      whose === null || !connectable(plan)
        ? null
        : layout("acts", link(connectAt(plan.plan, whose), said("screen.ai.connect"), { as: "primary" })),
    ),
  );
}

// ---- the list ----

/** How old the list is, what of it can't be read, and that none is held. */
// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
export function listStands({ list: held }: Catalog, language: string): View {
  if (held === null)
    return told("refused", strong(said("screen.ai.list-none")), space, said("screen.ai.list-none-says"));
  const { issued, fetched, old, newerUnread, unread } = held;
  return layout(
    "stack",
    old ? told("clock", strong(said("screen.ai.list-old")), space, said("screen.ai.list-old-says")) : null,
    newerUnread ? told("refused", said("screen.ai.list-newer")) : null,
    layout(
      "small",
      together(said("screen.ai.list-of"), space, moment(issued)),
      called(" · "),
      fetched === null
        ? said("screen.ai.list-shipped")
        : together(said("screen.ai.list-fetched"), space, moment(fetched)),
    ),
    unread.length === 0
      ? null
      : layout(
          "small",
          said("screen.ai.list-unreadable"),
          space,
          listing(
            ...[...unread]
              .sort((one, other) => byName(one.name ?? one.id, other.name ?? other.id, language))
              .map(({ id, name }) => called(name ?? id)),
          ),
        ),
  );
}
const byName = (one: string, other: string, language: string): number => one.localeCompare(other, language);

/** Every plan there is, under its provider, both by name, each folded, with the way to connect it for `whose`. */
// canon:a77h97 — AI providers
export function catalogShown(catalog: Catalog, whose: Whose | null, known: Known): View {
  const { language } = known;
  const named = (plan: ListedPlan): string => inLanguage(plan.name, language);
  const providers = [...new Set(catalog.plans.map(({ provider }) => provider))].sort((one, other) =>
    byName(providerNamed(known, one), providerNamed(known, other), language),
  );
  const plansOf = (id: AiProviderId): readonly ListedPlan[] =>
    catalog.plans
      .filter(({ provider }) => provider === id)
      .sort((one, other) => byName(named(one), named(other), language));
  return layout(
    "stack",
    ...providers.map((id) => {
      const page = catalog.providers.find(({ provider }) => provider === id)?.page;
      return subsection(
        { key: "screen.ai.provider-named", values: { provider: providerNamed(known, id) } },
        ...plansOf(id).map((plan) => planShown(plan, whose, known)),
        page === undefined ? null : layout("small", link(page, said("screen.ai.provider-page"))),
      );
    }),
  );
}

/** The ways to a test of an AI that isn't listed, for whoever may make one, and to what other teams' tests found. */
// canon:a77h97 — AI providers
export const beyondList = (mayTest: boolean): View =>
  layout(
    "links",
    mayTest ? link(screenAddress(AT.test), withIcon("machine", said("screen.test-ai.title"))) : null,
    link(screenAddress(AT.results), withIcon("document", said("screen.ai-results.title"))),
  );
