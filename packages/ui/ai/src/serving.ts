// What serves a member's work now: the accounts that pay for it, in the order they are used and as the member puts them;
// which AI does each part of it, or why none does; the AI they would rather have; and what is left of their budgets.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { AiPart } from "@civicsmith/found-ai-gate";
import type { AccountLine } from "@civicsmith/slice-ai-accounts";
import type { AiId } from "@civicsmith/slice-ai-catalog";
import type { MyBudget, ServedBy } from "@civicsmith/slice-ai-use";
import {
  act,
  called,
  field,
  form,
  layout,
  list,
  type Missing,
  meter,
  moment,
  type Phrase,
  row,
  said,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { ableKey, ableShown, type Reach, restShown } from "./able.ts";
import { moved, onOff } from "./accounts.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  aiNamed,
  amountOf,
  entryOf,
  isOwn,
  type Known,
  line,
  listing,
  ownerNamed,
  planNamed,
  receiversOf,
  sentences,
  sizeOf,
  space,
  unstatedOf,
} from "./parts.ts";

export type MyAi = Answer<"myAi">;

const missing = (what: Phrase): Missing => ({ missing: what });

// ---- the order ----

/** Whether an account is the reader's own. */
export const isMine = ({ owner }: AccountLine, me: string): boolean =>
  owner.kind === "member" && String(owner.member) === me;

/** Whether two accounts next to each other may change places: one of them has to be the reader's own, since those of
 *  one project or of the team keep the order their owner gave them, and a project's never come after the team's. */
// canon:mpg6yx — A member can rank the AI accounts available to them
const mayChange = (one: AccountLine | undefined, other: AccountLine | undefined, me: string): boolean =>
  one !== undefined && other !== undefined && (isMine(one, me) || isMine(other, me));

/** The ranking to record, so that these accounts are used in this order. A ranking holds for all of the member's work, so
 *  what an earlier one says of accounts that don't pay for the work shown is kept: each of those stays after every one it
 *  stood after, and a project's before the team's. */
// canon:mpg6yx — A member can rank the AI accounts available to them
export function rankingWith(
  order: readonly AccountLine[],
  before: readonly string[],
  isThere: (account: string) => boolean,
): readonly string[] {
  const all = order.map(({ account }) => String(account));
  const teams = new Set(order.filter(({ owner }) => owner.kind === "team").map(({ account }) => String(account)));
  for (const [at, account] of before.entries()) {
    // An account that is gone would have the whole order refused.
    if (all.includes(account) || !isThere(account)) continue;
    const earlier = before.slice(0, at);
    const after = all.findLastIndex((one) => earlier.includes(one)) + 1;
    const team = all.findIndex((one) => teams.has(one));
    all.splice(team === -1 ? after : Math.min(after, team), 0, account);
  }
  return all;
}

/** The accounts that pay, in the order they are used, each with who receives what it sends; and moving the reader's own. */
// canon:62q7rj — Your AI
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export function payingShown(
  { paying, ranking }: MyAi,
  me: string,
  isThere: (account: string) => boolean,
  known: Known,
): View {
  const move = (at: number, by: 1 | -1): View | null => {
    if (!mayChange(paying[at], paying[at + by], me)) return null;
    return act(OPS.rankAccounts, {
      key: `rank${by}`,
      label: by === 1 ? "screen.ai.move-down" : "screen.ai.move-up",
      reason: "none",
      args: () => ({ accounts: rankingWith(moved(paying, at, by), (ranking ?? []).map(String), isThere) }),
    });
  };
  return layout(
    "stack",
    layout(
      "sheet",
      ...paying.map((one, at) => {
        const [up, down] = [move(at, -1), move(at, 1)];
        return row({
          key: `pays-${one.account}`,
          mark: strong(called(String(at + 1))),
          words: strong(called(one.name)),
          end: onOff(one.on),
          beneath: line(
            isMine(one, me) ? said("screen.your-ai.your-own") : ownerNamed(known, one.owner),
            called(planNamed(known, one.plan)),
          ),
          says: layout(
            "stack",
            layout("small", receiversOf(known, one.ais)),
            up === null && down === null ? null : layout("acts", up, down),
          ),
        });
      }),
    ),
    layout("note", said("screen.connect-ai.place-help"), space, said("screen.your-ai.in-order")),
    paying.length > 1 ? layout("small", said("screen.your-ai.order-says")) : null,
    ranking === null
      ? null
      : layout(
          "acts",
          act(OPS.rankAccounts, {
            label: "screen.your-ai.order-usual",
            tone: "quiet",
            reason: "none",
            args: () => ({ accounts: null }),
          }),
        ),
  );
}

// ---- what does each part ----

/** Why nothing serves, in words. */
const whyNot = (code: Extract<ServedBy, { readonly served: false }>["code"]): View => {
  const word = foreignCodeWord("@civicsmith/slice-ai-use" as never, code);
  return said(word ?? "screen.your-ai.unserved");
};
const isUnoffered = (by: ServedBy): boolean => !by.served && by.code === "no_ai_offered";
/** Which AI would do each part of the work, by which account, or why none would, with the AIs that can where none of
 *  theirs may: parts that stand alike in one line. */
