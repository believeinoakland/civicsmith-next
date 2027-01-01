// An account, as whoever owns it sees and sets it, and as others see it: whose it is, what it reaches and who receives
// what is sent by it, how it stands, what it pays for, and whom it serves.

import { codeWord } from "@civicsmith/edge-words";
import type {
  AccountLine,
  AccountOwner,
  AccountUses,
  AiAccount,
  Exploring,
  FreeAmount,
  LimitStanding,
  OpenedTo,
} from "@civicsmith/slice-ai-accounts";
import type { AiId, ListedPlan } from "@civicsmith/slice-ai-catalog";
import {
  act,
  called,
  facts,
  field,
  fold,
  form,
  type Given,
  layout,
  link,
  list,
  type Missing,
  meter,
  moment,
  type Phrase,
  row,
  said,
  strong,
  subsection,
  tag,
  together,
  turnedAway,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { standingShown, trainingWarning, unattendedShown } from "./listed.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  aiNamed,
  amountOf,
  byAndWhen,
  connectAt,
  done,
  entryOf,
  type Fields,
  isOwn,
  type Known,
  limitNamed,
  limitUse,
  line,
  listing,
  loanUse,
  moneyOf,
  ownerNamed,
  planNamed,
  planOf,
  receiversOf,
  sentences,
  sizeOf,
  space,
  told,
  wayNamed,
  whoseOf,
} from "./parts.ts";

/** An account as an owner's AI lists it: whole to who may set it, else its line, with its limits for a project's. */
export type AnyAccount = Answer<"ownersAi">["accounts"][number];
/** Whether whoever reads an account may set it. */
export const isWhole = (account: AnyAccount | AccountLine): account is AiAccount => "connection" in account;

/** Whose an account is, as an act about it says. */
export const ownerGiven = (owner: AccountOwner) =>
  owner.kind === "project"
    ? ({ kind: "project", project: owner.project } as const)
    : ({ kind: owner.kind === "member" ? "own" : "team" } as const);

/** The same list with one thing moved a place, up or down. */
export const moved = <T>(all: readonly T[], from: number, by: 1 | -1): readonly T[] => {
  const [one, other] = [all[from], all[from + by]];
  if (one === undefined || other === undefined) return all;
  return all.map((each, at) => (at === from ? other : at === from + by ? one : each));
};

const missing = (what: Phrase): Missing => ({ missing: what });

// ---- how it stands ----

/** Whether it is switched on. */
export const onOff = (on: boolean): View =>
  on ? tag("screen.ai.on", { as: "good" }) : tag("screen.ai.off", { as: "plain" });

/** Whether it can be presented to its provider at all, without which there is nothing to say of how that answers. */
export const presents = ({ connection }: AiAccount): boolean => connection === "held" || connection === "not_needed";
/** Whether anything keeps an account from doing its work as it should: it can't be presented to its provider, it was
 *  stopped, its provider doesn't answer as it should, or its plan's warning has changed since it was accepted. */
export const isTroubled = (account: AiAccount, known: Known): boolean => {
  const warns = planOf(known, account.plan)?.trainsOnContent ?? null;
  return (
    !presents(account) ||
    account.stopped !== null ||
    account.health.state !== "answering" ||
    (warns !== null && warns.version !== account.warningAccepted?.version)
  );
};
/** How its provider stands for it now. */
const healthOf = ({ health }: AiAccount): View =>
  tag(codeWord("ai-accounts", health.state), health.state === "answering" ? {} : { as: "attention" });

/** What the list says of its plan and its AIs, where that is anything but simply listed. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
function listingOf({ plan, ais }: AccountLine, known: Known): readonly View[] {
  const held = planOf(known, plan);
  const ofPlan = held === null ? null : standingShown(held.standing);
  return [
    ...(ofPlan === null ? [] : [together(said("screen.ai.its-plan"), called(": "), ofPlan)]),
    ...ais.flatMap((id) => {
      const ai = entryOf(known, id)?.ai;
      const standing = ai === undefined || isOwn(ai) ? null : standingShown(ai.standing);
      return standing === null ? [] : [together(called(aiNamed(known, id)), called(": "), standing)];
    }),
  ];
}

/** The way to connect it again. */
export const againAt = ({ account, owner }: AccountLine, words: Phrase = "screen.ai.connect-again"): View =>
  link(connectAt(account, whoseOf(owner)), said(words), { as: "button" });

