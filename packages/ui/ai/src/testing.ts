// Test an AI that isn't listed: the AIs the team brings itself, what a test of one costs and what it may spend, how far it
// is, what it found part by part, and what its sealed results hold before they are sent or not.

import { codeWord } from "@civicsmith/edge-words";
import type { AiPart, PartResult } from "@civicsmith/found-ai-gate";
import type { AiTest, AiTestId, OwnAi, SecretForm } from "@civicsmith/slice-ai-catalog";
import type { IconName } from "@civicsmith/ui-assets";
import {
  type Ask,
  act,
  called,
  each,
  empty,
  facts,
  field,
  fold,
  form,
  heading,
  identifier,
  layout,
  link,
  look,
  meter,
  moment,
  type Phrase,
  press,
  type Reading,
  refreshed,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  table,
  tag,
  together,
  toKeep,
  turnedAway,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type KeyStore, keyFirst, type LastingBegun, lacksKey } from "./lasting.ts";
import { type Answer, OPS } from "./ops.ts";
import { currencyOf, NOTHING_STATED, ownShown, type RemovedAi, type Stated, statingForm, waitsForKey } from "./own.ts";
import {
  AT,
  type Catalog,
  connectAt,
  done,
  estimateShown,
  fieldsOf,
  isOwn,
  isUnderWay,
  KEYHOLDER_LIMITS,
  type Known,
  keyGiven,
  limitsTold,
  listing,
  memberNamed,
  moneyOf,
  type Saved,
  sentences,
  space,
  totalsSaid,
} from "./parts.ts";

type Reads = {
  readonly catalog: Catalog;
  /** The team's tests, and what the sealed results of the one shown hold while it isn't settled whether they are sent. */
  readonly tests: {
    readonly given: readonly AiTest[];
    readonly each: readonly Reading<Answer<"aiTestHolds">>[];
  };
  readonly estimate: Answer<"estimateTest">;
  readonly keyStore: KeyStore;
};
type Memory = Saved & {
  readonly stated: Stated;
  readonly lasting: LastingBegun | null;
  /** The parts to test, once they were chosen. */
  readonly parts: readonly AiPart[];
  /** The form by which the key of a test just started is given, answered once. */
  readonly give: { readonly test: AiTestId; readonly form: SecretForm } | null;
  /** The test looked at, where it isn't the newest. */
  readonly looked: AiTestId | null;
  readonly removed: RemovedAi | null;
};
type Testing = ScreenView<Reads, Memory>;

const missing = (what: Phrase) => ({ missing: what });
const PARTS = {
  ask: true,
  draft: true,
  transcribe: true,
  check: true,
  interview: true,
  case_account: true,
  explain_rule: true,
  investigate: true,
  extract: true,
  explore: true,
} as const satisfies Record<AiPart, true>;
const EVERY = Object.keys(PARTS) as readonly AiPart[];

const knownOf = ({ readings: { catalog }, liking }: Testing): Known => ({
  catalog: catalog?.is === "read" ? catalog.value : null,
  language: liking.language,
  projects: [],
});
const testsOf = (all: readonly AiTest[], ai: string): readonly AiTest[] => all.filter((one) => one.ai === ai);
/** The test shown of an AI: the one looked at, or the newest. */
const shownOf = (all: readonly AiTest[], ai: string | null, looked: AiTestId | null): AiTest | null => {
  const its = ai === null ? [] : testsOf(all, ai);
  return its.find(({ test }) => test === looked) ?? its[0] ?? null;
};
/** Whether it is still to be settled whether a test's results are sent. */
const isToSettle = ({ parts, unsealed, sent }: AiTest): boolean => parts !== null && unsealed === null && sent === null;

const REACHED = {
  running: "plain",
  stopping: "attention",
  found: "good",
  stopped: "plain",
  failed: "attention",
} as const satisfies Record<AiTest["state"], "plain" | "attention" | "good">;
const STATES = {
  running: "screen.test-ai.state-running",
  stopping: "screen.test-ai.state-stopping",
  found: "screen.test-ai.state-found",
  stopped: "screen.test-ai.state-stopped",
  failed: "screen.test-ai.state-failed",
} as const satisfies Record<AiTest["state"], Phrase>;
const stateTag = ({ state }: AiTest): View => tag(STATES[state], { as: REACHED[state] });

