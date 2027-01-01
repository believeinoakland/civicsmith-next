// Giving what an account presents to its provider: which of a plan's ways, what is told first, and what each way asks of
// whoever connects. No key, token or code is ever typed where the main program could be sent it.

import { codeWord } from "@civicsmith/edge-words";
import type { AiAccount, ConnectionGiven, SignInShown, SignInWay } from "@civicsmith/slice-ai-accounts";
import type {
  ConnectWay,
  ListedPlan,
  OwnerGiven,
  Recipient,
  SecretForm,
  SignInEnd,
} from "@civicsmith/slice-ai-catalog";
import {
  act,
  called,
  field,
  fold,
  form,
  type Given,
  handOver,
  layout,
  link,
  linkBeside,
  list,
  type Missing,
  moment,
  type Phrase,
  press,
  type Reading,
  said,
  strong,
  together,
  toKeep,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { type KeyStore, keyFirst, type Lasting, type LastingBegun, lacksKey } from "./lasting.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  doubtShown,
  isOwn,
  KEYHOLDER_LIMITS,
  type Known,
  keyGiven,
  limitsTold,
  receiversOf,
  recipientsIn,
  space,
  told,
  wayNamed,
} from "./parts.ts";

/** What each way of connecting asks of whoever connects, and whether what is given passes through the keyholder, whose
 *  limits are then told first. */
const WAYS = {
  key: { means: "screen.connect-ai.way-key", limits: true },
  key_at_gateway: { means: "screen.connect-ai.way-key-at-gateway", limits: false },
  federated: { means: "screen.connect-ai.way-federated", limits: false },
  program: { means: "screen.connect-ai.way-sign-in", limits: true },
  program_key: { means: "screen.connect-ai.way-program-key", limits: true },
  keyholder: { means: "screen.connect-ai.way-sign-in", limits: true },
  keyholder_token: { means: "screen.connect-ai.way-token", limits: true },
  reference: { means: "screen.connect-ai.way-reference", limits: false },
  built_in: { means: "screen.connect-ai.way-built-in", limits: false },
} as const satisfies Record<ConnectWay, { readonly means: Phrase; readonly limits: boolean }>;
/** What a way of connecting is. An AI of the team's own that asks for no key is connected with nothing given either, and
 *  answers at an address outside. */
const meansOf = (way: ConnectWay, { kind }: ListedPlan): Phrase =>
  way === "built_in" && kind !== "built_in" ? "screen.connect-ai.way-no-key" : WAYS[way].means;
/** What is told before connecting in a way, as `wayLimits` of `slice/ai-catalog` names it. */
export const limitsFor = (way: ConnectWay) => (WAYS[way].limits ? KEYHOLDER_LIMITS : []);

/** What the page keeps of a connecting under way: the way chosen; the form a key is given by, answered once, with the account that
 *  waits for it; the sign-in
 *  begun; what became, with the provider, of what an account connected again presented before; and what came of the last
 *  test of the connection. */
export type Giving = {
  readonly way: string;
  readonly key: { readonly form: SecretForm; readonly account: AiAccount } | null;
  readonly signIn: SignInShown | null;
  /** The giving of the team's own key to its Cloudflare account, where an administrator began that here. */
  readonly lasting: LastingBegun | null;
  readonly before: Answer<"finishSignIn">["before"] | null;
  readonly tested: Answer<"testConnection"> | null;
};
export const NOT_BEGUN: Giving = { way: "", key: null, signIn: null, lasting: null, before: null, tested: null };

/** What is connected: a plan for an owner, or an account again; and what the page does once something came of it. */
export type Connected = {
  readonly plan: ListedPlan;
  readonly owner: OwnerGiven;
  /** The account to connect again, or `null` for a new one. */
  readonly again: AiAccount | null;
  /** The accounts that this copy's deployment names for the owner, `null` where it can name none. */
  readonly federated: Answer<"ownersAi">["federated"];
  /** How the team's key store stands, by which alone an AI's key can be entered, here or at the gateway. */
  readonly keyStore: Reading<KeyStore>;
  /** Whether the reader is an administrator, who alone sets the key store up. */
  readonly administers: boolean;
  readonly giving: Giving;
  readonly remember: (some: Partial<Giving>) => void;
  /** Goes to the page of an account that was just made. */
  readonly made: (account: AiAccount) => void;
};