/** What keeps it from serving, or soon will, each with what to do about it. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
function troubleOf(account: AiAccount, administers: boolean, known: Known): readonly View[] {
  const { connection, health, stopped, endsAt, keyDue } = account;
  const trouble: View[] = [];
  if (connection === "refused")
    trouble.push(
      turnedAway(said("screen.ai.connection-refused"), keyDue === null ? layout("acts", againAt(account)) : null),
    );
  // An account connected again goes on with what it presented before until its new key is found.
  if (connection === "awaited" || keyDue !== null)
    trouble.push(
      told(
        "clock",
        said(presents(account) ? "screen.ai.new-key-awaited" : "screen.ai.key-awaited"),
        layout("acts", againAt(account, "screen.ai.enter-key")),
      ),
    );
  if (stopped !== null) {
    trouble.push(
      turnedAway(
        sentences(
          said("screen.ai.stopped"),
          stopped.charged === null
            ? null
            : said({ key: "screen.ai.charged", values: { amount: moneyOf(stopped.charged, known.language) } }),
          moment(stopped.since),
        ),
        administers ? layout("acts", clearing(account.account)) : null,
      ),
    );
  }
  if (presents(account) && health.state !== "answering")
    trouble.push(
      layout(
        "small",
        sentences(
          together(said("screen.ai.since-when"), space, moment(health.since), called(".")),
          health.state === "no_credit" ? said("screen.ai.no-credit-do") : null,
          health.state === "at_provider_limit" && health.until !== null
            ? together(said("screen.ai.until"), space, moment(health.until), called("."))
            : null,
        ),
      ),
    );
  if (endsAt !== null) trouble.push(layout("small", said("screen.ai.sign-in-ends"), space, moment(endsAt)));
  return trouble;
}
/** Lets a stopped account serve again. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
export const clearing = (account: string): View =>
  act(OPS.clearStop, { key: `clear-${account}`, reason: "none", args: () => ({ account }) });

/** The warning of a plan whose provider may read what is sent and train on it, and accepting it, where it was not
 *  accepted as it now stands; the account can't be switched on until it is. `null` where there is nothing to accept.
 *  While the list can't be read, that is said in its place. */
// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
export function warningDue({ account, plan, warningAccepted }: AiAccount, known: Known): View | null {
  if (known.catalog === null) return layout("small", undetermined(said("screen.ai.warning-unread")));
  const held = planOf(known, plan);
  const warns = held?.trainsOnContent ?? null;
  if (held === null || warns === null || warns.version === warningAccepted?.version) return null;
  return layout(
    "stack",
    trainingWarning(held, known.language),
    layout(
      "acts",
      act(OPS.acceptWarning, {
        key: `warning-${account}`,
        reason: "none",
        args: () => ({ account, version: warns.version }),
      }),
    ),
  );
}

/** Whether what it presents now was answered when that was last tested, or nothing where it never was. */
export const testedShown = ({ tested }: Pick<AiAccount, "tested">): View | null =>
  tested === null
    ? null
    : layout(
        "small",
        said("screen.ai.tested"),
        called(": "),
        line(said(tested.worked ? "screen.ai.test-worked" : "screen.ai.test-failed"), moment(tested.at)),
      );
/** Has an account's AI asked one harmless thing. */
// canon:7gsw18 — Connect an AI
export const testing = (
  { account }: Pick<AiAccount, "account">,
  then?: (came: Answer<"testConnection">) => void,
): View =>
  act(OPS.testConnection, {
    key: `test-${account}`,
    reason: "none",
    args: () => ({ account }),
    ...(then !== undefined && { then: ({ written }) => then(written) }),
  });

// ---- what it is ----

