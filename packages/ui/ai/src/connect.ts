// Connect an AI: the steps by which one plan is connected for the team, a project or the reader, or an account is
// connected again, from what it is sent to its place among the accounts that pay.

import { codeWord } from "@civicsmith/edge-words";
import type { AccountLine, AiAccount } from "@civicsmith/slice-ai-accounts";
import type { ListedPlan, OwnerGiven } from "@civicsmith/slice-ai-catalog";
import {
  type Ask,
  act,
  called,
  empty,
  facts,
  field,
  fold,
  form,
  heading,
  layout,
  link,
  linkBeside,
  list,
  look,
  moment,
  type PartState,
  type Phrase,
  part,
  row,
  type Screen,
  type ScreenView,
  said,
  state,
  strong,
  taken,
  together,
  turnedAway,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type AnyAccount, againAt, isWhole, presents, testedShown, testing, warningDue } from "./accounts.ts";
import { type Connected, type Giving, givingShown, keyAwaited, NOT_BEGUN, reachedBy } from "./giving.ts";
import type { KeyStore } from "./lasting.ts";
import {
  checksShown,
  connectable,
  listStands,
  onPlan,
  termsShown,
  trainingWarning,
  unattendedShown,
} from "./listed.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  type Catalog,
  connectAt,
  done,
  doubtShown,
  factShown,
  inLanguage,
  isAccount,
  isOwn,
  type Known,
  listing,
  memberNamed,
  moneyOf,
  planNamed,
  planOf,
  projectNamed,
  providerNamed,
  receiversOf,
  setAt,
  space,
  type Whose,
  wayNamed,
} from "./parts.ts";

/** Whose accounts these are: in what order they are used; which federated accounts there are for that owner; and who
 *  decides, `null` where they are the reader's own. */
type Owned = {
  readonly accounts: readonly (AnyAccount | AccountLine)[];
  readonly order: readonly string[];
  readonly federated: Answer<"ownersAi">["federated"];
  readonly decide: readonly string[] | null;
};
type Reads = {
  readonly catalog: Catalog;
  readonly owned: Owned;
  readonly keyStore: KeyStore;
  /** Asked where the account is a project's. */
  readonly standing: Answer<"projectStanding">;
};
type Connect = ScreenView<Reads, Giving>;

/** What the address names: a plan or an account, and whose it is, the team's where it doesn't say. */
const named = ({ subject, within }: Connect["address"]): { readonly id: string; readonly whose: Whose } => ({
  id: subject ?? "",
  whose: within ?? "team",
});
const ownerOf = (whose: Whose) =>
  (whose === "team"
    ? { kind: "team" }
    : whose === "mine"
      ? { kind: "own" }
      : { kind: "project", project: whose }) as OwnerGiven;

/** What is read of whoever's accounts these are. */
const askOwned = (whose: Whose): Ask<Owned> => {
  const owner = ownerOf(whose);
  return owner.kind === "own"
    ? taken(look(OPS.myAi, { project: null }), ({ accounts, order, paying }) => ({
        // Those of others on the reader's list have their places there too.
        accounts: [...accounts, ...paying.filter((one) => !accounts.some(({ account }) => account === one.account))],
        order: order.accounts,
        federated: null,
        decide: null,
      }))
    : taken(look(OPS.ownersAi, { of: owner }), ({ accounts, order, federated, decide }) => ({
        accounts,
        order: order.accounts,
        federated,
        decide,
      }));
};

const knownOf = ({ readings: { catalog, standing }, liking }: Connect): Known => ({
  catalog: catalog.is === "read" ? catalog.value : null,
  language: liking.language,
  projects: standing === undefined ? [] : [standing],
});

/** Whether the reader sets these accounts: the team's administrators, a project's owners, or the member themselves. */
const sets = ({ me }: Connect, whose: Whose, { decide }: Owned): boolean =>
  decide === null || (whose === "team" ? me?.administrator === true : decide.some((one) => one === me?.member));

// ---- what it is sent, and signing up ----

