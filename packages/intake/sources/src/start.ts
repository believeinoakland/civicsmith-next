// Starting sources: what it gives capture, the scheduler and the catalog of what is put before members, and the handler
// of each op, whose guards are asked before it runs.
import { type RegistrationRefused, registerPaidReader, type WordsMalformed } from "@civicsmith/intake-capture";
import { type DemandKindUnlisted } from "@civicsmith/intake-withholding";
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
import type { ItemUnknown, SecretKeyMalformed, Sources, SourcesStart, SourceUnknown } from "../contract.ts";
import * as arriving from "./arriving.ts";
import { mayBeShown } from "./attribution.ts";
import { turnedAway } from "./bounds.ts";
import * as consent from "./consent.ts";
import { consumersOf } from "./consumers.ts";
import * as D from "./declare.ts";
import * as disclose from "./disclose.ts";
import * as genuine from "./genuine.ts";
import * as givers from "./givers.ts";
import { sourceTold } from "./history.ts";
import * as inbox from "./inbox.ts";
import { sayKnowsSource } from "./knowing.ts";
import { producerOf } from "./notices.ts";
import { accept, refuse } from "./outcome.ts";
import { pageAfter } from "./pages.ts";
import * as paid from "./paid.ts";
import { paidReader } from "./paid.ts";
import * as removing from "./removing.ts";
import { parseKey } from "./secret.ts";
import { idOf, SourcesState } from "./state.ts";
import { said } from "./values.ts";
import { givenOf, itemRow, ownSession, seesHeld, View } from "./view.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type ProvideCode = OpNotOwned | OpNameTaken | DryRunMismatch;
type StartCode = SecretKeyMalformed | RegistrationRefused | ProvideCode;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startSources(start: SourcesStart): Outcome<Sources, StartCode, Detail> {
  const key = parseKey(start.secretKey);
  if (key === null) return refuse("secret_key_malformed");
  const state = new SourcesState(start, key);
  const handle: object = state;
  const sources = handle as Sources;
  const refused = register(state, sources);
  if (refused !== null)
    return { ok: false, code: "registration_refused", ...refused } as Outcome<never, StartCode, Detail>;
  const provided = provide(state);
  return provided === null ? accept(sources) : refuse(provided);
}

/** Registers what sources gives other packages, and answers the first refusal, naming whose it is. The refusal's own
 *  code takes the place of nothing: it is told beside the package. */