// canon:62q7rj — Your AI
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
export function servingShown({ serving, paying }: MyAi, known: Known): View {
  const reach: Reach = { whose: "mine", accounts: paying, checks: null };
  const parts = Object.keys(serving) as Exclude<AiPart, "explore">[];
  const alike = new Map<string, { readonly by: ServedBy; readonly parts: AiPart[] }>();
  for (const part of parts) {
    const by = serving[part];
    const key = by.served
      ? `${by.account.account} ${by.ai}`
      : isUnoffered(by)
        ? `${by.code} ${ableKey(part, reach, known)}`
        : by.code;
    const held = alike.get(key) ?? { by, parts: [] };
    held.parts.push(part);
    alike.set(key, held);
  }
  const isLacking = parts.some((part) => isUnoffered(serving[part]));
  return layout(
    "stack",
    list(
      [...alike.values()].map(({ by, parts: those }) => [
        strong(
          those.length === parts.length
            ? said("screen.ai.usable-all")
            : listing(...those.map((part) => said(codeWord("ai-gate", part)))),
        ),
        called(": "),
        by.served
          ? said({
              key: "screen.your-ai.served-by",
              values: { ai: aiNamed(known, by.ai), account: by.account.name },
            })
          : whyNot(by.code),
        ...(isUnoffered(by) ? those.slice(0, 1).map((part) => ableShown(part, reach, known)) : []),
      ]),
    ),
    // Where a limit, say, keeps them from everything, that they go on with the rest isn't so.
    isLacking && parts.some((part) => serving[part].served) ? restShown(paying, known) : null,
  );
}

// ---- the AI they would rather have ----

const CHOSEN = "prefers";
/** Choosing the AI that serves the reader's work, among those their accounts reach and that may be used here. `then` is
 *  what the page does once it is chosen. */
// canon:62q7rj — Your AI
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export function choosing({ paying, prefers }: Pick<MyAi, "paying" | "prefers">, known: Known, then?: () => void): View {
  const reached = [...new Set(paying.flatMap(({ ais }) => ais))].filter((id) =>
    Object.values(entryOf(known, id)?.notOffered ?? {}).some((why) => why.length === 0),
  );
  const named = (id: AiId): string => {
    const ai = entryOf(known, id)?.ai;
    if (ai === undefined || isOwn(ai)) return aiNamed(known, id);
    return `${ai.name} · ${[...new Set(ai.plans.map(({ plan }) => planNamed(known, plan)))].join(", ")}`;
  };
  return layout(
    "stack",
    prefers === null
      ? layout("note", said("screen.your-ai.prefers-none"))
      : layout("note", said("screen.your-ai.prefers-now"), space, strong(called(aiNamed(known, prefers)))),
    reached.length === 0
      ? layout("small", said("screen.your-ai.prefers-cannot"))
      : form(
          field({
            name: CHOSEN,
            label: "screen.your-ai.prefers",
            help: "screen.your-ai.prefers-help",
            takes: { one: reached.map((value) => ({ value, words: called(named(value)) })) },
            choices: "menu",
          }),
          layout(
            "acts",
            act(OPS.preferAi, {
              tone: "primary",
              reason: "none",
              args: (given) => {
                const ai = given.chosen(CHOSEN);
                return ai === null ? missing("screen.your-ai.prefers-needed") : { ai };
              },
              ...(then === undefined ? {} : { then }),
            }),
          ),
        ),
    prefers === null
      ? null
      : layout(
          "acts",
          act(OPS.preferAi, {
            label: "screen.your-ai.prefers-no-more",
            tone: "quiet",
            reason: "none",
            args: () => ({ ai: null }),
          }),
        ),
  );
}

// ---- budgets ----

/** What the reader may use of an account that others own, how much of it is used, and what is left. */
// canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
export const budgetShown = (budget: MyBudget, name: View, known: Known): View =>
  row({
    mark: withIcon("clock"),
    words: strong(name),
    beneath: line(
      said(codeWord("ai-accounts", budget.limit.covers)),
      said(codeWord("ai-accounts.account-limit.per", budget.limit.per)),
    ),
    says: layout(
      "stack",
      meter({
        says: [
          strong(
            said({
              key: "screen.ai.used-of",
              values: {
                used: amountOf(budget.used, known.language),
                limit: amountOf(budget.limit.amount, known.language),
              },
            }),
          ),
          called(" · "),
          said({ key: "screen.your-ai.left", values: { left: amountOf(budget.left, known.language) } }),
        ],
        used: sizeOf(budget.used),
        limit: sizeOf(budget.limit.amount),
        small: true,
      }),
      layout(
        "small",
        sentences(
          said(budget.limit.does === "stop" ? "screen.your-ai.budget-stops" : "screen.your-ai.budget-alerts"),
          unstatedOf(budget, known.language),
          together(said("screen.ai.begins-again"), space, moment(budget.ends), called(".")),
        ),
      ),
    ),
  });