// ---- what a test costs, and running one ----

/** Choosing the parts to test, by which the cost is then told. */
const choosing = (view: Testing): View => {
  const cost = (
    label: Phrase,
    means: Phrase,
    parts: (ticked: readonly string[]) => readonly string[],
    primary = false,
  ) =>
    press({
      label,
      means,
      ...(primary ? { tone: "primary" as const } : {}),
      does: ({ ticked }) => view.remember({ parts: parts(ticked("parts")) as readonly AiPart[] }),
    });
  return form(
    field({
      name: "parts",
      label: "screen.test-ai.parts",
      help: "screen.test-ai.parts-help",
      takes: { any: EVERY.map((part) => ({ value: part, words: said(codeWord("ai-gate", part)) })) },
      choices: "plain",
    }),
    layout(
      "acts",
      cost("screen.test-ai.cost-these", "screen.test-ai.cost-these-means", (ticked) => ticked, true),
      cost("screen.test-ai.cost-all", "screen.test-ai.cost-all-means", () => EVERY),
    ),
  );
};

const CEILING = /^(?=.*[1-9])\d+(\.\d+)?$/;
const NAME_MOST = 80;
/** What testing the parts chosen would cost, the most it may spend, and starting it. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:jg6v82 — Test an AI that isn't listed
function running(view: Testing, own: OwnAi, currency: string): View {
  const { memory, remember, liking, readings } = view;
  const { parts } = memory;
  if (parts.length === 0) return choosing(view);
  const mayTakeKey = field({
    name: "with-key",
    label: "screen.test-ai.with-key",
    takes: {
      one: [
        { value: "yes", words: said("screen.test-ai.takes-key-yes") },
        { value: "no", words: said("screen.test-ai.takes-key-no") },
      ],
    },
    choices: "plain",
  });
  return form(
    layout(
      "small",
      said("screen.test-ai.parts-chosen"),
      space,
      listing(...parts.map((part) => said(codeWord("ai-gate", part)))),
    ),
    layout(
      "acts",
      press({
        label: "screen.test-ai.parts-again",
        means: "screen.test-ai.parts-again-means",
        tone: "quiet",
        does: () => remember({ parts: [] }),
      }),
    ),
    state(readings.estimate, (estimate) =>
      layout(
        "sheet",
        row({
          mark: withIcon("money"),
          words: [said("screen.test-ai.would-cost"), space, strong(estimateShown(estimate, liking.language))],
        }),
      ),
    ),
    field({
      name: "ceiling",
      label: { key: "screen.test-ai.ceiling", values: { currency } },
      help: "screen.test-ai.ceiling-help",
      takes: "line",
      most: 20,
    }),
    own.takesKey ? null : mayTakeKey,
    layout("stack", layout("small", said("screen.test-ai.key-told")), limitsTold(KEYHOLDER_LIMITS)),
    field({
      name: "named",
      label: "screen.test-ai.named",
      help: ["screen.test-ai.named-help", "screen.test-ai.named-sealed"],
      takes: "line",
      most: NAME_MOST,
    }),
    layout(
      "acts",
      act(OPS.startTest, {
        tone: "primary",
        reason: "none",
        password: true,
        label: "screen.test-ai.run",
        args: ({ typed, chosen, password }) => {
          const ceiling = typed("ceiling").trim();
          if (!CEILING.test(ceiling)) return missing("screen.test-ai.ceiling-needed");
          const asks = chosen("with-key");
          if (!own.takesKey && asks === null) return missing("screen.test-ai.with-key-needed");
          const withKey = own.takesKey || asks === "yes";
          return {
            ai: own.ai,
            parts,
            withKey,
            ceiling: { amount: ceiling, currency },
            named: typed("named").trim() || null,
            limitsTold: withKey ? KEYHOLDER_LIMITS : [],
            password,
          };
        },
        then: ({ written: { test, give } }) =>
          remember({
            parts: [],
            looked: null,
            give: give === null ? null : { test: test.test, form: give },
          }),
      }),
    ),
    layout("small", said("screen.test-ai.sends-nothing")),
  );
}

// ---- a test under way ----

/** What a test spent so far, against its ceiling. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
function spentShown({ spent, ceiling }: AiTest, language: string): View {
  const known = spent.money.find(({ currency }) => currency === ceiling.currency);
  return layout(
    "stack",
    known === undefined
      ? null
      : meter({
          says: said({
            key: "screen.ai.used-of",
            values: { used: moneyOf(known, language), limit: moneyOf(ceiling, language) },
          }),
          used: Number(known.amount),
          limit: Number(ceiling.amount),
          small: true,
        }),
    layout(
      "small",
      sentences(
        together(said("screen.test-ai.spent"), called(": "), totalsSaid(spent, language), called(".")),
        said({ key: "screen.test-ai.stops-at", values: { ceiling: moneyOf(ceiling, language) } }),
      ),
    ),
  );
}
const begunBy = ({ by, at }: AiTest): View =>
  layout("small", said("screen.test-ai.begun-by"), space, memberNamed(by), called(", "), moment(at));

/** How far a test is, part by part, what it spent, and stopping it. Which parts were asked for isn't told until it
 *  ends, so only those that are done are named. `isGone` says that its AI was removed, which nothing else on the page
 *  then tells. */