/** How it is connected, when and by whom, and what its AI was told of it. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
function connectionOf(account: AiAccount, plan: ListedPlan | null): View {
  const { opening, warningAccepted, reference, federated } = account;
  return layout(
    "stack",
    facts([
      ["screen.ai.connection", said(codeWord("ai-accounts", account.connection))],
      ["screen.ai.connected-by-way", wayNamed(account.way, plan)],
      ["screen.ai.connected-on", byAndWhen(account.connectedBy, account.connected)],
      ...(reference === null
        ? []
        : ([["screen.ai.kept-at", line(called(reference.store), called(reference.name))]] as const)),
      ...(federated === null ? [] : ([["screen.ai.federated-name", called(federated)]] as const)),
      ...(warningAccepted === null
        ? []
        : ([["screen.ai.warning-accepted", byAndWhen(warningAccepted.by, warningAccepted.at)]] as const)),
    ]),
    opening === null
      ? layout("small", said("screen.ai.opening-none"))
      : fold(`opening-${account.account}`, "screen.ai.opening", openingShown(opening)),
    account.way === "built_in" ? null : layout("acts", againAt(account)),
  );
}
/** What an account's AI was told first, and what it answered: its own words, and never its provider's approval. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export const openingShown = (opening: NonNullable<AiAccount["opening"]>): View =>
  layout(
    "stack",
    layout(
      "small",
      line(
        together(said("screen.ai.told-on"), space, moment(opening.sent)),
        said(codeWord("ai-accounts", opening.for)),
      ),
    ),
    layout("passage", written(opening.statement)),
    opening.reply === null
      ? layout("small", said("screen.ai.opening-no-reply"))
      : layout("stack", layout("small", said("screen.ai.opening-reply")), layout("passage", written(opening.reply))),
    opening.objected ? layout("note", said("screen.ai.objected")) : null,
  );

// ---- what is set on it ----

/** What the built-in AI does for nothing each day, how much of that is used, and paying past it. */
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
function freeOf({ account, owner }: AiAccount, free: FreeAmount, language: string): View {
  return subsection(
    "screen.ai.free",
    freeUse(free, language),
    owner.kind !== "team"
      ? layout("small", said("screen.ai.free-stops"))
      : layout(
          "stack",
          layout(
            "small",
            free.agreed === null
              ? sentences(said("screen.ai.free-stops"), said("screen.ai.free-agree-says"))
              : sentences(
                  said(free.goesPast ? "screen.ai.free-goes-past" : "screen.ai.free-no-limit"),
                  together(said("screen.ai.agreed-by"), space, byAndWhen(free.agreed.by, free.agreed.at), called(".")),
                ),
          ),
          layout("acts", payingPast(account, free)),
        ),
  );
}
/** How much of it is used today. */
export const freeUse = (free: FreeAmount, language: string): View =>
  layout(
    "stack",
    meter({
      says: strong(
        said({
          key: "screen.ai.used-of",
          values: { used: amountOf(free.used, language), limit: moneyOf(free.most, language) },
        }),
      ),
      used: sizeOf(free.used),
      limit: Number(free.most.amount),
      small: true,
    }),
    layout(
      "small",
      sentences(
        said("screen.ai.free-shared"),
        together(said("screen.ai.begins-again"), space, moment(free.ends), called(".")),
      ),
    ),
  );
/** Agreeing to pay past it, or agreeing no more. */
export const payingPast = (account: string, { agreed }: FreeAmount): View =>
  act(OPS.payPastFree, {
    key: `past-${account}`,
    reason: "none",
    args: () => ({ account, agree: agreed === null }),
    ...(agreed === null ? {} : { label: "screen.ai.free-stop-paying" as const }),
  });

/** The limits on it, each with what is used of it. */
const limitsOf = (limits: readonly LimitStanding[], language: string): View =>
  limits.length === 0
    ? layout("small", said("screen.ai.no-limits"))
    : layout("stack", ...limits.map((one) => limitUse(one, language)));

const EXPLORING = {
  no: "screen.ai.exploring-no",
  ask_every_day: "screen.ai.exploring-ask",
  yes: "screen.ai.exploring-yes",
} as const satisfies Record<Exploring, Phrase>;

