// Starting the inbox: what it gives the scheduler and the catalog of what is put before members, and the handler of each
// op, whose guards are asked before it runs.
import type { RegistrationRefused, WordsMalformed } from "@civicsmith/intake-capture";
import type { DemandKindUnlisted } from "@civicsmith/intake-withholding";
import type { CapabilityMissing, NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type AuthoredNature,
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheck,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type { ExpungeGround, GroundIncomplete } from "@civicsmith/kernel-store";
import type { Inbox, InboxStart, ItemUnknown, SecretKeyMalformed } from "../contract.ts";
import * as arriving from "./arriving.ts";
import { turnedAway } from "./bounds.ts";
import { consumersOf } from "./consumers.ts";
import * as D from "./declare.ts";
import * as inbox from "./inbox.ts";
import { producerOf } from "./notices.ts";
import { accept, refuse } from "./outcome.ts";
import * as removing from "./removing.ts";
import { markOf, parseKey } from "./secret.ts";
import { InboxState } from "./state.ts";
import { said } from "./values.ts";
import { itemRow, ownSession, View } from "./view.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type ProvideCode = OpNotOwned | OpNameTaken | DryRunMismatch;
type StartCode = SecretKeyMalformed | RegistrationRefused | ProvideCode;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startInbox(start: InboxStart): Outcome<Inbox, StartCode, Detail> {
  const key = parseKey(start.secretKey);
  if (key === null) return refuse("secret_key_malformed");
  const state = new InboxState(start, key, markOf(key));
  const handle: object = state;
  const refused = register(state);
  if (refused !== null)
    return { ok: false, code: "registration_refused", ...refused } as Outcome<never, StartCode, Detail>;
  const provided = provide(state);
  return provided === null ? accept(handle as Inbox) : refuse(provided);
}

/** Registers what the inbox gives other packages, and answers the first refusal, naming whose it is. The refusal's own
 *  code takes the place of nothing: it is told beside the package. */
function register(state: InboxState): Detail | null {
  const { scheduler, items } = state.given;
  const each: readonly (readonly [string, () => { readonly ok: boolean; readonly code?: string }])[] = [
    ...consumersOf(state).map((one) => ["kernel-scheduler", () => registerConsumer(scheduler, one)] as const),
    ["kernel-notice", () => registerItemProducer(items, producerOf(state))],
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code ?? "" };
  }
  return null;
}