// canon:jg6v82 — Test an AI that isn't listed
function underWay(test: AiTest, { memory, liking }: Testing, isGone: boolean): View {
  const give = memory.give?.test === test.test ? memory.give.form : null;
  return section(
    "screen.test-ai.under-way",
    layout(
      "stack",
      isGone ? layout("note", said("screen.test-ai.of-gone"), space, identifier(test.ai)) : null,
      give === null || test.state === "stopping" ? null : keyGiven(give, "screen.test-ai.key"),
      test.state === "stopping"
        ? turnedAway(strong(said("screen.test-ai.stopping")), space, said("screen.test-ai.stopping-says"))
        : null,
      begunBy(test),
      layout(
        "sheet",
        ...test.partsDone.map((part) =>
          row({
            key: part,
            mark: withIcon("accepted"),
            words: strong(said(codeWord("ai-gate", part))),
            end: tag("screen.test-ai.part-done", { as: "good" }),
          }),
        ),
        row({ key: "rest", mark: withIcon("clock"), words: said("screen.test-ai.parts-wait") }),
      ),
      spentShown(test, liking.language),
      give === null && test.partsDone.length === 0 && test.state === "running"
        ? layout("small", said("screen.test-ai.key-lost"))
        : null,
      test.state === "stopping"
        ? null
        : layout("acts", act(OPS.stopTest, { key: test.test, reason: "none", args: () => ({ test: test.test }) })),
      layout("note", said("screen.test-ai.leave")),
    ),
  );
}

// ---- what a test found ----

const MARKS = {
  passes: "accepted",
  passes_with_limits: "tension",
  not_suitable: "refused",
  not_rated: "unrated",
  not_tested: "unrated",
} as const satisfies Record<PartResult["verdict"], IconName>;
const LOOKS = {
  passes: "good",
  passes_with_limits: "plain",
  not_suitable: "attention",
  not_rated: "plain",
  not_tested: "plain",
} as const satisfies Record<PartResult["verdict"], "good" | "plain" | "attention">;
type Ability = PartResult["limits"][number];
const abilitiesOf = (lead: Phrase, all: readonly Ability[]): ViewPart =>
  all.length === 0 ? null : together(said(lead), space, listing(...all.map((one) => said(codeWord("ai-gate", one)))));
