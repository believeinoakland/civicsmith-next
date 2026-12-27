// When the AI can't go on: why a piece of work can't begin, what one that waits is waiting for, and why no account
// served one that ended, each with who could change that and what the reader may do about it. What another package
// decides, such as which account comes next, is told as it said it and never worked out here.

import { codeWord } from "@civicsmith/edge-words";
import type { AccountLine, AccountOwner } from "@civicsmith/slice-ai-accounts";
import type { Recipient } from "@civicsmith/slice-ai-catalog";
import type { WaitAnswered } from "@civicsmith/slice-assistant";
import {
  type Arguments,
  act,
  called,
  field,
  fold,
  form,
  type Given,
  identifier,
  layout,
  link,
  linkBeside,
  list,
  type Missing,
  moment,
  type Phrase,
  paragraph,
  press,
  refusal,
  row,
  said,
  screenAddress,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { itemOf } from "./beside.ts";
import type { Keeper, Quoted, Shown } from "./keeper.ts";
import { reasonShown } from "./listed.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  aiNamed,
  estimateShown,
  type Known,
  line,
  listing,
  memberNamed,
  ownerNamed,
  quoted,
  recipientSaid,
  sentences,
  space,
} from "./parts.ts";

/** What these parts are told of the reader, and of who sets the accounts that pay. */
export type Ways = {
  readonly known: Known;
  readonly keeper: Keeper | null;
  /** The accounts that may pay for the reader's work where the panel stands, in order; and the project that is in, or
   *  `null`. */
  readonly paying: Answer<"myAi">["paying"];
  readonly project: string | null;
  /** The names of the accounts the reader is told of, by their ids. */
  readonly accounts: Readonly<Record<string, string>>;
  /** Who is reading, by their handle, and whether they are an administrator. */
  readonly me: string | null;
  readonly administers: boolean;
  /** Who sets the accounts of the team and of each project it is known of, by `ownerKey`. */
  readonly decide: Readonly<Record<string, readonly string[]>>;
  readonly now: () => number;
};

type Cannot = NonNullable<Quoted["cannot"]>;
type Detail = NonNullable<Cannot["detail"]>;
type Waiting = Extract<Answer<"runProgress">["state"], { readonly state: "waiting" }>;
type Wait = Waiting["wait"];

/** Whose words a refusal to begin has. */
const BEGINS = { name: OPS.startRun.name, owner: "@civicsmith/slice-assistant" } as const;
const refused = (code: string): View =>
  refusal({ refusal: { code }, op: BEGINS as unknown as Parameters<typeof refusal>[0]["op"] & object });

const small = (...parts: readonly ViewPart[]): View => layout("small", ...parts);
const until = (words: Phrase, at: string): View => small(said(words), space, moment(at), called("."));

// ---- who can change it ----

/** What tells one owner of accounts from another. */
export const ownerKey = (owner: AccountOwner): string =>
  owner.kind === "project" ? owner.project : owner.kind === "member" ? `member ${owner.member}` : "team";

/** An account by its name; as one of its owner's, where its name isn't known here; or as one that isn't named. */
export const accountNamed = (id: string, owner: AccountOwner | null, { accounts, known }: Ways): View => {
  const name = accounts[id];
  if (name !== undefined) return called(name);
  return owner === null
    ? said("screen.assistant.an-account")
    : together(said("screen.assistant.an-account-of"), space, ownerNamed(known, owner));
};