const NAME = "account-name";
const NAME_MOST = 80;
const missing = (what: Phrase): Missing => ({ missing: what });

/** Who receives what is sent by a plan, as the page says it, for the record of what its reader was told. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
const recipientsOf = ({ plan }: ListedPlan, known: Known): readonly Recipient[] =>
  recipientsIn(reachedBy(plan, known).map(({ ai }) => ai));
/** The AIs a plan reaches. */
export const reachedBy = (plan: string, { catalog }: Known) =>
  (catalog?.entries ?? []).filter(({ ai }) =>
    isOwn(ai) ? ai.plan === plan : ai.plans.some((one) => one.plan === plan),
  );

// ---- the ways ----

/** Whether a way can be offered to an owner: the deployment names a federated account for the team or a project alone. */
const offeredTo = (way: ConnectWay, { federated }: Connected): boolean => way !== "federated" || federated !== null;

/** Connecting at once, by what stands in the page's fields; or for a key, asking for the form to give it by. */
function connecting(
  { plan, owner, again, giving, remember, made }: Connected,
  known: Known,
  given: (from: Given) => ConnectionGiven | Missing,
  label?: Phrase,
): View {
  const { account } = again ?? { account: null };
  const limits = (way: ConnectWay) => limitsFor(way);
  const came = ({ written: answer }: { readonly written: Answer<"connectAccount"> }): void => {
    if (answer.give !== null) return remember({ key: { form: answer.give, account: answer.account }, before: null });
    if (account === null) return made(answer.account);
    remember({ ...NOT_BEGUN, way: giving.way });
  };
  const shared = { reason: "none", tone: "primary", then: came, ...(label === undefined ? {} : { label }) } as const;
  if (account !== null)
    return act(OPS.reconnectAccount, {
      ...shared,
      args: (from) => {
        const how = given(from);
        return "missing" in how ? how : { account, given: how, limitsTold: limits(how.way) };
      },
    });
  return act(OPS.connectAccount, {
    ...shared,
    args: (from) => {
      const [how, name] = [given(from), from.typed(NAME).trim()];
      if (name === "") return missing("screen.connect-ai.name-needed");
      return "missing" in how
        ? how
        : { owner, plan: plan.plan, name, given: how, told: recipientsOf(plan, known), limitsTold: limits(how.way) };
    },
  });
}

/** Beginning a sign-in, or the giving of what the provider's own program or the keyholder is to hold. */
// canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
function beginning({ plan, owner, again, remember }: Connected, way: SignInWay, known: Known): View {
  const isSignIn = way === "program" || way === "keyholder";
  return act(OPS.beginSignIn, {
    reason: "none",
    tone: "primary",
    ...(isSignIn ? {} : { label: "screen.connect-ai.begin-key" as const }),
    args: (from) => {
      const name = from.typed(NAME).trim();
      if (again === null && name === "") return missing("screen.connect-ai.name-needed");
      return {
        for: again === null ? { owner, plan: plan.plan, name } : { account: again.account },
        way,
        told: recipientsOf(plan, known),
        limitsTold: limitsFor(way),
      };
    },
    then: ({ written: signIn }) => remember({ signIn, before: null }),
  });
}

const SIGN_IN_WAYS = {
  program: true,
  program_key: true,
  keyholder: true,
  keyholder_token: true,
} as const satisfies Record<SignInWay, true>;
const isSignInWay = (way: ConnectWay): way is SignInWay => Object.hasOwn(SIGN_IN_WAYS, way);