/** Who receives what is sent, what it costs and what binds it, with the provider's terms there to read or not. */
// canon:n9zdvd — Each provider's binding terms are shown at connection as optional reading, and restrict only what they unambiguously rule out
function whatItIs(plan: ListedPlan, whose: Whose, known: Known): View {
  const { language } = known;
  const reached = reachedBy(plan.plan, known);
  return layout(
    "stack",
    trainingWarning(plan, language),
    doubtShown(plan.plan, known),
    facts([
      [
        "screen.connect-ai.sent",
        receiversOf(
          known,
          reached.map(({ ai }) => ai.ai),
        ),
      ],
      ["screen.ai.its-ais", listing(...reached.map(({ ai }) => called(ai.name)))],
      ["screen.ai.cost", said(codeWord("ai-catalog.listed-plan.money", plan.money))],
      ...(plan.freeEachDay === null
        ? []
        : ([["screen.ai.free", factShown(plan.freeEachDay, (most) => called(moneyOf(most, language)))]] as const)),
    ]),
    // canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
    whose === "mine" ? layout("note", said("screen.connect-ai.own-only")) : null,
    ...reached.map(({ ai }) => {
      const stated = onPlan(ai, plan.plan);
      return stated === null
        ? null
        : fold(
            `checks-${ai.ai}`,
            { key: "screen.connect-ai.checks-of", values: { ai: ai.name } },
            checksShown(ai, stated.checks, known, ai.ai),
          );
    }),
    ...plan.unattended.map((given) =>
      fold(
        `unattended-${given.ways.join("-")}`,
        "screen.ai.unattended",
        layout(
          "stack",
          plan.unattended.length === 1
            ? null
            : layout("small", listing(...given.ways.map((way) => wayNamed(way, plan)))),
          unattendedShown(given, language),
        ),
      ),
    ),
    termsShown(plan),
  );
}

/** What is done on the provider's own pages, each step with the page to open. */
const signingUp = ({ guide, provider }: ListedPlan, known: Known): View => {
  const page = known.catalog?.providers.find((one) => one.provider === provider)?.page;
  return layout(
    "stack",
    list(
      guide.map(({ words, page: at }) =>
        layout(
          "stack",
          written(inLanguage(words, known.language)),
          at === null ? null : linkBeside(at, said("screen.connect-ai.open-this")),
        ),
      ),
      { numbered: true },
    ),
    layout("small", said("screen.connect-ai.sign-up-never")),
    page === undefined ? null : layout("small", linkBeside(page, said("screen.ai.provider-page"))),
  );
};

// ---- testing it ----

type Trouble = NonNullable<Answer<"testConnection">["trouble"]>;
/** What went wrong with the provider, in words, and what may be done about it. */
function troubleShown(trouble: Trouble, account: AiAccount): ViewPart {
  switch (trouble.what) {
    case "credential_refused":
      return [said("screen.ai.connection-refused"), layout("acts", againAt(account))];
    case "no_credit":
      return [said(codeWord("ai-accounts", "no_credit")), called(". "), said("screen.ai.no-credit-do")];
    case "down":
      return [said(codeWord("ai-accounts", "down")), called(". "), said("screen.connect-ai.test-again-later")];
    case "model_gone":
      return said("screen.connect-ai.test-model-gone");
    case "limit":
      return [
        said(codeWord("ai-accounts", "at_provider_limit")),
        called(". "),
        trouble.until === null
          ? said("screen.connect-ai.test-again-later")
          : [said("screen.ai.until"), space, moment(trouble.until), called(".")],
      ];
  }
}
/** The harmless test: what came of the one just made, or whether the last was answered, and making one. */
// canon:7gsw18 — Connect an AI
function testingIt(account: AiAccount, { tested }: Giving, remember: Connected["remember"]): View {
  return layout(
    "stack",
    tested === null
      ? testedShown(account)
      : tested.answered
        ? done(
            "screen.connect-ai.test-worked",
            ...(tested.answeredBy === null
              ? []
              : [said({ key: "screen.connect-ai.test-answered-by", values: { name: tested.answeredBy } })]),
          )
        : turnedAway(
            strong(said("screen.connect-ai.test-failed")),
            space,
            tested.trouble === null
              ? said("screen.connect-ai.test-again-later")
              : troubleShown(tested.trouble, account),
          ),
    layout("small", said("screen.connect-ai.test-optional")),
    layout(
      "acts",
      testing(account, (came) => remember({ tested: came })),
    ),
  );
}

// ---- turning it on ----