const PERCENT = 100;
/** Each figure behind a verdict, never without its counts and the span the true share lies in. */
// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
const figuresShown = (part: AiPart, { figures }: PartResult): View | null => {
  const all = Object.entries(figures) as [Ability, NonNullable<PartResult["figures"][Ability]>][];
  return all.length === 0
    ? null
    : fold(
        `figures-${part}`,
        "screen.test-ai.figures",
        facts(
          all.map(([ability, { met, of, low, high }]) => [
            codeWord("ai-gate", ability),
            said({
              key: "screen.test-ai.figure",
              values: { met, of, low: Math.floor(low * PERCENT), high: Math.ceil(high * PERCENT) },
            }),
          ]),
        ),
      );
};
/** The result of a test, a row for each part that was tried. */
// canon:jg6v82 — Test an AI that isn't listed
const partRows = (parts: NonNullable<AiTest["parts"]>): View => {
  const tried = EVERY.filter((part) => parts[part].verdict !== "not_tested");
  const untried = EVERY.filter((part) => parts[part].verdict === "not_tested");
  return layout(
    "stack",
    layout(
      "sheet",
      ...tried.map((part) => {
        const { verdict, limits, below, because } = parts[part];
        return row({
          key: part,
          mark: withIcon(MARKS[verdict]),
          words: strong(said(codeWord("ai-gate", part))),
          beneath: [
            abilitiesOf("screen.test-ai.without", limits),
            abilitiesOf("screen.test-ai.below", below),
            because === null ? null : said(codeWord("ai-gate", because)),
          ],
          end: tag(codeWord("ai-gate", verdict), { as: LOOKS[verdict] }),
          says: figuresShown(part, parts[part]),
        });
      }),
    ),
    untried.length === 0
      ? null
      : layout(
          "small",
          said("screen.ai.not-tested"),
          called(": "),
          listing(...untried.map((part) => said(codeWord("ai-gate", part)))),
        ),
  );
};
/** Why a test ended before everything was asked, or came to nothing. */
const endedBecause = ({ because }: AiTest): View | null =>
  because === null
    ? null
    : said(because === "test_not_known" ? codeWord("ai-catalog", because) : codeWord("ai-tester", because));

/** What came of a test that has ended, and the way to an account for its AI. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
function foundShown(test: AiTest, own: OwnAi | null, language: string): View {
  const { parts, disclosure } = test;
  const usable = parts !== null && EVERY.some((part) => ["passes", "passes_with_limits"].includes(parts[part].verdict));
  return section(
    "screen.test-ai.result",
    layout(
      "stack",
      parts === null
        ? turnedAway(strong(said("screen.test-ai.nothing-found")), space, endedBecause(test))
        : test.because === null
          ? null
          : layout("note", strong(said("screen.test-ai.ended-early")), space, endedBecause(test)),
      begunBy(test),
      parts === null ? null : partRows(parts),
      parts === null
        ? null
        : layout("note", said("screen.test-ai.reported"), space, said("screen.test-ai.reported-says")),
      spentShown(test, language),
      disclosure === null
        ? null
        : fold(
            `opening-${test.test}`,
            "screen.ai.opening",
            layout(
              "stack",
              written(disclosure.said),
              disclosure.replied === null
                ? layout("small", said("screen.ai.opening-no-reply"))
                : layout("stack", layout("small", said("screen.ai.opening-reply")), written(disclosure.replied)),
            ),
          ),
      parts === null || own === null
        ? null
        : usable
          ? layout("acts", link(connectAt(own.plan, "team"), said("screen.test-ai.connect"), { as: "button" }))
          : layout("note", said("screen.test-ai.not-usable")),
    ),
  );
}

// ---- sending the results, or not ----

/** Exactly what the sealed results hold, then sending them or not; or what became of them. */
// canon:jg6v82 — Test an AI that isn't listed
function sending(test: AiTest, [holds]: Reads["tests"]["each"]): View | null {
  if (test.parts === null) return null;
  const { test: id, sent, unsealed, named } = test;
  const settled =
    unsealed !== null
      ? layout("note", said("screen.test-ai.unsealed"), space, said(codeWord("ai-tester", unsealed)))
      : sent === null
        ? null
        : sent
          ? done("screen.test-ai.sent")
          : layout("note", said("screen.test-ai.kept"));
  return section(
    "screen.test-ai.sending",
    settled ??
      layout(
        "stack",
        layout("note", said("screen.test-ai.sending-says")),
        layout("small", said("screen.test-ai.sending-holds"), space, said("screen.test-ai.sending-not")),
        layout(
          "small",
          named === null
            ? said("screen.test-ai.sending-unnamed")
            : said({ key: "screen.test-ai.sending-named", values: { name: named } }),
        ),
        holds === undefined
          ? null
          : state(holds, ({ holds: all }) =>
              together(
                all === null
                  ? layout("note", undetermined(said("screen.test-ai.sending-too-long")))
                  : toKeep({ text: JSON.stringify(all, null, 2), file: `${id}.json` }),
                layout(
                  "acts",
                  act(OPS.sendTestResults, {
                    key: id,
                    label: "screen.test-ai.send",
                    tone: "primary",
                    phone: "larger",
                    reason: "none",
                    args: () => ({ test: id }),
                  }),
                  act(OPS.keepTestResults, {
                    key: id,
                    label: "screen.test-ai.send-not",
                    reason: "none",
                    args: () => ({ test: id }),
                  }),
                ),
              ),
            ),
      ),
  );
}

