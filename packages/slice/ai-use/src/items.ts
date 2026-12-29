// What of an account waits for its owners in the queue: the part of what `attention.ts` derives that its reader can
// settle by an act, and nothing else. Both go by one reading under the caller's own sight, so they never differ.
import type { ProjectId } from "@civicsmith/kernel-authority";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemRef,
  registerItemProducer,
} from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type AccountOwner,
  acceptWarning,
  clearStop,
  reconnectAccount,
  removeAccount,
} from "@civicsmith/slice-ai-accounts";
import { type Estimate, removeOwnAi, saveOwnAi } from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { waitsFor } from "./attention.ts";
import { OPS } from "./declare.ts";
import { askedToday } from "./explore.ts";
import { instantOf } from "./instants.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must } from "./outcome.ts";
import { isSession } from "./owners.ts";
import type { UseState } from "./state.ts";

// ---- the kinds ----

const kind = <K extends string>(
  name: string,
  id: string,
  resolves: readonly AnyOp[],
  says: readonly K[],
): ItemKind<K> =>
  must(
    declareItemKind<K>({
      owner: PACKAGE_NAME,
      name,
      id,
      class: "to_do",
      resolves,
      aboutBody: false,
      machineWork: false,
      says,
    }),
    `the kind of item ${name}`,
  );
const { op: answerExploring } = OPS.answerExploring;
const EXPLORING = kind<C.ExploringItemCode>(
  "ai_exploring_asked",
  "ai-use-1",
  [answerExploring],
  ["explore_today", "estimate_money", "estimate_calls", "estimate_none"],
);
const RECONNECT = kind("ai_account_to_reconnect", "ai-use-2", [reconnectAccount, removeAccount], ["connect_again"]);
const WARNING = kind("ai_warning_to_accept", "ai-use-3", [acceptWarning, removeAccount], ["warning_to_accept"]);
const STOPPED = kind<C.StoppedItemCode>(
  "ai_account_stopped",
  "ai-use-4",
  [clearStop],
  ["account_stopped", "another_owners_stopped"],
);
const GATEWAY_NAME = kind<C.GatewayNameItemCode>(
  "ai_gateway_name_needed",
  "ai-use-5",
  [saveOwnAi, removeOwnAi],
  ["name_needed", "since_unknown"],
);
export const AI_USE_ITEMS: typeof C.AI_USE_ITEMS = Object.freeze([
  EXPLORING,
  RECONNECT,
  WARNING,
  STOPPED,
  GATEWAY_NAME,
] as const);

// ---- the items ----

type Whose = Pick<Item, "addressed" | "case">;
const TEAMS: Whose = { addressed: [{ to: "administrators" }], case: "installation" };

/** Whom an account's item is addressed to, and where it is filed; `null` for a project's out of the call's sight, which
 *  names nothing of it. */
// canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
function whose({ sight, caller }: CallContext, owner: AccountOwner): Whose | null {
  if (owner.kind === "team") return TEAMS;
  if (owner.kind === "member") return { addressed: [{ to: "member", member: caller }], case: null };
  const project: ProjectId = owner.project;
  return sight.projects === "all" || sight.projects.includes(project)
    ? { addressed: [{ to: "owners", project }], case: { kind: "project", id: project } }
    : null;
}

const between = (low: number | string, high: number | string): string =>
  low === high ? String(low) : `${low}–${high}`;
/** What exploring would take: money, only where it is told whole and in one currency. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
function takes(estimate: Estimate): Item<C.ExploringItemCode>["detail"] {
  if (!estimate.known) return { code: "estimate_none", values: {} };
  const [money, ...others] = estimate.money;
  return money !== undefined && others.length === 0 && estimate.callsWithoutMoney.high === 0
    ? {
        code: "estimate_money",
        values: { amount: between(money.low.amount, money.high.amount), currency: money.low.currency },
      }
    : { code: "estimate_calls", values: { calls: between(estimate.calls.low, estimate.calls.high) } };
}

/** An item, the first act named being its door and the rest its options, each on one thing. */
function item<K extends string>(
  of: ItemKind<K>,
  acts: readonly [AnyOp, ...AnyOp[]],
  on: ItemRef,
  rest: Whose &
    Pick<Item<K>, "key" | "subject" | "summary" | "raised"> &
    Partial<Pick<Item<K>, "detail" | "deadline">> & { readonly rests?: readonly ItemRef[] },
): Item<K> {
  const [first, ...others] = acts;
  const { rests = [on], ...told } = rest;
  return {
    kind: of,
    instances: [],
    detail: rest.summary,
    basis: { rests, derivation: null },
    door: [{ op: first, on }],
    options: others.map((op) => ({ op, on })),
    deadline: null,
    ...told,
  };
}

