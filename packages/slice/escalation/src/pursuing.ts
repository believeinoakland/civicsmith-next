// Waiting, stopping, ending, and taking an escalation up.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { actOn, keepAct, nothing } from "./acts.ts";
import { toldOf } from "./breach.ts";
import { moveBundle } from "./bundles.ts";
import { type ArgsOf, act, DETERMINATIONS_NAME, RULE_QUESTIONS_NAME, type RunOf } from "./declare.ts";
import { type Moving, mayMove } from "./effects.ts";
import { type ExitNow, exitNow } from "./exit.ts";
import type { Seen } from "./eyes.ts";
import { lastOf } from "./line.ts";
import { inTheWay } from "./opening.ts";
import type { NormEnded } from "./standing.ts";
import { runIn } from "./state.ts";
import { ENDED } from "./tables.ts";
import { accept, naming, oneOf, parser, reason, refuse, text, written } from "./values.ts";
import { whoseIs } from "./whole.ts";

const CHANGES = ["suspend", "resume", "stop", "reopen"] as const satisfies readonly C.PursuitChange[];
export const PARSE = {
  change: parser<ArgsOf<typeof C.changePursuit>>({
    escalation: text,
    seen: text,
    change: oneOf(CHANGES),
    reason,
  }),
  end: parser<ArgsOf<typeof C.endEscalation>>({
    escalation: text,
    seen: text,
    ending: oneOf(["restored", "no_breach"] satisfies C.EscalationEnding[]),
    reason,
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
    ): Outcome<
      true,
      C.EscalationOver | C.PursuitNotSo | C.BreachWithheld | C.AlreadyEscalated | C.BreachEnded,
      OffendingItems
    > => {
      const from = barred(one, change, change === "stop" ? OVER : "pursuit_not_so");
      if (!from.ok) return from;
      if (change === "reopen" && !toldOf(state, one).isWhole) return withheld(one);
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

type NotEnding = C.BreachWithheld | C.ComplianceNotRestored | C.ConsequencesNotAddressed | C.BreachNotCleared;
/** Whoever isn't told how every norm of the line reads is refused the same, whatever it reads and whatever they ask. */
// canon:m3nb22 — A count is a disclosure
const withheld = ({ escalation }: Seen) =>
  refuse<C.BreachWithheld, OffendingItems>("breach_withheld", naming([escalation]));
const named = (norms: C.ExitShown["norms"], facts: readonly RefusalFact[] = []): OffendingItems =>
  naming([...new Set(norms.map(({ norm }) => norm))], facts);
/** Why an escalation can't end as the member means: each norm that isn't settled so, or how the harm reads. The one ending
 *  that it may have, if any, is said by `mayEnd` alone. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
export function notEnding(
  one: Seen,
  ending: C.EscalationEnding,
  { exit: { norms, consequences, mayEnd }, isWhole }: ExitNow,
): Outcome<true, NotEnding, OffendingItems> {
  if (!isWhole) return withheld(one);
  if (mayEnd === ending) return accept(true);
  if (ending === "no_breach") {
    const open = norms.filter(({ settled }) => settled === null || !("noBreach" in settled));
    const reads = new Set(open.flatMap(({ now }) => now ?? []));
    return refuse(
      "breach_not_cleared",
      named(
        open,
        [...reads].map((code): RefusalFact => ({ name: "reads", code, owner: RULE_QUESTIONS_NAME })),
      ),
    );
  }
  const open = norms.filter(({ settled }) => settled === null);
  if (open.length > 0) return refuse("compliance_not_restored", named(open));
  if (mayEnd !== null) return refuse("compliance_not_restored", naming([], [{ name: "ending", code: mayEnd }]));
  const fact: RefusalFact = { name: "consequences", code: consequences ?? "undetermined", owner: DETERMINATIONS_NAME };
  return refuse("consequences_not_addressed", naming([], [fact]));
}

export const endEscalation: typeof C.endEscalation = act("end_escalation", PARSE.end, "terminal", {
  asksPassword: false,
});
export const runEnd: RunOf<typeof C.endEscalation> = (state, ctx, { ending, ...asked }) => {
  type Refused = C.EscalationOver | C.EscalationMoved | NotEnding;
  const ends = (one: Seen) => notEnding(one, ending, exitNow(state, one));
  return actOn(state, ctx, asked, {
    read: async (one): Promise<Outcome<true, Refused, OffendingItems>> => {
      const from = barred(one, "ended", OVER);
      return from.ok ? ends(one) : from;
    },
    write: (tx, one): Outcome<true, Refused, OffendingItems> => {
      const from = barred(one, "ended", OVER);
      if (!from.ok) return from;
      // The member read that it may end: whatever says otherwise in the commit moved since.
      if (!ends(one).ok) return refuse("escalation_moved");
      const { norms: settled } = exitNow(state, one).exit;
      moveBundle(state, tx, ctx, one.escalation, "ended");
      const by = keepAct(state, tx, ctx, {
        did: "ended",
        over: one.escalation,
        project: one.project,
        why: one.reason,
      });
      const norms = settled.map(
        ({ norm, portion, now, settled: by }): NormEnded => ({
          ...{ norm, portion, now },
          cured:
            by !== null && "cured" in by
              ? { cure: by.cured.cure, by: "undone" in by.cured.by ? "undone" : "followed" }
              : null,
          noBreach: by !== null && "noBreach" in by ? by.noBreach : null,
        }),
      );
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
