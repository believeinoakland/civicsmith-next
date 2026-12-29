// Waiting, stopping, ending, and taking an escalation up.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { AllAddressed } from "@civicsmith/slice-breach-effects";
import type * as C from "../contract.ts";
import { actOn, keepAct, nothing } from "./acts.ts";
import { moveBundle } from "./bundles.ts";
import { type ArgsOf, act, DETERMINATIONS_NAME, type RunOf } from "./declare.ts";
import { type Moving, mayMove } from "./effects.ts";
import { type ExitNow, exitNow, harmShown, type NormNow } from "./exit.ts";
import type { Seen } from "./eyes.ts";
import { lastOf } from "./line.ts";
import { inTheWay } from "./opening.ts";
import { runIn } from "./state.ts";
import { ENDED } from "./tables.ts";
import { accept, naming, oneOf, parser, refuse, text, wording, written } from "./values.ts";
import { whoseIs } from "./whole.ts";

const CHANGES = ["suspend", "resume", "stop", "reopen"] as const satisfies readonly C.PursuitChange[];
export const PARSE = {
  change: parser<ArgsOf<typeof C.changePursuit>>({
    escalation: text,
    seen: text,
    change: oneOf(CHANGES),
    reason: wording,
  }),
  end: parser<ArgsOf<typeof C.endEscalation>>({
    escalation: text,
    seen: text,
    ending: oneOf(["restored", "no_breach"] satisfies C.EscalationEnding[]),
    reason: wording,
  }),
  takeUp: parser<ArgsOf<typeof C.takeUpEscalation>>({ escalation: text }),
};

/** Why an escalation can't be moved so from where it stands (rule: how an escalation stands), with where that is. */
const OVER = "escalation_over" as const;
function barred<K extends string>(one: Seen, by: Moving, code: K): Outcome<true, K, OffendingItems> {
  if (mayMove(one.stands.state, by)) return accept(true);
  return refuse(code, naming([one.escalation], [{ name: "state", code: one.stands.state }]));
}

export const changePursuit: typeof C.changePursuit = act("change_pursuit", PARSE.change, "reasoned");
export const runChange: RunOf<typeof C.changePursuit> = (state, ctx, { change, ...asked }) =>
  actOn(state, ctx, asked, {
    read: nothing,
    write: (
      tx,
      one,
    ): Outcome<true, C.EscalationOver | C.PursuitNotSo | C.AlreadyEscalated | C.BreachEnded, OffendingItems> => {
      const from = barred(one, change, change === "stop" ? OVER : "pursuit_not_so");
      if (!from.ok) return from;
      // canon:sp6zyd — A stopped escalation may be reopened by a member, with a reason, at the stage where it stopped
      const [way] = change === "reopen" ? inTheWay(state, one.first, lastOf(one.line).determination) : [];
      if (way !== undefined) {
        const { code, ...detail } = way;
        return refuse(code, detail);
      }
      moveBundle(state, tx, ctx, one.escalation, change);
      keepAct(state, tx, ctx, { did: change, over: one.escalation, project: one.project, why: one.reason });
      return accept(true);
    },
  });

// ---- ending ----

type NotEnding = C.ComplianceNotRestored | C.ConsequencesNotAddressed | C.BreachNotCleared;
const named = (norms: readonly NormNow[]): OffendingItems =>
  naming([...new Set(norms.flatMap(({ seen, norm }) => (seen ? [norm] : [])))]);
/** Why an escalation can't end as the member means, by what shows each norm restored and by how the harm reads. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm is shown complied with again and the consequences read addressed, or there was no breach
// canon:kx7enk — An escalation can end with "no breach", which says who judged anew, when and why
function notEnding(
  ending: C.EscalationEnding,
  { norms, judgedAnew }: ExitNow,
  harm: AllAddressed,
): Outcome<true, NotEnding, OffendingItems> {
  if (ending === "no_breach")
    return judgedAnew === null
      ? refuse("breach_not_cleared", named(norms.filter(({ now }) => now !== "compliant")))
      : accept(true);
  const open = norms.filter(({ restoredBy }) => restoredBy === null);
  if (open.length > 0 || norms.length === 0) return refuse("compliance_not_restored", named(open));
  const fact: RefusalFact = { name: "consequences", code: harm, owner: DETERMINATIONS_NAME };
  return harm === "addressed" ? accept(true) : refuse("consequences_not_addressed", naming([], [fact]));
}

export const endEscalation: typeof C.endEscalation = act("end_escalation", PARSE.end, "terminal", {
  asksPassword: false,
});
export const runEnd: RunOf<typeof C.endEscalation> = (state, ctx, { ending, ...asked }) => {
  type Refused = C.EscalationOver | C.EscalationMoved | NotEnding;
  return actOn(state, ctx, asked, {
    read: async (one): Promise<Outcome<true, Refused, OffendingItems>> => {
      const from = barred(one, "ended", OVER);
      if (!from.ok) return from;
      const harm = ending === "restored" ? await harmShown(state, one.reader, one.line) : "none_recorded";
      return notEnding(ending, exitNow(state, one.reader, one.line), harm);
    },
    write: (tx, one): Outcome<true, Refused, OffendingItems> => {
      const from = barred(one, "ended", OVER);
      if (!from.ok) return from;
      // The member read that it may end: whatever says otherwise in the commit moved since.
      const now = exitNow(state, one.reader, one.line);
      if (!notEnding(ending, now, now.addressed).ok) return refuse("escalation_moved");
      moveBundle(state, tx, ctx, one.escalation, "ended");
      const by = keepAct(state, tx, ctx, {
        did: "ended",
        over: one.escalation,
        project: one.project,
        why: one.reason,
      });
      const norms = now.norms.map(({ norm, portion, now: reads, restoredBy }) => ({
        norm,
        portion,
        now: reads,
        shownBy: restoredBy?.shownBy ?? null,
        determination: restoredBy?.determination ?? null,
      }));
      runIn(
        tx,
        sql`INSERT INTO ${ENDED} (act, over_bundle, determination, ending, norms) VALUES (${by}, ${one.escalation}, ${lastOf(one.line).determination}, ${ending}, ${written(norms)})`,
      );
      return accept(true);
    },
  });
};

// ---- taking it up ----

export const takeUpEscalation: typeof C.takeUpEscalation = act("take_up_escalation", PARSE.takeUp, "reversible");
/** Whoever has it already has nothing to take up, and nothing is written again. */
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
export const runTakeUp: RunOf<typeof C.takeUpEscalation> = (state, ctx, { escalation }) =>
  actOn(
    state,
    ctx,
    { escalation, seen: null, reason: null },
    {
      read: nothing,
      write: (tx, one): Outcome<true, C.EscalationOver, OffendingItems> => {
        const { state: at } = one.stands;
        if (at !== "open" && at !== "suspended")
          return refuse(OVER, naming([one.escalation], [{ name: "state", code: at }]));
        if (whoseIs(state, one)[0] !== ctx.caller)
          keepAct(state, tx, ctx, { did: "taken_up", over: one.escalation, project: one.project, why: null });
        return accept(true);
      },
    },
  );