/** Which work it pays for, standing questions, what a reply starts and the looks through limited documents among it, and
 *  whether it pays for exploring; with what its plan's provider says of work nobody is there for. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
function usesOf({ account, uses, exploring, unattended }: AiAccount, fields: Fields, language: string): View {
  const all = Object.keys(uses) as (keyof AccountUses)[];
  const held = all.filter((use) => uses[use]);
  const of = `uses-${account}`;
  const name = `${of}-${fields.mark(of, held)}`;
  const ticked = (given: Given): readonly string[] => given.ticked(name);
  return subsection(
    "screen.ai.pays-for",
    layout("small", said("screen.ai.pays-for-says")),
    subsection("screen.ai.unattended", unattendedShown(unattended, language)),
    form(
      field({
        name,
        label: "screen.ai.pays-for-work",
        takes: { any: all.map((use) => ({ value: use, words: said(codeWord("ai-accounts", use)) })) },
        choices: "plain",
        held,
      }),
      // canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
      layout("small", sentences(said("screen.ai.looks-says"), said("screen.ai.looks-untested"))),
      layout(
        "acts",
        act(OPS.setAccountUses, {
          reason: "none",
          args: (given) => {
            const now = ticked(given);
            if (all.every((use) => uses[use] === now.includes(use))) return missing("screen.ai.nothing-changed");
            const chosen = Object.fromEntries(
              all.map((use) => [use, uses[use] === now.includes(use) ? null : now.includes(use)]),
            );
            return { account, uses: chosen as Record<keyof AccountUses, boolean | null> };
          },
          then: () => fields.saved(of),
        }),
      ),
    ),
    // canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
    form(
      layout("small", said("screen.ai.exploring-now"), space, strong(said(codeWord("ai-accounts", exploring)))),
      field({
        name: `exploring-${account}`,
        label: "screen.ai.exploring",
        help: "screen.ai.exploring-help",
        takes: {
          one: (Object.keys(EXPLORING) as Exploring[]).map((value) => ({
            value,
            words: said(codeWord("ai-accounts", value)),
            means: EXPLORING[value],
          })),
        },
      }),
      layout(
        "acts",
        act(OPS.setExploring, {
          label: "screen.ai.exploring-save",
          reason: "none",
          args: (given) => {
            const chosen = given.chosen(`exploring-${account}`) as Exploring | null;
            return chosen === null ? missing("screen.ai.exploring-needed") : { account, exploring: chosen };
          },
        }),
      ),
    ),
  );
}

/** The AIs it serves, in the order they are preferred, and those its plan reaches besides. */
function aisOf({ account, plan, ais }: AiAccount, known: Known): View {
  const others = (known.catalog?.entries ?? [])
    .map(({ ai }) => ai)
    .filter((ai) => (isOwn(ai) ? ai.plan === plan : ai.plans.some((one) => one.plan === plan)))
    .map(({ ai }) => ai)
    .filter((ai) => !ais.includes(ai));
  const set = (label: Phrase, ai: AiId, to: readonly AiId[]): View =>
    act(OPS.setAccountAis, { key: ai, label, reason: "none", args: () => ({ account, ais: to }) });
  return subsection(
    "screen.ai.its-ais",
    layout("small", said("screen.ai.its-ais-says")),
    list(
      ais.map((ai, at) =>
        layout(
          "stack",
          called(aiNamed(known, ai)),
          ais.length === 1
            ? null
            : layout(
                "acts",
                at === 0 ? null : set("screen.ai.move-up", ai, moved(ais, at, -1)),
                at === ais.length - 1 ? null : set("screen.ai.move-down", ai, moved(ais, at, 1)),
                set(
                  "screen.ai.leave-out",
                  ai,
                  ais.filter((one) => one !== ai),
                ),
              ),
        ),
      ),
      { numbered: true },
    ),
    others.length === 0
      ? null
      : layout(
          "stack",
          layout("small", said("screen.ai.not-served")),
          list(
            others.map((ai) =>
              layout("stack", called(aiNamed(known, ai)), layout("acts", set("screen.ai.serve", ai, [...ais, ai]))),
            ),
          ),
        ),
  );
}

/** Who besides its owner may put it on a list of their own. */
// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
function openedOf({ account, openedTo }: AiAccount, fields: Fields): View {
  const all = Object.keys(OPENED) as (keyof OpenedTo)[];
  const held = all.filter((one) => openedTo[one]);
  const of = `opened-${account}`;
  const name = `${of}-${fields.mark(of, held)}`;
  return subsection(
    "screen.ai.opened-to",
    form(
      field({
        name,
        label: "screen.ai.opened-label",
        help: "screen.ai.opened-help",
        takes: { any: all.map((value) => ({ value, words: said(OPENED[value]) })) },
        choices: "plain",
        held,
      }),
      layout(
        "acts",
        act(OPS.openAccount, {
          label: "screen.ai.opened-save",
          reason: "none",
          args: (given) => {
            const now = given.ticked(name);
            if (all.every((one) => openedTo[one] === now.includes(one))) return missing("screen.ai.nothing-changed");
            return { account, to: { projects: now.includes("projects"), members: now.includes("members") } };
          },
          then: () => fields.saved(of),
        }),
      ),
    ),
  );
}
const OPENED = {
  projects: "screen.ai.opened-projects",
  members: "screen.ai.opened-members",
} as const satisfies Record<keyof OpenedTo, Phrase>;