const PLACE = "place";
/** Its place among the accounts of the same owner, and turning it on. */
// canon:7gsw18 — Connect an AI
function turningOn({ account, on }: AiAccount, { accounts, order }: Owned, whose: Whose): View {
  const others = order.filter((one) => one !== account);
  const at = order.indexOf(account);
  // An account of others' that is off is on the list and isn't told of.
  const nameOf = (id: string) =>
    accounts.find((one) => one.account === id)?.name ?? ({ key: "screen.connect-ai.place-another" } as const);
  const placeOf = (place: number): Phrase =>
    place === 0
      ? "screen.connect-ai.place-first"
      : { key: "screen.connect-ai.place-after", values: { name: nameOf(others[place - 1] ?? "") } };
  return layout(
    "stack",
    on ? done("screen.connect-ai.is-on") : null,
    others.length === 0 || at < 0
      ? null
      : form(
          layout("small", said("screen.connect-ai.place-now"), space, strong(said(placeOf(at)))),
          field({
            name: PLACE,
            label: "screen.connect-ai.place",
            help: "screen.connect-ai.place-help",
            takes: {
              one: [...others, account].map((_, place) => ({ value: String(place), words: said(placeOf(place)) })),
            },
            choices: "menu",
          }),
          layout(
            "acts",
            act(OPS.orderAccounts, {
              label: "screen.connect-ai.place-save",
              reason: "none",
              args: ({ chosen }) => {
                const place = chosen(PLACE);
                if (place === null) return { missing: "screen.connect-ai.place-needed" };
                return {
                  owner: ownerOf(whose),
                  accounts: [...others.slice(0, Number(place)), account, ...others.slice(Number(place))],
                };
              },
            }),
          ),
        ),
    on
      ? null
      : layout(
          "acts",
          act(OPS.switchAccount, {
            label: "screen.ai.switch-on",
            tone: "primary",
            reason: "none",
            args: () => ({ account, on: true }),
          }),
        ),
    layout("links", link(setAt(whose), withIcon("machine", said("screen.connect-ai.set-more")))),
  );
}

// ---- the steps ----

type Step = readonly [title: Phrase, why: Phrase, state: PartState, body: ViewPart, open: boolean];
/** The provider as the gateway knows it: an AI of the team's own goes there by the name it was told by. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
const atGatewayNamed = ({ plan, provider }: ListedPlan, known: Known): string => {
  const own = known.catalog?.entries.map(({ ai }) => ai).find((ai) => isOwn(ai) && ai.plan === plan);
  return own !== undefined && isOwn(own) && "gateway" in own.atGateway
    ? own.atGateway.gateway
    : providerNamed(known, provider);
};

/** The steps that stand for this plan, numbered in their order: signing up only where the list guides through it, and
 *  the warning only where the provider may train on what is sent. */