function register(state: SourcesState, sources: Sources): Detail | null {
  const { capturing, scheduler, items } = state.given;
  const each: readonly (readonly [string, () => { readonly ok: boolean; readonly code?: string }])[] = [
    ["intake-capture", () => registerPaidReader(capturing, paidReader(sources))],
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
function provide(state: SourcesState): ProvideCode | null {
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
      throw new TypeError(`sources: the op ${given.description.name} was given no standing check`);
    refusals.push(provided.code);
  };

  const SESSION: Guards<NotASession> = [["not_a_session", (ctx) => ownSession(state, ctx)]];
  const ACTING: Guards<Acting> = [...SESSION, ["capability_missing", (ctx) => state.given.contribute(ctx)]];
  const ON_DOCUMENT: Guards<Acting | "document_unknown"> = [
    ...ACTING,
    ["document_unknown", (ctx, document) => seesHeld(state, ctx, document)],
  ];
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
  const ON_SOURCE: Guards<Acting | SourceUnknown> = [
    ...ACTING,
    ["source_unknown", (ctx, source) => new View(state, ctx).source(source)],
  ];
  const SEEN_SOURCE: Guards<NotASession | SourceUnknown> = [
    ...SESSION,
    ["source_unknown", (ctx, source) => new View(state, ctx).source(source)],
  ];
  const NONE: Guards<never> = [];

  // ---- the door ----

  op(D.doorbell, NONE, null, (ctx) => accept(arriving.doorbell(state, ctx)));
  op(D.knock, NONE, null, (ctx, given) => arriving.knock(state, ctx, given));
  op(D.answerAsSource, NONE, null, (ctx, given) => consent.answerAsSource(state, ctx, given));

  // ---- the inbox ----

  op(D.inbox, SESSION, null, (ctx, asked) => inbox.inbox(state, ctx, asked));
  op(D.inboxItem, SESSION, null, (ctx, { item }) => inbox.inboxItem(state, ctx, item));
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
  op(
    D.recordAnswer,
    ON_ITEM,
    ({ item }) => item,
    (ctx, { item, reason }) =>
      said(reason) ? consent.recordAnswer(state, ctx, item, reason) : refuse("words_malformed"),
  );
  op(D.gatekeeper, SESSION, null, () => accept(inbox.gatekeeper(state)));
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  const ADMINISTERING: Guards<NotASession | NotAnAdministrator> = [
    ...SESSION,
    ["not_an_administrator", (ctx) => ctx.sight.administers],
  ];
  op(D.setGatekeeper, ADMINISTERING, null, (ctx, { on }) => accept(inbox.setGatekeeper(state, ctx, on)));

  // ---- a source ----

  op(
    D.source,
    SEEN_SOURCE,
    ({ source }) => source,
    (ctx, { source }) => accept(sourceTold(new View(state, ctx), source)),
  );
  op(
    D.givenBy,
    SEEN_SOURCE,
    ({ source }) => source,
    (ctx, { source, after, limit }) => {
      const view = new View(state, ctx);
      const seen = givenOf(state, source)
        .filter((given) => view.given(given))
        .map(({ item, document, arrived, at }) => ({
          key: item === null ? `${document} ${arrived}` : String(item.item),
          item: {
            item: item === null ? null : idOf<"INBX">(item.item),
            document: document === null ? null : idOf<"INFO">(document),
            at: at as ReturnType<SourcesState["instant"]>,
          },
        }));
      return pageAfter(seen.reverse(), after, limit);
    },
  );
  op(
    D.recordGiver,
    ON_DOCUMENT,
    ({ document }) => document,
    (ctx, given) => (said(given.reason) ? givers.recordGiver(state, ctx, given) : refuse("words_malformed")),
  );
  op(D.sourcesOf, SESSION, null, (ctx, { document }) => givers.sourcesOf(state, ctx, document));
  op(D.giversStated, SESSION, null, (ctx, { document, after, limit }) =>
    givers.giversStated(state, ctx, document, after, limit),
  );
  op(
    D.sayKnowsSource,
    ON_SOURCE,
    ({ source }) => source,
    (ctx, { source, knows }) => accept(sayKnowsSource(state, ctx, source, knows)),
  );
  op(
    D.recordShownGenuine,
    ON_DOCUMENT,
    ({ document }) => document,
    (ctx, given) => genuine.recordShownGenuine(state, ctx, given),
  );
  op(D.shownGenuineStated, SESSION, null, (ctx, { document, after, limit }) =>
    genuine.shownGenuineStated(state, ctx, document, after, limit),
  );
  op(
    D.recordDisclosure,
    ON_SOURCE,
    ({ source }) => source,
    (ctx, given) => disclose.recordDisclosure(state, ctx, given),
  );
  op(D.readDetail, SESSION, null, (ctx, { source, entry }) => disclose.readDetail(state, ctx, source, entry));
  op(D.detailReads, SESSION, null, (ctx, { source, after, limit }) =>
    disclose.detailReads(state, ctx, source, after, limit),
  );

  // ---- consent ----

  op(
    D.askConsent,
    ON_SOURCE,
    ({ source }) => source,
    (ctx, { source, to }) => consent.askConsent(state, ctx, source, to),
  );
  op(D.consents, SESSION, null, (ctx, { source, after, limit }) => consent.consents(state, ctx, source, after, limit));
  op(D.readConsentEvidence, SESSION, null, (ctx, { source, consent: one }) =>
    consent.readConsentEvidence(state, ctx, source, one),
  );
  op(
    D.recordConsent,
    ON_SOURCE,
    ({ source }) => source,
    (ctx, { source, to, given, evidence }) =>
      consent.recordTold(state, ctx, { source, of: to, gives: "consent", given, evidence }),
  );
  op(
    D.recordWithdrawal,
    ON_SOURCE,
    ({ source }) => source,
    (ctx, { source, of, given, evidence }) =>
      withoutClaim(consent.recordTold(state, ctx, { source, of, gives: "withdrawal", given, evidence })),
  );
  op(D.mayBeShown, SESSION, null, (ctx, { source, audience }) => mayBeShown(state, ctx, source, audience));

  // ---- paid results, and removing ----

  op(
    D.markPaidResult,
    ON_DOCUMENT,
    ({ document }) => document,
    (ctx, given) => paid.markPaidResult(state, ctx, given),
  );
  op(D.paidMarks, SESSION, null, (ctx, { document }) => paid.paidMarks(state, ctx, document));
  op(
    D.expungeItem,
    ON_ITEM,
    ({ item }) => item,
    (ctx, { item, ground, reason }) => {
      const barred = barring(ground, reason);
      return barred === null ? removing.expungeItem(state, ctx, item, ground, reason) : refuse(barred);
    },
  );
  op(
    D.expungeDetail,
    ON_SOURCE,
    ({ source }) => source,
    (ctx, { source, entry, ground, reason }) => {
      const barred = barring(ground, reason);
      return barred === null ? removing.expungeDetail(state, ctx, source, entry, ground, reason) : refuse(barred);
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

/** A withdrawal is never refused for being of a claim. */
function withoutClaim<T, C extends string>(
  outcome: Outcome<T, C | "claim_unconfirmed">,
): Outcome<T, Exclude<C, "claim_unconfirmed">> {
  if (!outcome.ok && outcome.code === "claim_unconfirmed")
    throw new TypeError("sources: a withdrawal was refused as of a claim");
  return outcome as Outcome<T, Exclude<C, "claim_unconfirmed">>;
}