// ---- the team's AIs, and one of them ----

/** The tests of an AI before or after the one shown, each with a way to see it. */
const otherTests = (its: readonly AiTest[], shown: AiTest, view: Testing): View | null =>
  its.length < 2
    ? null
    : fold(
        "other-tests",
        "screen.test-ai.other-tests",
        table({
          name: "tests",
          rows: its.filter(({ test }) => test !== shown.test),
          key: ({ test }) => test,
          columns: [
            { heading: "screen.test-ai.begun", cell: ({ at }) => moment(at) },
            { heading: "screen.test-ai.begun-by", cell: ({ by }) => memberNamed(by) },
            { heading: "screen.test-ai.came-to", cell: (one) => stateTag(one) },
            { heading: "screen.test-ai.spent", cell: ({ spent }) => totalsSaid(spent, view.liking.language) },
          ],
          panel: ({ test }) =>
            layout(
              "acts",
              press({
                key: test,
                label: "screen.test-ai.look",
                means: "screen.test-ai.look-means",
                does: () => view.remember({ looked: test }),
              }),
            ),
        }),
      );

const savesOf = ({ memory, remember, go, now, readings }: Testing) => ({
  fields: fieldsOf({ memory, remember }),
  chosen: memory.stated,
  choose: (some: Partial<Stated>) => remember({ stated: { ...memory.stated, ...some } }),
  saved: ({ ai }: OwnAi) => {
    remember({ stated: NOTHING_STATED });
    go(screenAddress(AT.test, { subject: ai }));
  },
  now,
  lacksKey: lacksKey(readings.keyStore),
});

/** The team's own key, asked for before an AI that takes a key is added, since the gateway is told of that by it. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
function keyBefore({ memory, remember, readings: { keyStore } }: Testing): View | null {
  if (!lacksKey(keyStore) || !waitsForKey({ chosen: memory.stated, lacksKey: true })) return null;
  const begin = (lasting: LastingBegun | null) => remember({ lasting });
  return keyFirst(keyStore.value, { begun: memory.lasting, begin, administers: true });
}

/** One AI of the team's own: what it is, its test, and what became of the results. */
function one(view: Testing, own: OwnAi, tests: Reads["tests"], known: Known): View {
  const { memory, remember, liking } = view;
  const its = testsOf(tests.given, own.ai);
  const shown = shownOf(tests.given, own.ai, memory.looked);
  const currency = currencyOf(own);
  const test = its.find(isUnderWay);
  return together(
    layout(
      "sheet",
      row({
        mark: withIcon("machine"),
        words: [strong(called(own.name)), space, tag("screen.ai.own")],
        beneath: [shown === null ? said("screen.ai.never-tested") : stateTag(shown)],
      }),
    ),
    section(
      "screen.test-ai.what",
      ownShown(own, savesOf(view), (removed) => remember({ removed }), known),
    ),
    test === undefined ? null : underWay(test, view, false),
    shown === null || isUnderWay(shown)
      ? null
      : together(foundShown(shown, own, liking.language), sending(shown, tests.each)),
    test === undefined
      ? section(
          its.length === 0 ? "screen.test-ai.costs" : "screen.test-ai.costs-again",
          currency === null ? layout("note", said("screen.test-ai.prices-first")) : running(view, own, currency),
        )
      : null,
    shown === null ? null : otherTests(its, shown, view),
    layout("links", link(screenAddress(AT.test), withIcon("back", said("screen.test-ai.all")))),
  );
}