type Items = OffendingItems;
/** A guard of an act: the code it refuses with, and whether the call and the thing acted on pass. */
type Guards<C extends string> = readonly (readonly [C, (ctx: CallContext, on: string) => boolean])[];
type Acting = NotASession | CapabilityMissing;

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: InboxState): ProvideCode | null {
  const refusals: ProvideCode[] = [];
  const itemsOf = (on: string): Items => (on === "" ? {} : { items: [on as Id<string>] });

  /** Provides an op whose guards are asked before it runs; one that acts on a thing is asked them of that thing by
   *  whoever wants to know what the act needs. An act leaves the alarm set for whatever it owes now, a refused one that
   *  left a file to drop included. */
  const op = <A, T extends JsonValue, C extends string, N extends Nature, G extends C>(
    given: Op<A, T, C, N>,
    guards: Guards<G>,
    on: ((args: A) => string) | null,
    run: (ctx: CallContext, args: A) => Promise<Outcome<T, C, Items>> | Outcome<T, C, Items>,
  ): void => {
    const { target, nature } = given.description;
    const standing: StandingCheck<C> = async (ctx, id) =>
      guards
        .filter(([, holds]) => !holds(ctx, id))
        .slice(0, 1)
        .map(([code]) => ({ code, ...itemsOf(id) }));
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) => {
        const thing = on === null ? "" : on(args);
        const refused = guards.find(([, holds]) => !holds(ctx, thing))?.[0];
        if (refused !== undefined) return refuse(refused, itemsOf(thing)) as Outcome<T, C, Items>;
        const answer = await run(ctx, args);
        if (nature !== "look") await state.arm();
        return answer;
      },
      null,
      target === null ? null : standing,
    );
    if (provided.ok) return;
    if (provided.code === "standing_check_mismatch")
      throw new TypeError(`inbox: the op ${given.description.name} was given no standing check`);
    refusals.push(provided.code);
  };

  const SESSION: Guards<NotASession> = [["not_a_session", (ctx) => ownSession(state, ctx)]];
  const ACTING: Guards<Acting> = [...SESSION, ["capability_missing", (ctx) => state.given.contribute(ctx)]];
  const ON_ITEM: Guards<Acting | ItemUnknown> = [
    ...ACTING,
    [
      "item_unknown",
      (ctx, item) => {
        const row = itemRow(state, item);
        return row !== null && new View(state, ctx).item(row);
      },
    ],
  ];
  const NONE: Guards<never> = [];

  // ---- the door ----

  op(D.doorbell, NONE, null, (ctx) => accept(arriving.doorbell(state, ctx)));
  op(D.knock, NONE, null, (ctx, given) => arriving.knock(state, ctx, given));

  // ---- the inbox ----

  op(D.inbox, SESSION, null, (ctx, asked) => inbox.inbox(state, ctx, asked));
  op(D.inboxItem, SESSION, null, (ctx, { item }) => inbox.inboxItem(state, ctx, item));
  op(D.messagesNaming, SESSION, null, (ctx, { item }) => accept(inbox.messagesNaming(state, ctx, item)));
  op(D.knocksTurnedAway, SESSION, null, () => accept(turnedAway(state)));
  op(
    D.pullItem,
    ON_ITEM,
    ({ item }) => item,
    (ctx, { item, stated, reason }) =>
      said(reason) ? inbox.pullItem(state, ctx, item, stated, reason) : refuse("words_malformed"),
  );
  provideDiscard();
  op(
    D.returnItem,
    ON_ITEM,
    ({ item }) => item,
    (ctx, { item, reason }) => (said(reason) ? inbox.returnItem(state, ctx, item, reason) : refuse("words_malformed")),
  );
  op(D.gatekeeper, SESSION, null, () => accept(inbox.gatekeeper(state)));
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  const ADMINISTERING: Guards<NotASession | NotAnAdministrator> = [
    ...SESSION,
    ["not_an_administrator", (ctx) => ctx.sight.administers],
  ];
  op(D.setGatekeeper, ADMINISTERING, null, (ctx, { on }) => accept(inbox.setGatekeeper(state, ctx, on)));

  // ---- expunging ----

  op(
    D.expungeItem,
    ON_ITEM,
    ({ item }) => item,
    (ctx, { item, ground, reason }) => {
      const barred = barring(ground, reason);
      return barred === null ? removing.expungeItem(state, ctx, item, ground, reason) : refuse(barred);
    },
  );
  return refusals[0] ?? null;

  /** Why an expunging can't be asked for as it is stated, or `null`. */
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  function barring(
    ground: ExpungeGround,
    reason: string,
  ): WordsMalformed | GroundIncomplete | DemandKindUnlisted | null {
    if (!said(reason)) return "words_malformed";
    if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
    if (ground.ground !== "lawful_demand") return null;
    if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
    return state.given.demandKnown(ground.demandKind) ? null : "demand_kind_unlisted";
  }

  /** Provides the discarding of several items. What is asked of each is asked by whoever wants to know what the act
   *  needs, and by the act of every one; the call itself is held only to what turns on the caller, since what one item is
   *  refused with is a code of its own. */
  function provideDiscard(): void {
    const given: typeof D.discardItems = D.discardItems;
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, { items, reason }) => {
        const refused = ACTING.find(([, holds]) => !holds(ctx, ""))?.[0];
        if (refused !== undefined) return refuse(refused);
        if (!said(reason)) return refuse("words_malformed");
        const answer = inbox.discardItems(state, ctx, items, reason);
        await state.arm();
        return accept(answer);
      },
      null,
      (async (ctx: CallContext, id: Id<string>) =>
        ON_ITEM.filter(([, holds]) => !holds(ctx, id))
          .slice(0, 1)
          .map(([code]) => ({ code, ...itemsOf(id) }))) as unknown as StandingCheck<CodesOf<typeof given>>,
    );
    if (!provided.ok) refusals.push(provided.code as ProvideCode);
  }
}

type CodesOf<O> = O extends Op<infer _A, infer _T, infer C, AuthoredNature> ? C : never;
