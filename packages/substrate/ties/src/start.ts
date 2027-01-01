// Starting ties: its kinds, its reads and what it answers to a search registered with `kernel/dimension`, `links_to`,
// the theme row kind and the theme-leg check with `kernel/record`, its consumers with `kernel/scheduler`, its ops
// provided, and its handle made.
import { registerDimension } from "@civicsmith/kernel-dimension";
import { type Instant, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OffendingItems,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import { type Edge, registerCheck, registerEdgeKind, registerRowKind } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase, registerConsumer } from "@civicsmith/kernel-scheduler";
import {
  parseAcceptance,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  registerWordsForgetter,
} from "@civicsmith/kernel-work";
import type { ConnectionKind, RegistrationRefused, ThemeProposal, Ties, TiesStart } from "../contract.ts";
import { assertedRun, assertRun, connectionsOfRun, withdrawRun } from "./asserting.ts";
import { HUB_BOUND, KINDS } from "./connections.ts";
import {
  acceptThemeProposal,
  assertConnection,
  asserted,
  attachStepSource,
  chooseMention,
  connectionsOf,
  declareTheme,
  deriveThrough,
  editSystemRule,
  judgeFileMembership,
  judgeSharedIdentifier,
  markFileMembershipsStale,
  openThemeProposals,
  overlaps,
  parseAssert,
  parseAsserted,
  parseAttach,
  parseChoose,
  parseConnectionsOf,
  parseDeclareTheme,
  parseDerive,
  parseEditRule,
  parseFileMemberships,
  parseJudgeFile,
  parseJudgeShared,
  parseOverlaps,
  parsePlace,
  parseReadTheme,
  parseRules,
  parseStepSources,
  parseThemes,
  parseThemesOf,
  parseWithdraw,
  parseWithdrawPlacement,
  placeInTheme,
  proposeForTheme,
  readTheme,
  recordFileMemberships,
  setAsideThemeProposal,
  stepSources,
  systemRules,
  THEME_ID,
  themes,
  themesOf,
  withdrawConnection,
  withdrawFromTheme,
  withdrawStepSource,
} from "./declare.ts";
import { chooseRun, derivationDue, deriveChanged, deriveRun } from "./derive.ts";
import { attachRun, judgeFileRun, judgeSharedRun, markStaleRun, recordFilesRun, stepSourcesRun } from "./evidenced.ts";
import { forgetThemeWords, tiesExpunged } from "./expunged.ts";
import { neighboursOf, rederiveOf } from "./neighbours.ts";
import { accept, must, refuse } from "./outcome.ts";
import { overlapsRun } from "./overlaps.ts";
import { relationshipsRemoved } from "./removed.ts";
import { allRules, editRuleRun } from "./rules.ts";
import { RECORD_TYPES, searchOf } from "./searched.ts";
import { TiesState } from "./state.ts";
import {
  acceptRun,
  declareThemeRun,
  openProposalsRun,
  placeRun,
  proposeRun,
  readThemeRun,
  setAsideRun,
  themesOfRun,
  themesRun,
  withdrawPlacementRun,
} from "./themes.ts";

/** What a `links_to` edge means, as registered with the record. */
const LINKS_TO_MEANING = "the source document itself links to the target document, as captured; never a citation";

/** Whether an edge's target is a theme, or a placement in one as a walk names it (`THEME-…:` and the target's key). */
// canon:2swc10 — A theme is never the basis of a claim, and the attempt is refused by name
export function restsOnTheme(edge: Edge): boolean {
  if (edge.status === "severed") return false;
  const [theme] = edge.target.split(":");
  return parseId(THEME_ID, theme).ok;
}

/** The consumer's phase: after the packages that change resolutions, which have none of their own. */
const DERIVE_PHASE = 1;