/** Who can change what keeps an owner's accounts from serving, by name: nothing here asks them. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
function whoSets(owner: AccountOwner, { me, administers, decide, known }: Ways): View {
  const named = (words: Phrase, all: readonly string[] | undefined): View =>
    all === undefined || all.length === 0
      ? small(said("screen.assistant.set-by-owner-of"), space, ownerNamed(known, owner), called("."))
      : small(said(words), space, listing(...all.map(memberNamed)), called(". "), said("screen.project-ai.ask-them"));
  if (owner.kind === "member")
    return String(owner.member) === me
      ? small(said("screen.assistant.set-by-you"))
      : named("screen.assistant.set-by-member", [owner.member]);
  if (owner.kind === "project") return named("screen.assistant.set-by-owners", decide[ownerKey(owner)]);
  return administers
    ? small(
        said("screen.assistant.set-by-you-team"),
        space,
        link(screenAddress(AT.providers), said("screen.ai-providers.title")),
      )
    : named("screen.assistant.set-by-admins", decide[ownerKey(owner)]);
}
/** Who can change it where the program doesn't say whose account it was: that this isn't known, and who sets each of the
 *  accounts that may pay for the work, where those are the ones known here. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
function whoeverSets(over: Shown["over"] | null, ways: Ways): View {
  const isHere = over === null || (over.kind === "project" ? over.item : null) === ways.project;
  const owners = new Map((isHere ? ways.paying : []).map(({ owner }) => [ownerKey(owner), owner]));
  return layout(
    "stack",
    small(said(owners.size === 0 ? "screen.assistant.set-by-its-owner" : "screen.assistant.set-by-each")),
    ...[...owners.values()].map((owner) => whoSets(owner, ways)),
  );
}
const accountsWay = (): View => link(screenAddress(AT.yours), said("screen.assistant.other-account"), { as: "button" });

// ---- before it begins ----

/** An account that can't pay, by its name, and whose it is; nothing where the refusal names none. */
function accountOf(
  { account, payer }: Detail,
  { known, accounts }: Ways,
  words: Phrase = "screen.assistant.which-account",
): View | null {
  const name = account === undefined ? undefined : accounts[account];
  const owner = payer === undefined ? null : ownerNamed(known, payer);
  return name === undefined && owner === null
    ? null
    : small(said(words), space, line(name === undefined ? null : called(name), owner));
}
/** Which limit was reached, and when it begins again. */
const limitOf = ({ limit, until: ends, leaves }: Detail): View | null => {
  const begins = ends ?? leaves?.ends ?? null;
  return limit === undefined && begins === null
    ? null
    : layout(
        "stack",
        limit === undefined
          ? null
          : small(
              said("screen.assistant.which-limit"),
              space,
              line(
                said(codeWord("ai-accounts", limit.covers)),
                said(codeWord("ai-accounts", limit.counts)),
                said(codeWord("ai-accounts.account-limit.per", limit.per)),
              ),
            ),
        begins === null ? null : until("screen.ai.begins-again", begins),
      );
};
/** Each account that may do nothing while nobody is there, with its provider's own words. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
const ruledOutShown = (ruledOut: NonNullable<Detail["ruledOut"]>, ways: Ways): View | null =>
  ruledOut.length === 0
    ? null
    : layout(
        "stack",
        ...ruledOut.map(({ account, words }) =>
          layout("stack", small(strong(accountNamed(account, null, ways))), ...words.map(quoted)),
        ),
      );
/** Why each AI isn't offered for this work: one its provider retired, one that hasn't passed for the part, and any
 *  other. */
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
const notOfferedShown = (notOffered: NonNullable<Detail["notOffered"]>, { known }: Ways): View | null =>
  notOffered.length === 0
    ? null
    : list(
        notOffered.map(({ ai, why }) => [
          strong(called(aiNamed(known, ai))),
          called(": "),
          listing(...why.map((reason) => together(reasonShown(reason, known)))),
        ]),
      );

/** The refusals that whoever sets the account could end, by its limits or its switches. */
const SET_BY_OWNER: ReadonlySet<string> = new Set([
  "limit_reached",
  "free_amount_used",
  "no_credit",
  "account_off",
  "use_switched_off",
  "account_stopped",
  "not_connected",
] satisfies Cannot["code"][]);

/** Why a piece of work would not begin now, or a step of it would not be done: whose account it is, what stopped it, and
 *  who could change that. */