/** Everything the caller can settle, each by a name that it keeps for as long as it waits and that the same trouble come
 *  again doesn't take. */
async function itemsFor(state: UseState, ctx: CallContext): Promise<readonly Item[]> {
  const { waits, accounts, catalog, days } = await waitsFor(state, ctx);
  const owned = new Map(accounts.map((held) => [held.account, held]));
  const items: Item[] = [];
  for (const one of waits) {
    if (one.about === "gateway_name") {
      const on = { kind: "ai", id: one.ai };
      const { name } = catalog.ai(one.ai) ?? {};
      if (name === undefined) continue;
      items.push(
        item(GATEWAY_NAME, [saveOwnAi, removeOwnAi], on, {
          ...TEAMS,
          key: one.ai,
          subject: { ...on, title: name },
          summary: { code: "name_needed", values: { ai: name } },
          raised: { at: null, why: "since_unknown" },
        }),
      );
      continue;
    }
    if (!("account" in one)) continue;
    const { account } = one;
    const on = { kind: "ai_account", id: account };
    const held = owned.get(account);
    if (one.about === "stopped") {
      // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
      if (!ctx.sight.administers) continue;
      const { since } = one.stop;
      items.push(
        item(STOPPED, [clearStop], on, {
          // The charge fell on the team, whoever's the account is.
          ...TEAMS,
          key: `${account} ${since}`,
          // Another owner's has a name that its reader may not be told, so the item is about its being stopped.
          // canon:m8v6tg — A refusal never names a project the caller cannot see
          subject: held === undefined ? { ...on, kind: "ai_account_stop", title: null } : { ...on, title: held.name },
          summary:
            held === undefined
              ? { code: "another_owners_stopped", values: {} }
              : { code: "account_stopped", values: { account: held.name } },
          raised: { at: since },
        }),
      );
      continue;
    }
    const by = held === undefined ? null : whose(ctx, held.owner);
    if (held === undefined || by === null) continue;
    const { name } = held;
    if (one.about === "reconnect" || one.about === "warning_changed") {
      const { since } = one;
      const told = { ...by, key: `${account} ${since}`, subject: { ...on, title: name }, raised: { at: since } };
      const values = { account: name };
      items.push(
        one.about === "reconnect"
          ? item(RECONNECT, [reconnectAccount, removeAccount], on, {
              ...told,
              summary: { code: "connect_again", values },
            })
          : item(WARNING, [acceptWarning, removeAccount], on, {
              ...told,
              summary: { code: "warning_to_accept", values },
            }),
      );
    } else if (one.about === "exploring") {
      const words = await state.given.questionWords(ctx, one.question);
      // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
      if (words === null) continue;
      const question = { kind: "question", id: one.question } as const;
      items.push(
        item(EXPLORING, [answerExploring], on, {
          addressed: by.addressed,
          case: question,
          key: `${account} ${one.day}`,
          subject: { ...question, title: words },
          rests: [question, on],
          summary: { code: "explore_today", values: { account: name } },
          detail: takes(one.estimate),
          // One whose moment was not kept came some time in its day.
          raised: {
            at: askedToday(state, held, one.day)?.at ?? instantOf(days.between(one.day, one.day).begins),
          },
          deadline: { day: one.day },
        }),
      );
    }
  }
  return items;
}

/** An item's place among all of them, which is a text that no other has. */
const placeOf = ({ kind: { description }, key }: Item): string => `${description.name} ${key}`;

export const registerItems = (state: UseState) =>
  registerItemProducer(state.given.items, {
    name: "ai_accounts_waiting",
    raises: AI_USE_ITEMS,
    read: async (ctx, after, limit) => {
      // Each is an owner's to settle in a session of their own: no assistant and no scheduler is told of any.
      if (!isSession(ctx)) return accept({ items: [], next: null });
      const all = (await itemsFor(state, ctx))
        .map((one) => ({ one, at: placeOf(one) }))
        .sort((a, b) => (a.at < b.at ? -1 : 1))
        .filter(({ at }) => after === null || at > after);
      const page = all.slice(0, limit);
      return accept({
        items: page.map(({ one }) => one),
        next: all.length > page.length ? (page.at(-1)?.at ?? null) : null,
      });
    },
  });
