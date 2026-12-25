// Starting following: what it registers with the packages below, every op provided, and its handle made.
import { documentFacts } from "@civicsmith/intake-capture";
import { registerMandateReader, registerOtherRoutes } from "@civicsmith/intake-fetch";
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheck,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import { registerActReader } from "@civicsmith/kernel-provenance";
import {
  registerFileReferences,
  registerFocusReader,
  registerReleaseJudge,
  registerRowKind,
} from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerAuthority } from "@civicsmith/slice-looks";
import { registerAlsoWatched, registerMeetingClock } from "@civicsmith/slice-operations";
import { registerFollowReader } from "@civicsmith/substrate-time";
import type {
  Following,
  FollowingStart,
  FollowOrder,
  InterestSource,
  PlanReader,
  RegistrationRefused,
  SlotFilled,
  StandingQuestions,
} from "../contract.ts";
import * as acting from "./acting.ts";
import { consumersOf } from "./consuming.ts";
import * as D from "./declare.ts";
import { expungeFollowWords } from "./expunge.ts";
import { follows, giveReading, readFollowNow } from "./following.ts";
import { forgetterOf } from "./forget.ts";
import { followHistory } from "./history.ts";
import { FOLLOW_BUNDLE, POLICY_WATCH_ID } from "./ids.ts";
import { producersOf } from "./items.ts";
import { followLooks, followReadings, rowsLeftOut } from "./looks.ts";
import * as marks from "./marks.ts";
import { meetingClock, meetingsNamed, nameMeetings } from "./meetings.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import * as plans from "./plans.ts";
import { policyVersions, policyWatches } from "./policies.ts";
import { portalEntries } from "./portal.ts";
import * as proposing from "./proposing.ts";
import { alsoWatched, followReader, mandateOf, publisherRoutes, seenBy } from "./readers.ts";
import { followedRow, isPolicy, seenFollowed } from "./sight.ts";
import { FollowingState, fill } from "./state.ts";
import { textOrNull } from "./values.ts";
import { compareVersions } from "./versions.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type ProvisionCode = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startFollowing(start: FollowingStart): Outcome<Following, RegistrationRefused | ProvisionCode, Detail> {
  const state = new FollowingState(start);
  const handle: object = state;
  const following = handle as Following;
  const registered = register(state, following);
  if (registered !== null) return refuse("registration_refused", registered);
  const refused = provide(state);
  return refused === null ? accept(following) : refuse(refused);
}

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

function register(state: FollowingState, following: Following): Detail | null {
  const { capturing, fetching, items, looks, operating, provenance, record, scheduler, time, view, withholding } =
    state.given;
  const { name: type } = FOLLOW_BUNDLE;
  /** Whether the call sees a policy's watch of that id. */
  const seesWatch = (id: Id<string>, ctx: CallContext): boolean => {
    const row = seenFollowed(state, ctx, id);
    return row !== null && isPolicy(row);
  };
  const each: readonly (readonly [string, () => Registered])[] = [
    // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
    ["intake-fetch", () => registerMandateReader(fetching, "follow", mandateOf(state))],
    // canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
    ["intake-fetch", () => registerOtherRoutes(fetching, publisherRoutes(view))],
    ["intake-withholding", () => registerDocumentForgetter(withholding, PACKAGE_NAME, forgetterOf(state))],
    // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
    ["kernel-provenance", () => registerActReader(provenance, "follow", seenBy(state))],
    ["slice-looks", () => registerAuthority(looks, "follow", seenBy(state))],
    [
      "kernel-record",
      () =>
        registerFocusReader(record, type, (follow) => {
          const project = textOrNull<Id<string>>(followedRow(state, follow)?.project);
          return accept(project === null ? [] : [project]);
        }),
    ],
    ["kernel-record", () => registerReleaseJudge(record, type, () => false)],
    ["kernel-record", () => registerFileReferences(record, type, () => [])],
    ["kernel-record", () => registerRowKind(record, POLICY_WATCH_ID, seesWatch)],
    // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
    ["substrate-time", () => registerFollowReader(time, followReader(following))],
    [
      "slice-operations",
      () =>
        registerAlsoWatched(operating, (document) => {
          const [facts = null] = documentFacts(capturing, [document]);
          return facts?.address != null && !facts.addressCut && alsoWatched(state, facts.address);
        }),
    ],
    // canon:n3n7eb — Ask for a document to be monitored
    ["slice-operations", () => registerMeetingClock(operating, meetingClock(state))],
    ...consumersOf(state).map((one) => ["kernel-scheduler", () => registerConsumer(scheduler, one)] as const),
    ...producersOf(state).map((one) => ["kernel-notice", () => registerItemProducer(items, one)] as const),
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code };
  }
  return null;
}

