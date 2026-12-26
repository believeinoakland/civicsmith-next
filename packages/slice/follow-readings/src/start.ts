// Starting: the handle made; what is registered with other packages; and every op provided.

import { documentFacts } from "@civicsmith/intake-capture";
import { type MandateReader, registerMandateReader, registerOtherRoutes } from "@civicsmith/intake-fetch";
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { type ActReader, registerActReader } from "@civicsmith/kernel-provenance";
import { arm, registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerAuthority } from "@civicsmith/slice-looks";
import { registerAlsoWatched } from "@civicsmith/slice-operations";
import type * as C from "../contract.ts";
import { giveRun, readNowRun } from "./asking.ts";
import { consumers } from "./consumers.ts";
import * as D from "./declare.ts";
import { forget } from "./forgetting.ts";
import { leftOutRun } from "./handing.ts";
import { interestMandate, interestSeen } from "./interests.ts";
import { entriesRun } from "./listings.ts";
import { looksRun, readingsRun } from "./reads.ts";
import { publisherRoutes } from "./routes.ts";
import { compareRun } from "./rows.ts";
import { followedSeen, kindOf, State } from "./state.ts";
import { coversAddress } from "./subjects.ts";
import { isFollowedForAll, noTurnOf, runningAs } from "./turns.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

/** Who may see that something followed, or a stated interest, directed a fetch or a look: whoever may see it. */
const seenAct =
  (state: State): ActReader =>
  (ctx, act) =>
    kindOf(act) === null ? interestSeen(state, ctx, act) : followedSeen(state, ctx, act) !== null;

/** The reasons that fetch itself judges at each order, and refuses by its own code. They are left to it, so that what was
 *  asked for before a pause, or before the member behind left, waits as `intake/gathering` has it, and isn't ended as
 *  of an act that is over. */
const FETCH_JUDGES: ReadonlySet<C.NotRead> = new Set([
  "fetching_paused",
  "pause_unread",
  "member_gone",
  "browser_unread",
]);

/** What something followed, or a stated interest, may fetch now: in the scheduler's call while it is read, as the member behind it; and in a
 *  member's own, as that member, whether or not it is due, stopped or paused, but nothing once it has ended or where only
 *  an act of their own reads it. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
const mandateOf =
  (state: State): MandateReader =>
  (ctx, act) => {
    const isTheirs = ctx.class === "interface" && ctx.session !== null && !ctx.away;
    const mayAsk = (why: readonly C.NotRead[]): boolean =>
      ctx.class === "scheduler" && why.every((each) => FETCH_JUDGES.has(each));
    if (kindOf(act) === null) {
      const stated = interestSeen(state, ctx, act) ? interestMandate(state, act) : null;
      if (stated === null || !(isTheirs || mayAsk(stated.why))) return null;
      const { covers, member } = stated;
      return { member: isTheirs ? ctx.caller : member, covers, finishes: isTheirs, directsLogin: () => false };
    }
    const one = followedSeen(state, ctx, act);
    if (one === null) return null;
    if (isTheirs) {
      const over = noTurnOf(state, one);
      if (over === "ended" || over === "policy_over" || one.settings.access !== "open") return null;
    } else {
      const running = runningAs(state, [act], [one])[0];
      if (!running || !mayAsk(running.runs ? [] : running.why)) return null;
    }
    return {
      member: isTheirs ? ctx.caller : one.behind.member,
      covers: (address, reached) => coversAddress(state, one, address, reached),
      finishes: isTheirs,
      directsLogin: () => false,
    };
  };

export const startFollowReadings: typeof C.startFollowReadings = (start) => {
  const state = new State(start);
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["intake/fetch", () => registerMandateReader(start.fetching, "follow", mandateOf(state))],
    ["intake/fetch", () => registerOtherRoutes(start.fetching, publisherRoutes(start.view))],
    [
      "intake/withholding",
      () => registerDocumentForgetter(start.withholding, D.FOLLOW_READINGS_PACKAGE.name, forget(state)),
    ],
    ["kernel/provenance", () => registerActReader(start.provenance, "follow", seenAct(state))],
    ["slice/looks", () => registerAuthority(start.looks, "follow", seenAct(state))],
    [
      "slice/operations",
      () =>
        registerAlsoWatched(start.operating, (document) => {
          const address = documentFacts(start.capturing, [document])[0]?.address ?? null;
          return address !== null && isFollowedForAll(state, address);
        }),
    ],
    ...consumers(state).map(
      (consumer) => ["kernel/scheduler", () => registerConsumer(start.scheduler, consumer)] as const,
    ),
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provided = [
    provide(D.followReadings, PARSE.followReadings, readingsRun),
    provide(D.followLooks, PARSE.followLooks, looksRun),
    provide(D.readFollowNow, PARSE.readFollowNow, readNowRun),
    provide(D.giveReading, PARSE.giveReading, giveRun),
    provide(D.compareVersions, PARSE.compareVersions, compareRun),
    provide(D.rowsLeftOut, PARSE.rowsLeftOut, leftOutRun),
    provide(D.portalEntries, PARSE.portalEntries, entriesRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  const held: object = state;
  return accept(held as C.FollowReadings);
};

export const armReadings: typeof C.armReadings = async (handle) => {
  await arm(State.of(handle).given.scheduler);
};