// canon:ex0thw — Long tasks are drawn in numbered parts that open and close
function stepsOf(view: Connect, plan: ListedPlan, account: AiAccount | null, owned: Owned, whose: Whose): View {
  const known = knownOf(view);
  const { memory: giving, remember, go } = view;
  const isConnected = account !== null && presents(account);
  const connected: Connected = {
    plan,
    owner: ownerOf(whose),
    again: account,
    federated: whose === "mine" ? null : (owned.federated ?? []),
    keyStore: view.readings.keyStore,
    administers: view.me?.administrator === true,
    giving,
    // What a test found is of what the account presented before.
    remember: (some) => remember({ tested: null, ...some }),
    made: (made) => go(connectAt(made.account, whose)),
  };
  const warning = account === null ? null : warningDue(account, known);
  const warns = plan.trainsOnContent !== null;
  const isUnderWay = giving.key !== null || giving.signIn !== null || (account !== null && account.keyDue !== null);
  const every: readonly (Step | null)[] = [
    [
      "screen.connect-ai.what",
      "screen.connect-ai.what-why",
      "optional",
      whatItIs(plan, whose, known),
      account === null,
    ],
    plan.guide.length === 0
      ? null
      : [
          "screen.connect-ai.sign-up",
          "screen.connect-ai.sign-up-why",
          "optional",
          signingUp(plan, known),
          account === null,
        ],
    [
      "screen.connect-ai.give",
      "screen.connect-ai.give-why",
      isConnected && !isUnderWay ? "done" : "needed",
      layout(
        "stack",
        account === null
          ? null
          : layout(
              "small",
              said("screen.connect-ai.stands"),
              space,
              strong(said(codeWord("ai-accounts", account.connection))),
            ),
        account === null ? null : keyAwaited(account, connected, atGatewayNamed(plan, known)),
        account !== null || connectable(plan)
          ? givingShown(connected, known, planNamed(known, plan.plan))
          : layout("note", said("screen.connect-ai.plan-gone")),
      ),
      !isConnected || isUnderWay || giving.before !== null,
    ],
    // canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
    warns
      ? [
          "screen.connect-ai.warning",
          "screen.connect-ai.warning-why",
          account === null ? "later" : warning === null ? "done" : "needed",
          warning ?? layout("small", said("screen.connect-ai.warning-done")),
          warning !== null,
        ]
      : null,
    [
      "screen.connect-ai.test",
      "screen.connect-ai.test-why",
      !isConnected || warning !== null ? "later" : account.tested?.worked === true ? "done" : "optional",
      account === null ? null : testingIt(account, giving, remember),
      isConnected && warning === null && !account.on,
    ],
    [
      "screen.connect-ai.turn-on",
      "screen.connect-ai.turn-on-why",
      !isConnected || warning !== null ? "later" : account.on ? "done" : "needed",
      account === null ? null : turningOn(account, owned, whose),
      true,
    ],
  ];
  return layout(
    "parts",
    ...every
      .filter((one) => one !== null)
      .map(([title, why, stands, body, open], at) => part(at + 1, title, why, stands, body, { open })),
  );
}

/** What is connected and for whom, then its steps; or why there is nothing to do here. */
function body(view: Connect, catalog: Catalog, owned: Owned): View {
  const { id, whose } = named(view.address);
  const known = knownOf(view);
  if (!sets(view, whose, owned))
    return layout(
      "note",
      said("screen.connect-ai.decide"),
      space,
      listing(...(owned.decide ?? []).map(memberNamed)),
      called(". "),
      said("screen.project-ai.ask-them"),
    );
  const account = owned.accounts.find((one) => one.account === id) ?? null;
  const plan = planOf(known, account?.plan ?? (id as ListedPlan["plan"]));
  if (isAccount(id) && (account === null || !isWhole(account))) return empty("screen.connect-ai.no-account");
  if (plan === null) return layout("stack", listStands(catalog, known.language), empty("screen.connect-ai.no-plan"));
  return together(
    layout(
      "sheet",
      row({
        mark: withIcon("connection"),
        words: strong(
          said({
            key: account === null ? "screen.connect-ai.connecting" : "screen.connect-ai.connecting-again",
            values: { name: account?.name ?? planNamed(known, plan.plan) },
          }),
        ),
        beneath: [
          account === null ? null : called(planNamed(known, plan.plan)),
          said(codeWord("ai-catalog.listed-plan.kind", plan.kind)),
          whose === "team" || whose === "mine"
            ? said(codeWord("ai-catalog", whose === "team" ? "team" : "own"))
            : projectNamed(whose, known.projects),
        ],
      }),
    ),
    stepsOf(view, plan, account !== null && isWhole(account) ? account : null, owned, whose),
  );
}

// canon:7gsw18 — Connect an AI
export const connect: Screen<Reads, Giving> = {
  id: "connect-ai",
  at: AT.connect,
  frame: "working",
  title: "screen.connect-ai.title",
  place: "settings",
  memory: NOT_BEGUN,
  asks: (address) => {
    const { whose } = named(address);
    const project = whose === "team" || whose === "mine" ? null : whose;
    return {
      catalog: look(OPS.aiCatalog, { project }),
      owned: askOwned(whose),
      keyStore: look(OPS.teamsKeyStore, {}),
      ...(project !== null && { standing: look(OPS.projectStanding, { project }) }),
    } as { readonly [K in keyof Reads]: Ask<Reads[K]> };
  },
  draw: (view) =>
    together(
      heading("screen.connect-ai.purpose", "screen.connect-ai.title", said("screen.connect-ai.says")),
      state(view.readings.catalog, (catalog) => state(view.readings.owned, (owned) => body(view, catalog, owned))),
    ),
};
