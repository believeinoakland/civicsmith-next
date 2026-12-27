// Attaching an action, and what a member is shown before.

import { parsePortionPath } from "@civicsmith/found-passages";
import type { PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type OffendingItems, type RefusalFact, shapes } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type ActionHeld, actionOf, kindNow } from "@civicsmith/slice-action";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { actOn, keepAct, nothing, placeRefused } from "./acts.ts";
import { pursuedTold, toldOf } from "./breach.ts";
import { type ArgsOf, act, look, type RunOf } from "./declare.ts";
import { actionSeen, escalationSeen, readerOf, type Seen } from "./eyes.ts";
import { keyOf, lastOf, type Named, wholeLine } from "./line.ts";
import { type OfficesRead, officesFor, PURPOSES } from "./offices.ts";
import { runIn, type State } from "./state.ts";
import { ATTACHED } from "./tables.ts";
import { accept, holding, listOf, naming, oneOf, orNull, parser, reason, refuse, text, written } from "./values.ts";

const purposes = Object.keys(PURPOSES) as readonly C.AccountabilityPurpose[];
const FIELDS = {
  escalation: text,
  action: text,
  purpose: orNull(oneOf(purposes)),
  norms: listOf(holding({ norm: text, portion: orNull(text) })),
};
export const PARSE = {
  before: parser<ArgsOf<typeof C.beforeAttaching>>(FIELDS),
  attach: parser<ArgsOf<typeof C.attachAction>>({ ...FIELDS, reason }),
};

/** The stages at which an action is attached; at the last each states its purpose and the norms it seeks enforced. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
const TAKES: readonly C.Stage[] = ["notification", "legal_tools", "political_accountability"];
const LAST: C.Stage = "political_accountability";

type Refusal = { readonly code: C.AttachRefused | PositionCode } & OffendingItems;
type Judged = {
  readonly refusals: readonly Refusal[];
  readonly action: ActionHeld;
  readonly norms: readonly Named[];
  readonly offices: OfficesRead & { readonly kept: C.OfficeStanding | null };
};

/** Whether an action rests on a determination of this escalation's line, whether or not it carries Civicsmith's statement.
 *  One of a kind that seeks evidence, or that thanks, is never attached. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
function ofThisBreach(state: State, one: Seen, { kind, rests }: ActionHeld): boolean {
  const line = new Set(wholeLine(state, one).map(({ determination }) => String(determination)));
  const its = kindNow(state.given.actions, kind);
  return (
    its?.evidenceSeeking !== true &&
    its?.recognition !== true &&
    rests.some(({ on, as }) => as === "rests_on" && "determination" in on && line.has(on.determination))
  );
}
/** Each escalation an action is attached to already that the call may see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const attachedAt = (state: State, { reader }: Seen, action: string): readonly string[] =>
  state
    .rows(sql`SELECT over_bundle FROM ${ATTACHED} WHERE action = ${action}`)
    .map((row) => String(row.over_bundle))
    .filter((escalation) => escalationSeen(state, reader.ctx, escalation) !== null);

/** The norms named, each once, and those of them that the escalation doesn't pursue as far as the call is told: one of
 *  which it isn't told how it reads is refused as one not pursued. */
function normsNamed(state: State, one: Seen, asked: C.AttachAsked["norms"]) {
  const pursued = pursuedTold(state, one, toldOf(state, one));
  const named = new Map<string, Named>();
  const other: string[] = [];
  for (const { norm, portion } of asked) {
    const path = portion === null ? null : parsePortionPath(portion);
    const key = path === null || path.ok ? keyOf({ norm, portion: path?.path ?? null } as Named) : null;
    const found = key === null ? undefined : pursued.get(key);
    if (key === null || found === undefined) other.push(norm);
    else named.set(key, found);
  }
  return { norms: [...named.values()], other };
}

/** Judges an attachment, every reason against it in the order an act would meet them; `null` for an action that the
 *  call may not see. */