// ---- the slots ----

export const registerPlanReader = (following: Following, reader: PlanReader): Outcome<true, SlotFilled> =>
  fill(following, "plans", reader);
export const registerStandingQuestions = (
  following: Following,
  questions: StandingQuestions,
): Outcome<true, SlotFilled> => fill(following, "questions", questions);
export const registerInterestSource = (following: Following, source: InterestSource): Outcome<true, SlotFilled> =>
  fill(following, "interests", source);
export const registerFollowOrder = (following: Following, order: FollowOrder): Outcome<true, SlotFilled> =>
  fill(following, "order", order);

// ---- the ops ----

/** A guard of an act: whether the call, and the thing named, pass, or the code they are refused with. */
type Guard<C extends string> = (ctx: CallContext, on: string) => C | null;

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: FollowingState): ProvisionCode | null {
  const refusals: ProvisionCode[] = [];
  /** Provides an op whose guards are asked before it runs; one that acts on something is asked them of that by whoever
   *  wants to know what it needs. */
  // canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
  const op = <A, T extends JsonValue, C extends string, N extends Nature>(
    given: Op<A, T, C, N>,
    guards: readonly Guard<NoInfer<C>>[],
    on: ((args: A) => string) | null,
    run: (ctx: CallContext, args: A) => Promise<Outcome<T, NoInfer<C>>>,
  ): void => {
    const refusedBy = (ctx: CallContext, what: string): C | null => {
      for (const guard of guards) {
        const code = guard(ctx, what);
        if (code !== null) return code;
      }
      return null;
    };
    const standing: StandingCheck<C> = async (ctx, what) => {
      const code = refusedBy(ctx, what);
      return code === null ? [] : [{ code }];
    };
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) => {
        const code = refusedBy(ctx, on === null ? "" : on(args));
        return code === null ? await run(ctx, args) : refuse(code);
      },
      null,
      given.description.target === null ? null : standing,
    );
    if (!provided.ok) refusals.push(provided.code);
  };

  const session: Guard<"not_a_session"> = (ctx) => acting.mayAct(ctx);
  const contributes: Guard<"capability_missing"> = (ctx) => acting.mayContribute(state, ctx);
  const seen: Guard<"follow_unknown"> = (ctx, followed) =>
    seenFollowed(state, ctx, followed) === null ? "follow_unknown" : null;
  // The two below are asked after `seen`, so that what is followed is held.
  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  const follow: Guard<"policy_stands"> = (_, followed) => {
    const row = followedRow(state, followed);
    return row !== null && isPolicy(row) ? "policy_stands" : null;
  };
  const joined: Guard<"not_joined"> = (ctx, followed) => {
    const row = followedRow(state, followed);
    return row === null ? null : acting.hasJoined(state, ctx, row);
  };
  const ofFollow = ({ follow: one }: { readonly follow: string }): string => one;
  const ofFollowed = ({ followed }: { readonly followed: string }): string => followed;
  const ofLink = ({ link }: { readonly link: string }): string => link;

  // ---- follows ----

  op(D.followSubject, [session, contributes], null, (ctx, args) => acting.followSubject(state, ctx, args));
  op(D.changeFollow, [session, contributes, seen, follow, joined], ofFollow, (ctx, args) =>
    acting.changeFollow(state, ctx, args),
  );
  op(D.setFollowEnd, [session, contributes, seen, follow, joined], ofFollow, (ctx, args) =>
    acting.setFollowEnd(state, ctx, args),
  );
  op(D.stopFollow, [session, seen, follow], ofFollow, (ctx, args) => acting.stopFollow(state, ctx, args));
  op(D.takeOverFollow, [session, contributes, seen, joined], ofFollowed, (ctx, args) =>
    acting.takeOverFollow(state, ctx, args),
  );
  op(D.follows, [], null, (ctx, args) => follows(state, ctx, args));
  op(D.followHistory, [], null, (ctx, args) => followHistory(state, ctx, args));

  // ---- words that may not be held ----

  op(D.expungeFollowWords, [session, contributes], null, (ctx, args) => expungeFollowWords(state, ctx, args));

  // ---- readings ----

  op(D.followReadings, [], null, (ctx, args) => followReadings(state, ctx, args));
  op(D.followLooks, [], null, (ctx, args) => followLooks(state, ctx, args));
  op(D.readFollowNow, [session, contributes, seen], ofFollowed, (ctx, args) => readFollowNow(state, ctx, args));
  op(D.giveReading, [session, contributes, seen], ofFollowed, (ctx, args) =>
    giveReading(state, ctx, args, () => joined(ctx, args.followed)),
  );
  op(D.compareVersions, [], null, (ctx, args) => compareVersions(state, ctx, args));
  op(D.rowsLeftOut, [], null, (ctx, args) => rowsLeftOut(state, ctx, args));
  op(D.portalEntries, [], null, (ctx, args) => portalEntries(state, ctx, args));

  // ---- the policies the team holds, and documents watched for a body's meetings ----

  op(D.policyWatches, [], null, (ctx, args) => policyWatches(state, ctx, args));
  op(D.policyVersions, [], null, (ctx, args) => policyVersions(state, ctx, args));
  op(D.nameMeetings, [session, contributes], null, (ctx, args) => nameMeetings(state, ctx, args));
  op(D.meetingsNamed, [], null, (ctx, args) => meetingsNamed(state, ctx, args));

  // ---- a watch, and the plan that set it running ----

  op(D.linkWatch, [session, contributes], null, (ctx, args) => plans.linkWatch(state, ctx, args));
  op(D.unlinkWatch, [session, contributes], ofLink, (ctx, args) => plans.unlinkWatch(state, ctx, args));
  op(D.planWatches, [], null, (ctx, args) => plans.planWatches(state, ctx, args));
  op(D.answerWatchQuestion, [session], ofLink, (ctx, args) => plans.answerWatchQuestion(state, ctx, args));

  // ---- marks and flags ----

  op(D.markWatched, [session], null, (ctx, args) => marks.markWatched(state, ctx, args));
  op(D.watchMarks, [session], null, (ctx, args) => marks.watchMarks(state, ctx, args));
  op(D.flagSecondLook, [session, contributes], null, (ctx, args) => marks.flagSecondLook(state, ctx, args));
  op(D.clearSecondLook, [session, contributes], null, (ctx, args) => marks.clearSecondLook(state, ctx, args));
  op(D.secondLooks, [], null, (ctx, args) => marks.secondLooks(state, ctx, args));

  // ---- proposals ----

  op(D.askForFollow, [session, contributes], null, (ctx, args) => proposing.askForFollow(state, ctx, args));
  op(D.proposeFollow, [], null, (ctx, args) => proposing.proposeFollow(state, ctx, args));
  op(D.openFollowProposals, [], null, (ctx, args) => proposing.openFollowProposals(state, ctx, args));
  op(D.acceptFollow, [session, contributes], null, (ctx, args) => proposing.acceptFollow(state, ctx, args));
  op(D.declineFollow, [session, contributes], null, (ctx, args) => proposing.declineFollow(state, ctx, args));
  return refusals[0] ?? null;
}
