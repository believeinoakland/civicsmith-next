// What a member says of a reply: how each claim fares in it, whether it may be quoted, and that it is pressure; and the
// question that is opened from an action or an entry of it.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { type ActionSeen, type ActionWrite, entryOf, kindNow } from "@civicsmith/slice-action-keeping";
import { openFor } from "@civicsmith/slice-citing";
import type { PersonUnacknowledged, QuestionId } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { entryNow, pressureOf } from "./letters.ts";
import { actingOnEntry } from "./linking.ts";
import { acting, type State, writes } from "./state.ts";
import { accept, atField, listRefused, MAX, must, quotedOrNull, refuse, TEXT_MAX, wordingOrNull } from "./values.ts";

type ActRefused = NotASession | CapabilityMissing | C.ActionUnknown | PositionCode;
type On = { readonly held: C.ActionHeld; readonly entry: C.EntryShown };

/** Whether an entry is a reply to a request for comment. */
const isToComment = (state: State, { held, entry }: On): boolean =>
  entry.is === "received" && kindNow(state.handle, held.kind)?.own === "request_for_comment";

type Laid = Extract<ActionWrite, { readonly write: "layout" }>["claims"];
/** A reply as a member lays it out, with what is laid out of a claim that they may not see, which stays. */
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
// canon:gvzb94 — An action uses five kinds of link, from a closed list
function laidOut(
  state: State,
  { held, entry }: On,
  asked: readonly C.ClaimAsked[],
): Outcome<Laid, C.TextMalformed | C.ClaimUnknown | C.TooMany, OffendingItems> {
  const twice = listRefused(
    "claims",
    asked.map(({ claim }) => claim),
    MAX.claims,
  );
  if (twice !== null) return twice;
  const claimed = held.rests.flatMap(({ on }) => ("question" in on ? [on.question] : []));
  const laid: Laid[number][] = [];
  for (const { claim, bearing, note: given } of asked) {
    const question = claimed.find((one) => one === claim);
    if (question === undefined) return refuse("claim_unknown", atField("claims", claim));
    const note = wordingOrNull(given, "note", TEXT_MAX.note);
    if (!note.ok) return note;
    laid.push({ claim: question, bearing, note: note.value });
  }
  const shown = new Set((entry.claims ?? []).map(({ claim }) => claim));
  const whole = must(entryOf(state.handle, state.given.whole(), entry.entry), "an entry that a member sees");
  const kept = (whole.claims ?? []).filter(({ claim }) => !shown.has(claim) && !claimed.includes(claim));
  return accept([
    ...laid,
    ...kept.map(({ claim, bearing, note }) => ({
      ...{ claim, bearing },
      note: note === null || note.words === null ? null : { words: note.words, drafted: note.drafted },
    })),
  ]);
}
/** Lays a reply out in the transaction given, in place of any layout before. */
export function writeLayout(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  given: { readonly entry: string; readonly seen: string; readonly claims: readonly C.ClaimAsked[] },
  action: string | null = null,
): Outcome<
  On,
  ActRefused | C.TextMalformed | C.ActionMoved | C.EntryUnknown | C.NotAReplyToComment | C.ClaimUnknown | C.TooMany,
  OffendingItems
> {
  const at = actingOnEntry(state, ctx, given.entry);
  if (!at.ok) return at;
  const { held, entry } = at.value;
  if (action !== null && held.action !== action) return refuse("entry_unknown", { items: [entry.entry] });
  if (!isToComment(state, at.value)) return refuse("not_a_reply_to_comment", { items: [entry.entry] });
  const claims = laidOut(state, at.value, given.claims);
  if (!claims.ok) return claims;
  const write = { write: "layout", entry: entry.entry, claims: claims.value, seen: given.seen as ActionSeen } as const;
  const done = writes(state, tx, ctx, held.action, write, ["action_moved", "entry_unknown"]);
  return done.ok ? accept({ held: done.value.action, entry: entryNow(state, ctx, entry.entry) }) : done;
}
export async function layOutReplyRun(state: State, ctx: CallContext, given: Parameters<typeof writeLayout>[3]) {
  return state.transact(ctx, (tx) => {
    const done = writeLayout(state, tx, ctx, given);
    return done.ok ? accept({ entry: done.value.entry }) : done;
  });
}