function judged(state: State, one: Seen, asked: Omit<C.AttachAsked, "reason">): Judged | null {
  const { reader, stands, escalation } = one;
  const found = actionSeen(state, reader, asked.action)
    ? actionOf(state.given.actions, reader.ctx, asked.action)
    : null;
  if (!found?.ok) return null;
  const action = found.value;
  const refusals: Refusal[] = [];
  const not = (code: Refusal["code"], items: readonly string[], facts: readonly RefusalFact[] = []) =>
    refusals.push({ code, ...naming(items, facts) });
  const stage: RefusalFact = { name: "stage", code: stands.stage };
  if (stands.state === "ended" || stands.state === "stopped")
    not("escalation_over", [escalation], [{ name: "state", code: stands.state }]);
  if (!TAKES.includes(stands.stage)) not("stage_takes_none", [escalation], [stage]);
  // Whoever a published case alone let read an action does nothing with it.
  const at = action.project === null ? null : readerOf(state, reader.ctx, action.project);
  const outside = at?.opened ? placeRefused(at) : null;
  if (outside !== null && outside !== "not_a_session") not(outside, [action.action]);
  if (!ofThisBreach(state, one, action)) not("not_of_this_breach", [action.action]);
  const already = attachedAt(state, one, action.action);
  if (already.length > 0) not("already_attached", already);
  const { organisations } = state.given;
  const actor = officeReadAs(organisations, lastOf(one.line).act.office);
  const { to } = action;
  // canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
  if (stands.stage === "notification" && !(to.is === "office" && officeReadAs(organisations, to.office) === actor))
    not("not_the_office", [action.action]);
  // canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
  const last = stands.stage === LAST;
  if ((asked.purpose !== null) !== last) not("purpose_refused", [], [{ name: "field", value: "purpose" }, stage]);
  const { norms, other } = normsNamed(state, one, asked.norms);
  if (last ? other.length > 0 || norms.length === 0 : asked.norms.length > 0)
    not("norm_not_pursued", last ? other : asked.norms.map(({ norm }) => norm), [stage]);
  const offices = officesFor(state, reader, { actor, to, purpose: asked.purpose });
  if (last && asked.purpose !== null && offices.kept?.is === false)
    not(PURPOSES[asked.purpose] === "elected" ? "office_not_elected" : "office_not_oversight", [
      to.is === "office" ? to.office : action.action,
    ]);
  return { refusals, action, norms, offices };
}

export const beforeAttaching: typeof C.beforeAttaching = look("before_attaching", PARSE.before, {
  purpose:
    "Says why attaching an action to an escalation would be refused, whether the office it speaks to can be asked for that purpose, and which offices oversee the one that acted. `removed` names a document from which something was removed that said who oversees that office, or whom it oversees, and the day: say so, and that the answer is what is left.",
  args: shapes.record("Which attachment.", {
    escalation: shapes.text("The escalation's id."),
    action: shapes.text("The action's id."),
    purpose: shapes.orNull(
      shapes.word("What the action is for, at the stage of political accountability alone; else null.", purposes),
    ),
    norms: shapes.list(
      "The rules the action seeks enforced, at that stage alone; else none.",
      shapes.record("A rule the escalation pursues.", {
        norm: shapes.text("The norm's id."),
        portion: shapes.orNull(shapes.text("The portion of it, or null for the whole norm.")),
      }),
    ),
  }),
});
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export const runBefore: RunOf<typeof C.beforeAttaching> = async (state, ctx, asked) => {
  const one = escalationSeen(state, ctx, asked.escalation);
  if (one === null) return refuse("escalation_unknown");
  const found = judged(state, one, asked);
  if (found === null) return refuse("action_unknown");
  const place = placeRefused(one.reader);
  const { standing, overseers, withheld, removed } = found.offices;
  const refusedFor = new Set<Refusal["code"]>([
    ...(place === null || place === "not_a_session" ? [] : [place]),
    ...found.refusals.map(({ code }) => code),
  ]);
  return accept({ refusedFor: [...refusedFor], office: standing, overseers, withheld, removed });
};

export const attachAction: typeof C.attachAction = act("attach_action", PARSE.attach, "reasoned");
/** An action is attached at the stage that stands as it is written, by that stage's rules. */
export const runAttach: RunOf<typeof C.attachAction> = (state, ctx, asked) =>
  actOn(
    state,
    ctx,
    { escalation: asked.escalation, seen: null, reason: asked.reason },
    {
      read: nothing,
      write: (tx, one): Outcome<true, Refusal["code"], OffendingItems> => {
        const found = judged(state, one, asked);
        if (found === null) return refuse("action_unknown");
        const [first] = found.refusals;
        if (first !== undefined) {
          const { code, ...detail } = first;
          return refuse(code, detail);
        }
        const { escalation: over, project, stands, reason: why } = one;
        const by = keepAct(state, tx, ctx, { did: "attached", over, project, why });
        const { action, norms, offices } = found;
        const office = offices.kept === null ? null : written(offices.kept);
        runIn(
          tx,
          sql`INSERT INTO ${ATTACHED} (act, over_bundle, action, stage, purpose, norms, office) VALUES (${by}, ${over}, ${action.action}, ${stands.stage}, ${asked.purpose}, ${written(norms)}, ${office})`,
        );
        return accept(true);
      },
    },
  );