// canon:7h7gk4 — When the AI can't go on
// canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
export const cannotBegin = ({ code, detail }: Cannot, ways: Ways): View =>
  layout(
    "stack",
    refused(code),
    detail === null
      ? null
      : [
          accountOf(detail, ways),
          limitOf(detail),
          detail.notOffered === undefined ? null : notOfferedShown(detail.notOffered, ways),
          detail.ruledOut === undefined ? null : ruledOutShown(detail.ruledOut, ways),
        ],
    !SET_BY_OWNER.has(code)
      ? null
      : detail?.payer === undefined
        ? whoeverSets(null, ways)
        : whoSets(detail.payer, ways),
    SET_BY_OWNER.has(code) ? layout("acts", accountsWay()) : null,
  );

/** That no account serves the reader's asking where the panel stands, and why. What only waits for them to agree, or to be
 *  told of a recipient, is asked beside what the work would take. */
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
export const servesNone = (code: Cannot["code"], ways: Ways): View =>
  code === "payer_not_agreed" || code === "recipient_not_told"
    ? refused(code)
    : layout(
        "stack",
        paragraph(strong(said("screen.assistant.none-serves"))),
        cannotBegin({ code, detail: null }, ways),
      );

/** Another owner's account that would pay from here on: whose, and what the work would add to it. */
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
function nextPays(
  { account, payer, adds }: Pick<NonNullable<Detail["next"]>, "account" | "payer" | "adds">,
  { known, accounts }: Ways,
): View {
  const name = accounts[account];
  return layout(
    "sheet",
    row({
      key: `next-${account}`,
      mark: withIcon("money"),
      words: strong(said("screen.assistant.next-pays")),
      beneath: line(name === undefined ? null : called(name), ownerNamed(known, payer)),
      says: small(said("screen.assistant.would-add"), space, estimateShown(adds, known.language)),
    }),
  );
}
/** Who would pay in place of the first, and agreeing to that, before a piece of work begins; what it would take is then
 *  shown anew. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export const agreeing = (
  detail: Detail & { readonly next: NonNullable<Detail["next"]> },
  ways: Ways,
  agree: () => void,
): View =>
  layout(
    "stack",
    nextPays(detail.next, ways),
    accountOf(detail, ways, "screen.assistant.in-place-of"),
    layout(
      "acts",
      press({
        label: "screen.assistant.go-next",
        means: "screen.assistant.go-next-means",
        tone: "primary",
        does: agree,
      }),
    ),
  );

// ---- while it waits ----

type Answered = Arguments<WaitAnswered>;
type Waits = Pick<Shown, "run" | "over" | "own">;
/** Work that waits, with whoever may answer it. */
type AtWait = { readonly shown: Waits; readonly ways: Ways };

/** Answering what a piece of work waits for, by which it goes on. However it was answered, or refused, where it stands
 *  is read anew. */
const answering = (
  { shown: { run }, ways: { keeper } }: AtWait,
  key: string,
  label: Phrase,
  answer: (given: Given) => Answered | Missing,
  options: { readonly tone?: "primary"; readonly tell?: Recipient | null } = {},
): View => {
  const { tone, tell = null } = options;
  const anew = (): void => void keeper?.follow(run);
  return act(OPS.answerRunWait, {
    key: `${run}-${key}`,
    label,
    reason: "none",
    ...(tone !== undefined && { tone }),
    args: (given) => {
      const said = answer(given);
      return "missing" in said ? said : { run, answer: said };
    },
    ...(tell !== null && {
      // That the reader was told stands before anything is sent there.
      first: async (args, _given, send) => {
        await send(OPS.agreeToRecipient, { provider: tell.provider, host: tell.host });
        return args;
      },
    }),
    then: anew,
    refused: anew,
  });
};

/** How long a member may wait first, in minutes. */
const FIRST = [10, 30, 60, 180] as const;
/** Whose account the work was on: the last it moved to, else the only one that paid so far; and before anything was paid,
 *  the one among those that may pay that isn't offered in its place, where only one owner has such. `null` where none of
 *  that tells it. */