// canon:1qqb0q — A request for comment states that the reply may be quoted unless it says otherwise
export async function sayNotQuotableRun(
  state: State,
  ctx: CallContext,
  { entry: named, says: given }: { readonly entry: string; readonly says: string | null },
): Promise<
  Outcome<
    { readonly entry: C.EntryShown },
    ActRefused | C.TextMalformed | C.EntryUnknown | C.NotAReplyToComment,
    OffendingItems
  >
> {
  return state.transact(ctx, (tx) => {
    const at = actingOnEntry(state, ctx, named);
    if (!at.ok) return at;
    const { held, entry } = at.value;
    if (!isToComment(state, at.value)) return refuse("not_a_reply_to_comment", { items: [entry.entry] });
    const says = quotedOrNull(given, "says", TEXT_MAX.note);
    if (!says.ok) return says;
    const write = { write: "not_quotable", entry: entry.entry, says: says.value } as const;
    const done = writes(state, tx, ctx, held.action, write, ["entry_unknown"]);
    return done.ok ? accept({ entry: entryNow(state, ctx, entry.entry) }) : done;
  });
}

// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export async function markReplyPressureRun(
  state: State,
  ctx: CallContext,
  { entry: named, pressure: given }: { readonly entry: string; readonly pressure: C.PressureAsked | null },
): Promise<
  Outcome<{ readonly marked: C.PressureShown | null }, ActRefused | C.TextMalformed | C.EntryUnknown, OffendingItems>
> {
  return state.transact(ctx, (tx) => {
    const at = actingOnEntry(state, ctx, named);
    if (!at.ok) return at;
    const { held, entry } = at.value;
    const pressure = pressureOf(given);
    if (!pressure.ok) return pressure;
    const write = { write: "pressure", entry: entry.entry, pressure: pressure.value } as const;
    const done = writes(state, tx, ctx, held.action, write, ["entry_unknown"]);
    return done.ok ? accept({ marked: entryNow(state, ctx, entry.entry).pressure }) : done;
  });
}

type AskRefused = ActRefused | C.TextMalformed | C.EntryUnknown | PersonUnacknowledged;
/** What a question with no subject, no instance and no leg may be refused for. */
const ASK_REFUSED = Object.freeze({
  ...{ not_a_session: true, capability_missing: true, text_malformed: true, person_unacknowledged: true },
  ...{ project_absent: true, not_a_participant: true, not_joined: true, not_an_owner: true },
} as const satisfies Record<Exclude<AskRefused, C.ActionUnknown | C.EntryUnknown>, true>);
const isAskRefused = (code: string): code is keyof typeof ASK_REFUSED => Object.hasOwn(ASK_REFUSED, code);
/** Opens a question in the action's project and links it to the entry it is asked of, in one commit. Each asking is a
 *  question of its own, however like another its words are, so it is opened under a name drawn for it. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
// canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export async function askFromActionRun(
  state: State,
  ctx: CallContext,
  given: {
    readonly from: { readonly action: string; readonly entry: string | null };
    readonly asks: C.Wording;
    readonly acknowledged: readonly string[];
  },
): Promise<Outcome<{ readonly question: QuestionId }, AskRefused, OffendingItems>> {
  return state.transact(ctx, (tx): Outcome<{ readonly question: QuestionId }, AskRefused, OffendingItems> => {
    const { action, entry } = given.from;
    const acted = acting(state, ctx, action);
    if (!acted.ok) return acted;
    const held = acted.value;
    const from = entry === null ? null : entryOf(state.handle, ctx, entry);
    if (from !== null && !(from.ok && from.value.action === held.action && from.value.stands))
      return refuse("entry_unknown", { items: [entry as never] });
    const opened = openFor(state.given.opener, tx, ctx, {
      ...{ words: given.asks.words, drafted: given.asks.drafted, project: held.project, about: [] },
      ...{ acknowledged: given.acknowledged, of: state.drawn(), surfaced: null, legs: null, concludesItself: false },
    });
    if (!opened.ok) {
      const { code } = opened;
      if (!isAskRefused(code)) throw new TypeError(`action: a question was refused (${code})`);
      return { ...opened, code };
    }
    const { question } = opened.value;
    if (from === null) return accept({ question });
    const write = { write: "arisen", entry: from.value.entry, arisen: { question } } as const;
    const done = writes(state, tx, ctx, held.action, write, ["entry_unknown"]);
    return done.ok ? accept({ question }) : done;
  });
}