/** The projects a member's own account is lent to, and ending that. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
function lentOf({ account, lentTo }: AiAccount, known: Known): View | null {
  if (lentTo.length === 0) return null;
  return subsection(
    "screen.ai.lent-to",
    ...lentTo.map((loan) =>
      layout(
        "stack",
        loanUse(loan, known),
        layout(
          "acts",
          act(OPS.endLoan, { key: loan.project, reason: "none", args: () => ({ account, project: loan.project }) }),
        ),
      ),
    ),
  );
}

// ---- the row ----

type RowOptions = {
  /** Its place in its owner's list and what the list holds, where it stands in one. */
  readonly place: { readonly at: number; readonly order: readonly string[]; readonly owner: AccountOwner } | null;
  /** Whether the reader is one who sets that list. */
  readonly sets: boolean;
  /** Whether the reader is an administrator, who alone lets a stopped account go on. */
  readonly administers: boolean;
  /** Whether its place in the list is moved here. Where it isn't, no number is shown either. */
  readonly moves: boolean;
  readonly fields: Fields;
  /** Lending it, for whoever's own it is. */
  readonly lending?: (account: AiAccount) => View | null;
  /** What the screen does once it was removed. */
  readonly removed?: (answer: Answer<"removeAccount">, name: string) => void;
};

/** One account. Whoever may set it has all of it, and what is set on it folded beneath; others have what it is, what it
 *  reaches, and whether it is on. */
// canon:a77h97 — AI providers
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
function accountRow(account: AnyAccount | AccountLine, known: Known, options: RowOptions): View {
  const { account: id, name, plan, ais, on, owner } = account;
  const { place, sets, moves, administers } = options;
  const held = planOf(known, plan);
  const whole = isWhole(account) ? account : null;
  return row({
    key: id,
    mark: place === null || !moves ? withIcon("machine") : strong(called(String(place.at + 1))),
    words: strong(called(name)),
    end: together(onOff(on), whole === null || !presents(whole) ? null : [space, healthOf(whole)]),
    beneath: line(
      called(planNamed(known, plan)),
      held === null ? null : said(codeWord("ai-catalog.listed-plan.kind", held.kind)),
      place !== null && isSame(owner, place.owner) ? null : ownerNamed(known, owner),
    ),
    says: layout(
      "stack",
      layout("small", receiversOf(known, ais)),
      ...listingOf(account, known).map((one) => layout("small", one)),
      ...(whole === null
        ? []
        : [...troubleOf(whole, administers, known), testedShown(whole), warningDue(whole, known)]),
      sets ? acting(account, whole, options) : null,
      whole === null
        ? asOthersSee(account, known)
        : fold(`account-${id}`, "screen.ai.details", settingsOf(whole, held, known, options)),
    ),
  });
}

/** Whether two owners are one. */
const isSame = (one: AccountOwner, other: AccountOwner): boolean =>
  one.kind === other.kind && (one.kind !== "project" || other.kind !== "project" || one.project === other.project);

/** Moving it in the list, switching it on or off, and removing it. */
function acting(
  { account, name, on, owner }: AccountLine,
  whole: AiAccount | null,
  { place, moves, removed }: RowOptions,
): View {
  const move = (label: Phrase, by: 1 | -1): View | null => {
    if (place === null || !moves || place.order[place.at + by] === undefined) return null;
    const accounts = moved(place.order, place.at, by);
    return act(OPS.orderAccounts, {
      key: `${account}${by}`,
      label,
      reason: "none",
      args: () => ({ owner: ownerGiven(place.owner), accounts }),
    });
  };
  return layout(
    "acts",
    move("screen.ai.move-up", -1),
    move("screen.ai.move-down", 1),
    // An account of its own stays on an owner's list. Any other's is taken off it, a teammate's that was lent too.
    // canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
    place === null || isSame(owner, place.owner)
      ? null
      : act(OPS.orderAccounts, {
          key: `off-${account}`,
          label: "screen.ai.take-off",
          reason: "none",
          args: () => ({
            owner: ownerGiven(place.owner),
            accounts: place.order.filter((one) => one !== account),
          }),
        }),
    whole === null
      ? null
      : act(OPS.switchAccount, {
          label: on ? "screen.ai.switch-off" : "screen.ai.switch-on",
          reason: "none",
          args: () => ({ account, on: !on }),
        }),
    whole === null || !presents(whole) ? null : testing(whole),
    // canon:9wkf8f — The member can disconnect at any time
    whole === null
      ? null
      : act(OPS.removeAccount, {
          key: account,
          reason: "none",
          args: () => ({ account }),
          ...(removed === undefined ? {} : { then: ({ written: answer }) => removed(answer, name) }),
        }),
  );
}