const FEDERATED = "federated";
const STORE = "reference-store";
const SECRET = "reference-name";
/** What one way asks for, and its act. */
function byWay(way: ConnectWay, connected: Connected, known: Known): ViewPart {
  switch (way) {
    case "program":
    case "program_key":
    case "keyholder":
    case "keyholder_token":
      return layout("acts", beginning(connected, way, known));
    case "key":
      return layout(
        "acts",
        connecting(connected, known, () => ({ way }), "screen.connect-ai.begin-key"),
      );
    case "key_at_gateway":
      return layout(
        "acts",
        connecting(connected, known, () => ({ way }), "screen.connect-ai.begin-at-gateway"),
      );
    case "built_in":
      return layout(
        "acts",
        connecting(connected, known, () => ({ way })),
      );
    case "federated": {
      const named = (connected.federated ?? []).filter(({ provider }) => provider === connected.plan.provider);
      if (named.length === 0) return layout("note", said("screen.connect-ai.federated-none"));
      return [
        field({
          name: FEDERATED,
          label: "screen.connect-ai.federated-which",
          takes: { one: named.map(({ name }) => ({ value: name, words: called(name) })) },
          choices: "plain",
        }),
        layout(
          "acts",
          connecting(connected, known, ({ chosen }) => {
            const name = chosen(FEDERATED);
            return name === null ? missing("screen.connect-ai.federated-needed") : { way, name };
          }),
        ),
      ];
    }
    // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
    case "reference":
      return [
        field({
          name: STORE,
          label: "screen.connect-ai.reference-store",
          help: "screen.connect-ai.reference-store-help",
          takes: "line",
        }),
        field({
          name: SECRET,
          label: "screen.connect-ai.reference-name",
          help: "screen.connect-ai.reference-name-help",
          takes: "line",
        }),
        layout(
          "acts",
          connecting(
            connected,
            known,
            ({ typed }) => {
              const reference = { store: typed(STORE).trim(), name: typed(SECRET).trim() };
              return reference.store === "" || reference.name === ""
                ? missing("screen.connect-ai.reference-needed")
                : { way, reference };
            },
            "screen.connect-ai.reference-use",
          ),
        ),
      ];
  }
}

// ---- a sign-in under way ----

/** What is given by the form in a sign-in's end, where one is. */
const GIVEN = {
  code_pasted: "screen.connect-ai.give-code",
  address_pasted: "screen.connect-ai.give-address",
  token_entered: "screen.connect-ai.give-key",
  code_shown: null,
  page_only: null,
  returned: null,
} as const satisfies Record<SignInEnd, Phrase | null>;

/** The provider's page to open, the code to type there, the form for what it gives, and finishing, as each end asks. */
// canon:dzdc69 — Copy the code the provider's page shows you, paste it, and connect with it
function signingIn({ signIn, ends, page, codeToType, give, lapses }: SignInShown, connected: Connected): View {
  const { again, remember, made } = connected;
  const leaves = ends === "returned";
  const label = GIVEN[ends];
  return layout(
    "stack",
    strong(said(codeWord("ai-catalog", ends))),
    codeToType === null ? null : toKeep({ text: codeToType }),
    page === null
      ? null
      : layout(
          "acts",
          // Whoever is sent back here needs no second tab, while any other end is finished on this page.
          leaves
            ? link(page, said("screen.connect-ai.open-page"), { as: "primary" })
            : linkBeside(page, said("screen.connect-ai.open-page-beside"), { as: "button" }),
        ),
    give === null || label === null
      ? null
      : handOver({
          to: give,
          label,
          help: ends === "token_entered" ? "screen.ai.key-goes" : "screen.connect-ai.give-help",
          sends: ends === "token_entered" ? "screen.ai.key-send" : "screen.connect-ai.give-send",
        }),
    give !== null || leaves
      ? null
      : layout(
          "acts",
          act(OPS.finishSignIn, {
            reason: "none",
            tone: "primary",
            args: () => ({ signIn }),
            then: ({ written: { account, before } }) => {
              if (again === null) return made(account);
              remember({ ...NOT_BEGUN, before });
            },
          }),
        ),
    layout("small", said("screen.connect-ai.finish-until"), space, moment(lapses)),
  );
}

// ---- a key that is awaited ----

/** The steps in the gateway's own dashboard, by which a key is put at the place it is due in. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
const inDashboard = (place: string, provider: string): View =>
  layout(
    "stack",
    list(
      [
        said("screen.connect-ai.dashboard-open"),
        said("screen.connect-ai.dashboard-gateway"),
        said("screen.connect-ai.dashboard-add"),
        said({ key: "screen.connect-ai.dashboard-provider", values: { provider } }),
        said("screen.connect-ai.dashboard-paste"),
        together(said("screen.connect-ai.dashboard-alias"), toKeep({ text: place })),
        said("screen.connect-ai.dashboard-save"),
      ],
      { numbered: true },
    ),
    linkBeside("https://dash.cloudflare.com", said("screen.connect-ai.dashboard-link")),
  );
/** An account that waits for a key: where it is put in the gateway's own dashboard, and saying that it is there, which
 *  serves as well where a key was sent from here and the browser never came back. */