/** Every AI the team brought, how the newest test of each stands, a test still running of one that is gone, and adding
 *  another. */
function all(view: Testing, catalog: Catalog, tests: readonly AiTest[], known: Known): View {
  const own = catalog.entries.flatMap(({ ai }) => (isOwn(ai) ? [ai] : []));
  const gone = tests.filter((test) => isUnderWay(test) && !own.some(({ ai }) => ai === test.ai));
  return together(
    section(
      "screen.test-ai.yours",
      own.length === 0
        ? empty("screen.test-ai.none")
        : layout(
            "sheet",
            ...own.map(({ ai, name, address }) => {
              const [newest] = testsOf(tests, ai);
              return row({
                key: ai,
                mark: withIcon("machine"),
                words: link(screenAddress(AT.test, { subject: ai }), called(name)),
                beneath: called(address),
                end: newest === undefined ? tag("screen.test-ai.untested") : stateTag(newest),
              });
            }),
          ),
    ),
    ...gone.map((test) => underWay(test, view, true)),
    section("screen.test-ai.add", layout("stack", statingForm(null, savesOf(view), known), keyBefore(view))),
  );
}

function body(view: Testing, catalog: Catalog, tests: Reads["tests"]): View {
  const known = knownOf(view);
  const { subject } = view.address;
  const { removed } = view.memory;
  const toAll = layout("links", link(screenAddress(AT.test), withIcon("back", said("screen.test-ai.all"))));
  if (subject === null) return all(view, catalog, tests.given, known);
  if (removed?.ai === subject)
    return together(
      done(
        { key: "screen.ai.removed", values: { name: removed.name } },
        said(codeWord("ai-catalog.remove-own-ai.at-gateway", removed.atGateway)),
      ),
      toAll,
    );
  const own = catalog.entries.map(({ ai }) => ai).find((ai) => ai.ai === subject);
  return own !== undefined && isOwn(own)
    ? one(view, own, tests, known)
    : together(empty("screen.test-ai.no-such"), toAll);
}

// canon:jg6v82 — Test an AI that isn't listed
export const testing: Screen<Reads, Memory> = {
  id: "test-ai",
  at: AT.test,
  frame: "working",
  title: "screen.test-ai.title",
  place: "settings",
  memory: { stated: NOTHING_STATED, lasting: null, parts: [], give: null, looked: null, removed: null },
  asks: ({ subject }, { parts, looked }, me) =>
    ({
      // Another member is refused these.
      ...(me?.administrator === true && {
        catalog: look(OPS.aiCatalog, { project: null }),
        keyStore: look(OPS.teamsKeyStore, {}),
        tests: each(refreshed(look(OPS.aiTests, {})), (given): readonly Ask<Answer<"aiTestHolds">>[] => {
          const shown = shownOf(given, subject, looked);
          return shown !== null && isToSettle(shown) ? [look(OPS.aiTestHolds, { test: shown.test })] : [];
        }),
        ...(subject !== null &&
          parts.length > 0 && { estimate: look(OPS.estimateTest, { ai: subject as OwnAi["ai"], parts }) }),
      }),
    }) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) => {
    const { readings, me } = view;
    return together(
      heading("screen.test-ai.purpose", "screen.test-ai.title", said("screen.test-ai.says")),
      me?.administrator === true
        ? state(readings.catalog, (catalog) => state(readings.tests, (tests) => body(view, catalog, tests)))
        : layout("note", said("screen.test-ai.administrators")),
      layout("links", link(screenAddress(AT.results), withIcon("document", said("screen.ai-results.title")))),
    );
  },
};