function payerOf({ over, own }: Waits, others: readonly { readonly account: AccountLine }[], ways: Ways) {
  const { paying, project } = ways;
  const [cost, last] = [own?.cost ?? [], own?.moves.at(-1)?.to];
  const paid =
    last === undefined ? (cost.length === 1 ? cost[0] : undefined) : cost.find((one) => one.account === last);
  if (paid !== undefined) return paid.payer;
  if (last !== undefined) return paying.find(({ account }) => account === last)?.owner ?? null;
  if (cost.length > 0 || (over.kind === "project" ? over.item : null) !== project) return null;
  const isOther = new Set(others.map(({ account: { account } }) => String(account)));
  const [first, ...rest] = paying.filter(({ account, on }) => on && !isOther.has(String(account)));
  return first !== undefined && rest.every(({ owner }) => isSame(owner, first.owner)) ? first.owner : null;
}
const isSame = (one: AccountOwner, other: AccountOwner): boolean =>
  one.kind === other.kind && ownerKey(one) === ownerKey(other);

/** A provider that doesn't answer: each other account the work could go to at once, or once the reader has waited for as
 *  long as they say. By itself it moves only to an account of whoever pays already, whose recipient they were told of:
 *  another payer is agreed to by switching at once. */
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
function downShown({ others, movesAt }: Extract<Wait, { readonly for: "provider_down" }>, at: AtWait): View {
  const { ways, shown } = at;
  const { known, now } = ways;
  const payer = payerOf(shown, others, ways);
  const later = others.filter(
    ({ account, recipientToTell }) => recipientToTell === null && payer !== null && isSame(account.owner, payer),
  );
  const to = `moves-to-${shown.run}`;
  const after = `moves-after-${shown.run}`;
  return layout(
    "stack",
    small(said("screen.assistant.down-says")),
    movesAt === null ? null : until("screen.assistant.moves-at", movesAt),
    others.length === 0
      ? small(said("screen.assistant.down-no-other"))
      : layout(
          "sheet",
          ...others.map(({ account, ai, adds, recipientToTell }) =>
            row({
              key: `other-${account.account}`,
              mark: withIcon("machine"),
              words: strong(called(account.name)),
              beneath: line(ownerNamed(known, account.owner), called(aiNamed(known, ai))),
              says: layout(
                "stack",
                small(said("screen.assistant.would-add"), space, estimateShown(adds, known.language)),
                recipientToTell === null ? null : small(recipientSaid(known, recipientToTell)),
                layout(
                  "acts",
                  answering(
                    at,
                    `pick-${account.account}`,
                    recipientToTell === null ? "screen.assistant.switch-now" : "screen.assistant.switch-told",
                    () => ({ pick: account.account }),
                    { tell: recipientToTell },
                  ),
                ),
              ),
            }),
          ),
        ),
    later.length === 0
      ? null
      : fold(
          `later-${shown.run}`,
          "screen.assistant.wait-first",
          form(
            small(
              sentences(
                said("screen.assistant.wait-first-says"),
                later.length === others.length ? null : said("screen.assistant.wait-first-same"),
              ),
            ),
            field({
              name: after,
              label: "screen.assistant.wait-for",
              choices: "menu",
              takes: {
                one: FIRST.map((minutes) => ({
                  value: String(minutes),
                  words: said({ key: "screen.assistant.minutes", values: { count: minutes } }),
                })),
              },
            }),
            field({
              name: to,
              label: "screen.assistant.then-to",
              choices: "menu",
              takes: {
                one: later.map(({ account }) => ({ value: String(account.account), words: called(account.name) })),
              },
            }),
            layout(
              "acts",
              answering(at, "move", "screen.assistant.wait-then", ({ chosen }) => {
                const [minutes, account] = [chosen(after), chosen(to)];
                return minutes === null || account === null
                  ? { missing: "screen.assistant.wait-needed" }
                  : { moveAt: new Date(now() + Number(minutes) * MINUTE).toISOString(), to: account };
              }),
            ),
          ),
        ),
  );
}
const MINUTE = 60_000;