// Every op is provided here, at startup, before the composition root admits a caller. Each handler runs its op's
// parser first, as the door does, so a package's call is held to the same checks as a request from outside, and marks
// ties as serving, which closes its slots.
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:2swc10 — A theme is never the basis of a claim, and the attempt is refused by name
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startTies(
  start: TiesStart,
): Outcome<
  Ties,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new TiesState(start);
  const kinds = registerDimension(start.dimension, {
    recordTypes: RECORD_TYPES,
    relationshipKinds: KINDS.map(({ kind, class: cls }) => ({
      name: kind,
      graded: cls !== "hunch",
      hubBound: HUB_BOUND,
      class: cls,
    })),
    neighbours: (ctx, ask) => neighboursOf(state, ctx, ask),
    removed: (ctx, ask) => relationshipsRemoved(state, ctx, ask),
    rederive: (ctx, ask) => rederiveOf(state, ctx, ask),
    find: searchOf(state),
  });
  if (!kinds.ok) return refuse("registration_refused", { kernel: "kernel-dimension", kernelCode: kinds.code });
  const names = {} as Record<ConnectionKind, (typeof kinds.value)[number]>;
  KINDS.forEach(({ kind }, i) => {
    const name = kinds.value[i];
    if (name === undefined) throw new TypeError("ties: the registry named fewer kinds than were registered");
    names[kind] = name;
  });
  state.kinds = names;
  const edge = registerEdgeKind(start.record, "links_to", LINKS_TO_MEANING);
  if (!edge.ok) return refuse("registration_refused", { kernel: "kernel-record", kernelCode: edge.code });
  state.linksTo = edge.value;
  // A theme's id is a row kind, so an edge to a theme resolves and the check below refuses it by name.
  // canon:2swc10 — A theme is never the basis of a claim, and the attempt is refused by name
  // A theme is held in meaning, team-wide, and read by every caller, so no call's context narrows whether it is seen.
  // canon:zhpgtn — Meaning: the dimensions, the norms, and the questions and findings projects share
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  const rows = registerRowKind(start.record, THEME_ID, (id) => state.holdsTheme(id));
  if (!rows.ok) return refuse("registration_refused", { kernel: "kernel-record", kernelCode: rows.code });
  const check = registerCheck(start.record, {
    name: "theme_leg",
    invariant: 6,
    appliesTo: "every",
    scopes: ["corpus", "meaning", "project", "published"],
    readsAcross: [],
    codes: ["theme_leg"],
    judge: (subject) =>
      subject.edges.some(restsOnTheme) ? [{ code: "theme_leg", severity: "error", path: "bundle.md" }] : [],
  });
  if (!check.ok) return refuse("registration_refused", { kernel: "kernel-record", kernelCode: check.code });
  const owed = (now: Instant) => derivationDue(state, now);
  const consumers: readonly ConsumerSpec[] = [
    {
      name: "connection-derive",
      phase: must(parsePhase(DERIVE_PHASE), "the consumer's phase"),
      wake: owed,
      due: owed,
      run: (ctx) => deriveChanged(state, ctx),
      holdsItself: false,
    },
    tiesExpunged(state),
  ];
  for (const one of consumers) {
    const consumer = registerConsumer(start.scheduler, one);
    if (!consumer.ok) return refuse("registration_refused", { kernel: "kernel-scheduler", kernelCode: consumer.code });
  }

  const forgets = registerWordsForgetter(start.work, forgetThemeWords(state));
  if (!forgets.ok) return refuse("registration_refused", { kernel: "kernel-work", kernelCode: forgets.code });

  const served =
    <A, T, C extends string>(
      parse: (input: unknown) => Outcome<A, C>,
      runOp: (ctx: CallContext, args: A) => Promise<Outcome<T, C, OffendingItems>>,
    ) =>
    async (ctx: CallContext, given: unknown): Promise<Outcome<T, C, OffendingItems>> => {
      state.served = true;
      const args = parse(given);
      return args.ok ? runOp(ctx, args.value) : args;
    };
  const ops = start.ops;
  const provisions: readonly Outcome<true, OpNotOwned | OpNameTaken | DryRunMismatch | "standing_check_mismatch">[] = [
    provideOp(
      ops,
      assertConnection,
      served(parseAssert, (ctx, args) => assertRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      withdrawConnection,
      served(parseWithdraw, (ctx, args) =>
        withdrawRun(state, ctx, args, ["asserted_referential", "asserted_temporal"]),
      ),
      null,
      null,
    ),
    provideOp(
      ops,
      deriveThrough,
      served(parseDerive, (ctx, args) => deriveRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      chooseMention,
      served(parseChoose, (ctx, args) => chooseRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      systemRules,
      served(parseRules, async () => accept(allRules(state))),
      null,
      null,
    ),
    provideOp(
      ops,
      editSystemRule,
      served(parseEditRule, (ctx, args) => editRuleRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      judgeSharedIdentifier,
      served(parseJudgeShared, (ctx, args) => judgeSharedRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      attachStepSource,
      served(parseAttach, (ctx, args) => attachRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      withdrawStepSource,
      served(parseWithdraw, (ctx, args) => withdrawRun(state, ctx, args, ["step_source"])),
      null,
      null,
    ),
    provideOp(
      ops,
      stepSources,
      served(parseStepSources, (ctx, args) => stepSourcesRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      recordFileMemberships,
      served(parseFileMemberships, (ctx, args) => recordFilesRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      markFileMembershipsStale,
      served(parseFileMemberships, (ctx, args) => markStaleRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      judgeFileMembership,
      served(parseJudgeFile, (ctx, args) => judgeFileRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      declareTheme,
      served(parseDeclareTheme, (ctx, args) => declareThemeRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      placeInTheme,
      served(parsePlace, (ctx, args) => placeRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      proposeForTheme,
      served(parseProposed<ThemeProposal>, (ctx, args) => proposeRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      acceptThemeProposal,
      served(parseAcceptance<ThemeProposal>, (ctx, args) => acceptRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      setAsideThemeProposal,
      served(parseSettingAside, (ctx, args) => setAsideRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      withdrawFromTheme,
      served(parseWithdrawPlacement, (ctx, args) => withdrawPlacementRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      openThemeProposals,
      served(parseProposalsAsked, (ctx, args) => openProposalsRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      themes,
      served(parseThemes, (ctx, args) => themesRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      readTheme,
      served(parseReadTheme, (ctx, args) => readThemeRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      themesOf,
      served(parseThemesOf, (ctx, args) => themesOfRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      connectionsOf,
      served(parseConnectionsOf, (ctx, args) => connectionsOfRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      asserted,
      served(parseAsserted, (ctx, args) => assertedRun(state, ctx, args)),
      null,
      null,
    ),
    provideOp(
      ops,
      overlaps,
      served(parseOverlaps, (ctx, args) => overlapsRun(state, ctx, args)),
      null,
      null,
    ),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("ties: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as Ties);
}
