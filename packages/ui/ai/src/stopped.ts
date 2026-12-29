// When the AI can't go on: why a piece of work can't begin, what one that waits is waiting for, and why no account
// served one that ended, each with who could change that and what the reader may do about it. What another package
// decides, such as which account comes next, is told as it said it and never worked out here.

import { codeWord } from "@civicsmith/edge-words";
import type { AiPart } from "@civicsmith/found-ai-gate";
import type { AccountOwner } from "@civicsmith/slice-ai-accounts";
import type { Recipient } from "@civicsmith/slice-ai-catalog";
import type { RunEnd, StoppedBy, WaitAnswered } from "@civicsmith/slice-assistant";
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
import { ableShown, restShown } from "./able.ts";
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
  ownerWords,
  quoted,
  recipientSaid,
  sentences,
  space,
} from "./parts.ts";

/** What these parts are told of the reader, and of who sets the accounts that pay. */
export type Ways = {
  readonly known: Known;
  readonly keeper: Keeper | null;
  /** The accounts that may pay for the reader's work where the panel stands, in order. */
  readonly paying: Answer<"myAi">["paying"];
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
/** Who can change it where no account at all serves the reader's asking, so that none is named: who sets each of the
 *  accounts that may pay for their work here. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
function whoeverSets(ways: Ways): View {
  const owners = new Map(ways.paying.map(({ owner }) => [ownerKey(owner), owner]));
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
        limit === undefined ? null : limitNamed(limit),
        begins === null ? null : until("screen.ai.begins-again", begins),
      );
};
const limitNamed = ({ covers, counts, per }: NonNullable<Detail["limit"]>): View =>
  small(
    said("screen.assistant.which-limit"),
    space,
    line(
      said(codeWord("ai-accounts", covers)),
      said(codeWord("ai-accounts", counts)),
      said(codeWord("ai-accounts.account-limit.per", per)),
    ),
  );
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

/** Which AIs can do the work that none of the reader's may, the part being known. */
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
const othersShown = (part: AiPart, { known, paying }: Ways): View =>
  layout(
    "stack",
    ableShown(part, { whose: "mine", accounts: paying, checks: null }, known),
    restShown(
      paying.flatMap(({ ais }) => ais),
      known,
    ),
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

/** Who can change what stopped an account: its owner; nobody here, of a limit that its provider sets itself, which is one
 *  that comes with no limit of ours; or `null` for what nobody's setting stopped. */
// canon:7h7gk4 — When the AI can't go on
function whoCan(
  code: string,
  { payer, isOurs }: { readonly payer: AccountOwner | null; readonly isOurs: boolean },
  ways: Ways,
): View | null {
  if (!SET_BY_OWNER.has(code)) return null;
  if (code === "limit_reached" && !isOurs) return small(said("screen.assistant.limit-providers"));
  return payer === null ? small(said("screen.assistant.set-by-its-owner")) : whoSets(payer, ways);
}

/** Why a piece of work would not begin now, or a step of it would not be done: whose account it is, what stopped it,
 *  who could change that, and, where no AI of theirs may do it, which can. */
// canon:7h7gk4 — When the AI can't go on
// canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
export const cannotBegin = ({ code, detail }: Cannot, ways: Ways, part: AiPart | null = null): View =>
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
          whoCan(code, { payer: detail.payer ?? null, isOurs: detail.limit !== undefined }, ways),
        ],
    code === "no_ai_offered" && part !== null ? othersShown(part, ways) : null,
    detail !== null || !SET_BY_OWNER.has(code)
      ? null
      : [whoeverSets(ways), code === "limit_reached" ? small(said("screen.assistant.limit-may-providers")) : null],
    SET_BY_OWNER.has(code) ? layout("acts", accountsWay()) : null,
  );

/** The one account that stopped work which waits or ended: whose it is, or that it isn't named to the reader; which limit
 *  it was; and who could change that. */
// canon:7h7gk4 — When the AI can't go on
// canon:m8v6tg — A refusal never names a project the caller cannot see
function stoppedShown({ code, account, payer, limit }: StoppedBy, ways: Ways): View {
  const name = ways.accounts[account];
  return layout(
    "stack",
    small(
      said("screen.assistant.which-account"),
      space,
      name === undefined || payer === null
        ? accountNamed(account, payer, ways)
        : line(called(name), ownerNamed(ways.known, payer)),
    ),
    limit === null ? null : limitNamed(limit),
    whoCan(code, { payer, isOurs: limit !== null }, ways),
  );
}

