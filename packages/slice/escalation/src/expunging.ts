// Removing for good what may not be held: the words of a reason, wherever they show, and nothing else.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, askHoldOf, type ExpungeGround, expunge, type HoldAnswer, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { actorRefused, keepAct, placeRefused } from "./acts.ts";
import { type ArgsOf, act, type RunOf } from "./declare.ts";
import { type Did, EFFECTS } from "./effects.ts";
import { readerOf } from "./eyes.ts";
import { idOf, runIn, State } from "./state.ts";
import { ACT, EXPUNGED, WORDS } from "./tables.ts";
import { accept, ground, listOf, naming, parser, reasonOf, refuse, text } from "./values.ts";

const parse = parser<ArgsOf<typeof C.expungeFromEscalation>>({ acts: listOf(text), ground, reason: text });
export const PARSE_EXPUNGING = (input: unknown) => {
  const args = parse(input);
  return args.ok && args.value.acts.length === 0 ? refuse("arguments_malformed") : args;
};
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromEscalation: typeof C.expungeFromEscalation = act(
  "expunge_from_escalation",
  PARSE_EXPUNGING,
  "terminal",
  { asksPassword: true },
);

type Args = ArgsOf<typeof C.expungeFromEscalation>;
type Refused = Extract<Awaited<ReturnType<RunOf<typeof C.expungeFromEscalation>>>, { readonly ok: false }>["code"];
/** What is removed together: the acts named that are of one escalation, or the one decline of a determination. */
type Group = { readonly over: string; readonly project: string; readonly acts: readonly string[] };

/** Judges the whole act, and answers what it removes, by what each litigation hold is asked of. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function judged(
  state: State,
  ctx: CallContext,
  { acts, ground: on, reason }: Args,
): Outcome<{ readonly groups: readonly Group[]; readonly reason: string }, Refused, OffendingItems> {
  const barred = actorRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const groups = new Map<string, Group>();
  const nothing: string[] = [];
  for (const asked of new Set(acts)) {
    const row = state.row(sql`SELECT did, over_bundle, project FROM ${ACT} WHERE act = ${asked}`);
    const reader = row === null ? null : readerOf(state, ctx, String(row.project));
    if (row === null || reader === null || EFFECTS[String(row.did) as Did].why !== "removable") {
      nothing.push(asked);
      continue;
    }
    const outside = placeRefused(reader);
    if (outside !== null) return refuse(outside);
    const over = String(row.over_bundle);
    groups.set(over, { over, project: reader.project, acts: [...(groups.get(over)?.acts ?? []), asked] });
  }
  if (nothing.length > 0) return refuse("nothing_there", naming(nothing));
  const why = reasonOf(reason, true);
  if (!why.ok) return why;
  const blank =
    (on.ground === "court_order" && on.order.trim() === "") ||
    (on.ground === "lawful_demand" && (on.demandKind.trim() === "" || on.demand.trim() === ""));
  if (blank) return refuse("ground_incomplete");
  if (on.ground === "lawful_demand" && !state.given.demandKinds().includes(on.demandKind))
    return refuse("demand_kind_unlisted");
  return accept({ groups: [...groups.values()], reason: why.value });
}
/** Whether a hold keeps what goes on this ground, or can't be told not to. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const keptBy = (hold: HoldAnswer, on: ExpungeGround["ground"], over: string) =>
  on !== "confidential" || hold.stands === false
    ? null
    : refuse(hold.stands === null ? "hold_unknown" : "hold_in_place", naming([over]));

/** The acts of a group whose words are not gone yet. */
const leftOf = (state: State, { acts }: Group): readonly string[] =>
  acts.filter((one) => state.row(sql`SELECT act FROM ${WORDS} WHERE act = ${one}`) !== null);

/** What is gone already is passed over, whatever hold came since. Every hold is asked before anything goes; then the words of each group go in one commit, under the hold asked anew. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const runExpunge: RunOf<typeof C.expungeFromEscalation> = async (state, ctx, args) => {
  const first = judged(state, ctx, args);
  if (!first.ok) return first;
  const { store } = state.given;
  const on = args.ground as ExpungeGround;
  const asked = (over: string) => ({ over: { form: "bundle", bundle: idOf(over) }, ground: on.ground }) as const;
  const left = first.value.groups.filter((group) => leftOf(state, group).length > 0);
  for (const { over } of left) {
    const kept = await askHoldOf(store, asked(over), (hold) => keptBy(hold, on.ground, over));
    if (kept !== null) return kept;
  }
  for (const { over } of left) {
    const gone = await askHoldOf(store, asked(over), (hold) =>
      state.transact(ctx, (tx): Outcome<true, Refused, OffendingItems> => {
        const now = judged(state, ctx, args);
        if (!now.ok) return now;
        const group = now.value.groups.find((one) => one.over === over);
        const held = group === undefined ? [] : leftOf(state, group);
        if (group === undefined || held.length === 0) return accept(true);
        const kept = keptBy(hold, on.ground, over);
        if (kept !== null) return kept;
        for (const one of held) {
          const cut = expunge(tx, WORDS, { act: one, over_bundle: over }, on, ctx.caller, hold);
          if (cut.ok) continue;
          if (cut.code === "hold_in_place" || cut.code === "hold_unknown" || cut.code === "ground_incomplete")
            return refuse(cut.code, naming([over]));
          throw new TypeError(`escalation: an expunging was refused (${cut.code})`);
        }
        const by = keepAct(state, tx, ctx, { did: "expunged", over, project: group.project, why: null });
        const found = hold.stands === null ? "unknown" : hold.stands ? "in_place" : "none";
        runIn(
          tx,
          sql`INSERT INTO ${EXPUNGED} (act, over_bundle, ground, reason, hold) VALUES (${by}, ${over}, ${on.ground}, ${now.value.reason}, ${found})`,
        );
        return accept(true);
      }),
    );
    if (!gone.ok) return gone;
  }
  return accept({ expunged: true });
};

// ---- told to whoever placed the hold ----

/** What went on under a hold, after a place among the acts. An act's place is never given twice, so none is told again or
 *  passed over once a copy is put back. */
export const escalationsExpungedUnderHold: typeof C.escalationsExpungedUnderHold = (handle, after, limit) => {
  const state = State.of(handle);
  const from = after === null ? 0 : Number(after);
  if (!Number.isSafeInteger(from)) throw new TypeError("escalation: not a position of this feed");
  const rows = state.rows(
    sql`SELECT a.n, a.over_bundle, a.project, a.by_actor, a.at, e.ground, e.hold FROM ${EXPUNGED} e JOIN ${ACT} a ON a.act = e.act WHERE e.hold <> 'none' AND a.n > ${from} ORDER BY a.n LIMIT ${Math.max(1, limit)}`,
  );
  const last = rows.at(-1);
  return {
    removed: rows.map((row) => ({
      over: idOf(row.over_bundle),
      project: idOf(row.project),
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    })),
    next: last === undefined ? after : String(last.n),
  };
};