export function keyAwaited(
  { account, keyDue, way }: AiAccount,
  { plan, remember }: Connected,
  provider: string,
): View | null {
  if (keyDue === null) return null;
  const steps = inDashboard(keyDue, provider);
  return told(
    "clock",
    layout(
      "stack",
      strong(said("screen.connect-ai.key-due")),
      !plan.ways.includes("key_at_gateway")
        ? null
        : way === "key_at_gateway"
          ? steps
          : fold("dashboard", "screen.connect-ai.dashboard", steps),
      layout("small", said("screen.connect-ai.key-due-says")),
      layout(
        "acts",
        act(OPS.confirmKeyEntered, {
          key: account,
          reason: "none",
          args: () => ({ account }),
          then: () => remember(NOT_BEGUN),
        }),
      ),
    ),
  );
}

// ---- the step ----

/** The whole step: naming a new account, choosing among the plan's ways, what is told first, and what the way asks; or
 *  what is under way. No way is chosen beforehand where there are several. */
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
export function givingShown(connected: Connected, known: Known, suggested: string): View {
  const { plan, again, giving, remember, made } = connected;
  const back = press({
    label: "screen.connect-ai.begin-again",
    means: "screen.connect-ai.begin-again-means",
    // The account that a key is awaited for was made already, so another way is chosen for it, and no second is made.
    does: () =>
      again === null && giving.key !== null ? made(giving.key.account) : remember({ key: null, signIn: null }),
  });
  if (giving.key !== null)
    return layout("stack", keyGiven(giving.key.form, "screen.connect-ai.give-key"), layout("acts", back));
  if (giving.signIn !== null) return layout("stack", signingIn(giving.signIn, connected), layout("acts", back));

  const ways = plan.ways.filter((way) => offeredTo(way, connected));
  const [first] = ways;
  const way = ways.length === 1 ? first : ways.find((one) => one === giving.way);
  const { keyStore, administers } = connected;
  // Without the team's own key no AI's key can be kept, nor looked for where a member entered it: that comes first.
  const comesFirst =
    (way === "key" || way === "key_at_gateway") && lacksKey(keyStore)
      ? keyFirst(keyStore.value, {
          begun: giving.lasting,
          begin: (lasting) => remember({ lasting }),
          administers,
        } satisfies Lasting)
      : null;
  const limits = way === undefined || comesFirst !== null ? [] : limitsFor(way);
  const step = form(
    giving.before === null || giving.before === "nothing"
      ? null
      : layout("note", said("screen.connect-ai.before"), space, said(codeWord("ai-accounts", giving.before))),
    again !== null
      ? null
      : field({
          name: NAME,
          label: "screen.connect-ai.name",
          help: "screen.connect-ai.name-help",
          takes: "line",
          most: NAME_MOST,
          starts: suggested.slice(0, NAME_MOST),
        }),
    ways.length === 0
      ? layout("note", said("screen.connect-ai.no-way"))
      : ways.length === 1 && first !== undefined
        ? layout("note", strong(wayNamed(first, plan)), called(". "), said(meansOf(first, plan)))
        : field({
            name: "way",
            label: "screen.connect-ai.way",
            takes: {
              one: ways.map((value) => ({
                value,
                words: wayNamed(value, plan),
                means: meansOf(value, plan),
              })),
            },
            atOnce: { stands: way ?? "", choose: (chosen) => remember({ way: chosen }) },
          }),
    // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
    limits.length === 0
      ? null
      : layout("stack", layout("small", said("screen.connect-ai.told-first")), limitsTold(limits)),
    // For a new account the first step says it, open; for one connected again that step is closed.
    // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
    ...(again === null
      ? []
      : [
          doubtShown(plan.plan, known),
          layout(
            "small",
            receiversOf(
              known,
              reachedBy(plan.plan, known).map(({ ai }) => ai.ai),
            ),
          ),
        ]),
    way === undefined || comesFirst !== null ? null : byWay(way, connected, known),
  );
  // Its own form sends the key elsewhere, so it stands outside this one.
  return comesFirst === null
    ? step
    : layout(
        "stack",
        step,
        comesFirst,
        giving.lasting === null ? null : layout("small", said("screen.connect-ai.lasting-leaves")),
      );
}