/** That no account serves the reader's asking where the panel stands, and why. What only waits for them to agree, or to be
 *  told of a recipient, is asked beside what the work would take. */
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
export const servesNone = (code: Cannot["code"], ways: Ways): View =>
  code === "payer_not_agreed" || code === "recipient_not_told"
    ? refused(code)
    : layout(
        "stack",
        paragraph(strong(said("screen.assistant.none-serves"))),
        cannotBegin({ code, detail: null }, ways, "ask"),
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
type Waits = Pick<Shown, "run" | "over">;
/** Work that waits, since when, with whoever may answer it. */
type AtWait = { readonly shown: Waits; readonly ways: Ways; readonly since: string };

/** Answering what a piece of work waits for, by which it goes on. However it was answered, or refused, where it stands
 *  is read anew. */
const answering = (
  { shown: { run }, ways: { keeper }, since }: AtWait,
  key: string,
  label: Phrase,
  answer: (given: Given) => Answered | Missing,
  options: { readonly tone?: "primary"; readonly tell?: Recipient | null } = {},
): View => {
  const { tone, tell = null } = options;
  const anew = (): void => void keeper?.follow(run);
  return act(OPS.answerRunWait, {
    // The same may be asked of one piece of work again, and what was answered then stands beside no other wait.
    key: `${run}-${since}-${key}`,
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
/** A provider that doesn't answer: each other account the work could go to at once, or once the reader has waited for as
 *  long as they say. By itself it moves only where that asks them nothing: to an account of their own or one whose owner
 *  may pay already, as the program says, and whose recipient they were told of. `answerRunWait` refuses any other then,
 *  which they can still switch to at once. */
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
function downShown({ others, movesAt }: Extract<Wait, { readonly for: "provider_down" }>, at: AtWait): View {
  const { ways, shown } = at;
  const { known, now } = ways;
  const later = others.filter(
    ({ account: { owner }, payerAgreed, recipientToTell }) =>
      recipientToTell === null && (payerAgreed || (owner.kind === "member" && String(owner.member) === ways.me)),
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
                later.length === others.length ? null : said("screen.assistant.wait-first-unasked"),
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
                one: later.map(({ account }) => ({
                  value: String(account.account),
                  words: line(called(account.name), ownerWords(known, account.owner)),
                })),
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
/** A limit or a free amount that ends; room that other work takes; or, of no account that refused, that one is to be
 *  found anew, or that the setting which keeps material away from every AI can't be read just then: the program doesn't
 *  say which. */
// canon:7h7gk4 — When the AI can't go on
function untilShown({ until: ends, by }: Extract<Wait, { readonly for: "until" }>, ways: Ways): Moment {
  const why =
    ends !== null
      ? "screen.assistant.until-limit"
      : by === null
        ? "screen.assistant.until-anew"
        : "screen.assistant.until-room";
  return {
    says: [
      small(said(why)),
      ends === null ? null : until("screen.assistant.goes-on-at", ends),
      by === null ? null : stoppedShown(by, ways),
    ],
    acts: by === null ? [] : [accountsWay()],
  };
}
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
      return untilShown(wait, ways);
    case "captures":
      return told(until("screen.assistant.captures-until", wait.until));
    // A sign-in at a source can't be begun here, so the page is read and brought in by the reader.
    // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
    case "login":
      return {
        says: [
          wait.address === null
            ? small(said("screen.assistant.login-address-gone"))
            : small(said("screen.assistant.login-at"), space, linkBeside(wait.address, identifier(wait.address))),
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
  const { says, acts } = momentOf(wait, { shown, ways, since }, estimate);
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

/** Why no account could serve a piece of work to its end, with the account that stopped it where one did; or that what it
 *  rests on was withdrawn; and what may be done. */
// canon:7h7gk4 — When the AI can't go on
export const endedRefused = (
  { code, by }: Pick<Extract<RunEnd, { readonly why: "refused" }>, "code" | "by">,
  ways: Ways,
): View =>
  layout(
    "stack",
    refused(code),
    by === null ? null : stoppedShown(by, ways),
    SET_BY_OWNER.has(code) || code === "no_ai_offered" ? layout("acts", accountsWay()) : null,
  );