/** What somebody who may not set it is given besides: the AIs it serves, and a project's limits on it. */
function asOthersSee(account: AnyAccount | AccountLine, known: Known): View {
  const limits = "limits" in account ? account.limits : null;
  return layout(
    "small",
    together(said("screen.ai.its-ais"), called(": "), listing(...account.ais.map((ai) => called(aiNamed(known, ai))))),
    limits === null || limits.length === 0
      ? null
      : list(
          limits.map((limit) =>
            line(
              limitNamed(limit),
              said(amountOf(limit.amount, known.language)),
              said(limit.does === "stop" ? "screen.ai.limit-stops" : "screen.ai.limit-alerts"),
            ),
          ),
        ),
  );
}

const settingsOf = (
  account: AiAccount,
  plan: ListedPlan | null,
  known: Known,
  { fields, lending }: RowOptions,
): ViewPart =>
  layout(
    "box",
    plan === null || warningDue(account, known) !== null ? null : trainingWarning(plan, known.language),
    subsection("screen.ai.how-connected", connectionOf(account, plan)),
    subsection("screen.ai.limits", limitsOf(account.limits, known.language)),
    account.free === null ? null : freeOf(account, account.free, known.language),
    usesOf(account, fields, known.language),
    aisOf(account, known),
    ...(account.owner.kind === "member"
      ? [lentOf(account, known), lending?.(account) ?? null]
      : [openedOf(account, fields)]),
  );

/** What became of an account's key or sign-in once it was removed, here and with its provider. */
// canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
const removedShown = ({ gone, atProvider }: Answer<"removeAccount">, name: string): View =>
  done(
    { key: "screen.ai.removed", values: { name } },
    said(gone ? "screen.ai.removed-gone" : "screen.ai.removed-soon"),
    said(codeWord("ai-accounts", atProvider)),
  );

// ---- the accounts of a list ----

/** What a list of accounts is drawn from: a team's or a project's AI, or a member's own page. */
export type OwnersList = Pick<Answer<"ownersAi">, "accounts" | "order" | "removed">;
/** An owner's accounts, in the order they are used: its own, and those it added that others opened. */
export const inOrder = ({ accounts, order }: Pick<OwnersList, "accounts" | "order">): readonly AnyAccount[] =>
  order.accounts.flatMap((id) => accounts.filter(({ account }) => account === id));

/** What a page remembers of the account removed last. */
export type Removal = { readonly name: string; readonly answer: Answer<"removeAccount"> };
type ListOptions = Pick<RowOptions, "sets" | "administers" | "moves" | "fields" | "lending"> & {
  readonly removed: Removal | null;
  readonly remember: (removed: Removal) => void;
  /** What is said where there is no account, `null` where nothing is. */
  readonly none: Phrase | null;
};

/** All of them, a row each, with what became of the one removed last; and those that were removed before, folded. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export function accountList(ai: OwnersList, known: Known, options: ListOptions): View {
  const { moves, removed, remember, none, ...shared } = options;
  const all = inOrder(ai);
  return layout(
    "stack",
    removed === null ? null : removedShown(removed.answer, removed.name),
    all.length === 0
      ? none === null
        ? null
        : layout("note", said(none))
      : layout(
          "sheet",
          ...all.map((account) =>
            accountRow(account, known, {
              place: {
                at: ai.order.accounts.indexOf(account.account),
                order: ai.order.accounts,
                owner: ai.order.owner,
              },
              ...shared,
              moves,
              removed: (answer, name) => remember({ answer, name }),
            }),
          ),
        ),
    moves ? layout("note", said("screen.ai-providers.in-order-says")) : null,
    ai.removed === null || ai.removed.length === 0
      ? null
      : fold(
          "removed",
          "screen.ai.removed-accounts",
          layout(
            "sheet",
            ...ai.removed.map(({ account, name, plan, removed: at }) =>
              row({
                key: account,
                words: called(name),
                beneath: line(called(planNamed(known, plan))),
                end: moment(at),
              }),
            ),
          ),
        ),
  );
}

/** What an account of an owner's is called, one removed among them; `null` where it isn't told. */
export const nameIn =
  ({ accounts, removed }: Pick<OwnersList, "accounts" | "removed">) =>
  (account: string): string | null =>
    [...accounts, ...(removed ?? [])].find((one) => one.account === account)?.name ?? null;