/** What a wait asks of the reader, or tells them, and the acts that answer it. */
type Moment = { readonly says: ViewPart; readonly acts: readonly View[] };
/** What a piece of work waits for, one moment at a time, and what its member may do about it. */
function momentOf(wait: Wait, at: AtWait, estimate: () => void): Moment {
  const { ways, shown } = at;
  const told = (...says: readonly ViewPart[]): Moment => ({ says, acts: [] });
  switch (wait.for) {
    case "estimate":
      return {
        says: null,
        acts: [
          press({
            label: "screen.assistant.see-estimate",
            means: "screen.assistant.ask-means",
            tone: "primary",
            does: estimate,
          }),
        ],
      };
    // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
    case "payer":
      return {
        says: nextPays(wait.next, ways),
        acts: [
          answering(at, "agree", "screen.assistant.go-next", () => ({ agree: wait.next.payer }), { tone: "primary" }),
        ],
      };
    // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
    case "recipient":
      return {
        says: [
          paragraph(withIcon("noticed", strong(recipientSaid(ways.known, wait.recipient)))),
          small(said("screen.your-ai.told-goes")),
        ],
        acts: [
          answering(at, "told", "screen.assistant.send-it", () => ({ told: true as const }), {
            tone: "primary",
            tell: wait.recipient,
          }),
        ],
      };
    case "provider_down":
      return told(downShown(wait, at));
    case "member":
      return told(small(said("screen.assistant.stay-here")), ruledOutShown(wait.ruledOut, ways));
    case "until":
      return wait.until === null
        ? told(small(said("screen.assistant.until-room")))
        : {
            says: [
              small(said("screen.assistant.until-limit")),
              until("screen.assistant.goes-on-at", wait.until),
              whoeverSets(shown.over, ways),
              small(said("screen.assistant.limit-providers")),
            ],
            acts: [accountsWay()],
          };
    case "captures":
      return told(until("screen.assistant.captures-until", wait.until));
    // A sign-in at a source can't be begun here, so the page is read and brought in by the reader.
    // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
    case "login":
      return {
        says: [
          small(said("screen.assistant.login-at"), space, linkBeside(wait.address, identifier(wait.address))),
          small(said("screen.assistant.login-says")),
        ],
        acts: [
          link(
            screenAddress(["app", "add", ":subject"], { subject: itemOf(shown.over) }),
            said("screen.assistant.login-add"),
            { as: "button" },
          ),
        ],
      };
    case "paused":
      return told(small(said("screen.assistant.by-itself")));
  }
}

/** What a piece of work waits for, since when, and answering that, or stopping it. `estimate` shows what it would take. */
// canon:7h7gk4 — When the AI can't go on
export function waitShown({ wait, since }: Waiting, shown: Waits, ways: Ways, estimate: () => void, stop: View): View {
  const { says, acts } = momentOf(wait, { shown, ways }, estimate);
  return layout(
    "stack",
    layout(
      "sheet",
      row({
        mark: withIcon("clock"),
        words: [strong(said("screen.assistant.waits-for")), space, said(codeWord("assistant.run-wait.for", wait.for))],
        beneath: together(said("screen.assistant.waits-since"), space, moment(since)),
      }),
    ),
    says,
    layout("acts", ...acts, stop),
  );
}

/** What stopping is called beside each wait: leaving the choice, or doing without the assistant. */
export const stopCalled = (wait: Wait): Phrase | null => {
  switch (wait.for) {
    case "payer":
      return "screen.assistant.stop-here";
    case "estimate":
    case "recipient":
      return "screen.assistant.dont-send";
    case "provider_down":
    case "until":
    case "login":
      return "screen.assistant.without";
    default:
      return null;
  }
};

// ---- once it ended ----

/** Why no account could serve a piece of work to its end, or what it rests on was withdrawn, and what may be done. */
// canon:7h7gk4 — When the AI can't go on
export const endedRefused = (code: string, over: Shown["over"], ways: Ways): View =>
  layout(
    "stack",
    refused(code),
    SET_BY_OWNER.has(code) ? whoeverSets(over, ways) : null,
    SET_BY_OWNER.has(code) || code === "no_ai_offered" ? layout("acts", accountsWay()) : null,
  );
