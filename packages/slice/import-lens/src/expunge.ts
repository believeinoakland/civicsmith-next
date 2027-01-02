// Removing for good why a statement was applied to an imported finding, by a member's act or with the edition it was
// applied to. That it was done stays, by whom, when and on what ground.
import type { DemandKindUnlisted } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  joinTransaction,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { TextMalformed, WrittenOnEdition } from "@civicsmith/slice-import";
import type * as C from "../contract.ts";
import { type Answer, accept, type Judged, refuse, refuseTelling } from "./outcome.ts";
import { actRefused, type LensState, runIn } from "./state.ts";
import { APPLIED, APPLIED_UNDER_HOLD, APPLIED_WORDS, OF_ONE, REACHED } from "./tables.ts";
import { textOrNull, wordsOf, written } from "./values.ts";
import { applicationSeen } from "./weighing.ts";

type Held = HoldInPlace | HoldUnknown | GroundIncomplete;
/** Removes the rows of a key, leaving a tombstone; or answers why that is refused. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function removed(
  tx: Transaction,
  table: TableDeclaration,
  key: Row,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Held | null {
  const left = expunge(tx, table, key, ground, by, hold);
  if (left.ok || left.code === "nothing_to_expunge") return null;
  const { code } = left;
  if (code !== "hold_in_place" && code !== "hold_unknown" && code !== "ground_incomplete")
    throw new TypeError(`import-lens: an expunging was refused (${code})`);
  return code;
}

/** What goes from here with an edition: every statement applied to it, a project's too, with its words. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const writtenOn =
  (state: LensState): WrittenOnEdition =>
  (its, edition, ground, by, hold) => {
    const tx = joinTransaction(its, state.given.store);
    for (const table of OF_ONE) {
      const refused = removed(tx, table, { edition }, ground, by, hold);
      if (refused !== null) return refused;
    }
    return null;
  };

/** Why a ground is none the record knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: LensState, ground: ExpungeGround): GroundIncomplete | DemandKindUnlisted | null {
  if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKnown(ground.demandKind) ? null : "demand_kind_unlisted";
}
/** The reason of an expunging, which nothing here can cut later. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
const reasonOf = (reason: string): Judged<string, TextMalformed> =>
  beginsWithAddress(reason) ? refuseTelling("text_malformed", {}, { field: "reason" }) : wordsOf("reason", reason);

/** Keeps, for the package that keeps the holds, that words went while one stood or could not be asked. Its position
 *  follows the clock and passes the last given, so that no two positions tell how much lies between them, and none is
 *  given again after a purge or in a copy put back. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:m3nb22 — A count is a disclosure
function keepUnderHold(
  state: LensState,
  tx: Transaction,
  { stands }: HoldAnswer,
  of: { readonly application: string; readonly project: string | null },
  { ground, by }: { readonly ground: ExpungeGround["ground"]; readonly by: Actor },
): void {
  if (stands === false) return;
  const [last] = runIn(tx, sql`SELECT max(position) AS last FROM ${APPLIED_UNDER_HOLD}`);
  const [reached] = runIn(tx, sql`SELECT value FROM ${REACHED} WHERE name = 'under_hold'`);
  const position = Math.max(Number(last?.last ?? 0) + 1, Number(reached?.value ?? 0) + 1, state.now());
  runIn(
    tx,
    sql`INSERT INTO ${REACHED} (name, value) VALUES ('under_hold', ${position}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${APPLIED_UNDER_HOLD} (position, application, project, ground, by_actor, at, hold) VALUES (${position}, ${of.application}, ${of.project}, ${ground}, ${by}, ${state.instant()}, ${stands === null ? "unknown" : "in_place"})`,
  );
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function expungeRun(
  state: LensState,
  ctx: CallContext,
  args: { readonly application: string; readonly ground: ExpungeGround; readonly reason: string },
): Answer<
  { readonly application: C.ApplicationId },
  "not_a_session" | "capability_missing" | C.ApplicationUnknown | DemandKindUnlisted | Held | TextMalformed
> {
  type Done = Awaited<ReturnType<typeof expungeRun>>;
  const application = args.application as C.ApplicationId;
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const row = applicationSeen(state, ctx, application);
    if (row === null) return refuse("application_unknown");
    const incomplete = groundRefused(state, args.ground);
    if (incomplete !== null) return refuse(incomplete);
    const reason = reasonOf(args.reason);
    return reason.ok ? accept({ row, reason: reason.value }) : reason;
  };
  const first = judge();
  if (!first.ok) return first;
  const project = textOrNull<Id<string>>(first.value.row.project);
  // A project's own words are covered by a hold on that project, or on the whole team.
  const over = project === null ? ({ form: "whole" } as const) : ({ form: "bundle", bundle: project } as const);
  const done = await askHoldOf(state.given.store, { over, ground: args.ground.ground }, (hold) =>
    state.transact(ctx, (tx): Done => {
      const again = judge();
      if (!again.ok) return again;
      const edition = String(again.value.row.edition);
      const isSaid = state.has(
        sql`SELECT 1 AS held FROM ${APPLIED_WORDS} WHERE application = ${application} AND kind <> 'expunged' LIMIT 1`,
      );
      // Nothing is left to remove of one whose words were expunged already.
      if (!isSaid) return accept({ application });
      const { caller: by } = ctx;
      const { ground } = args.ground;
      for (const kind of ["on", "off"]) {
        const refused = removed(tx, APPLIED_WORDS, { application, edition, kind }, args.ground, by, hold);
        if (refused !== null) return refuse(refused);
      }
      const gone = written({ by_actor: by, at: state.instant(), ground });
      runIn(tx, sql`UPDATE ${APPLIED} SET gone = ${gone} WHERE application = ${application}`);
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${APPLIED_WORDS} (application, kind, edition, project, words) VALUES (${application}, 'expunged', ${edition}, ${project}, ${again.value.reason})`,
      );
      keepUnderHold(state, tx, hold, { application, project }, { ground, by });
      return accept({ application });
    }),
  );
  return done.ok || done.code !== "hold_unknown" ? done : unknown(ctx, project);
}
/** That no hold could be told, with the project that it was asked over, where the call may name that: a member's answer
 *  whether it bears on a dispute goes by it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const unknown = ({ sight: { projects } }: CallContext, project: string | null) =>
  refuse(
    "hold_unknown",
    project !== null && (projects === "all" || (projects as readonly string[]).includes(project))
      ? { items: [project as Id<string>] }
      : {},
  );
