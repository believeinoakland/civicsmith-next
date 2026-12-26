// How an action stands: one fold over what was recorded, in the order it was recorded. The table is data and stands
// here once; the bundle's legal moves and what a member may move are read from it, and so is the state.
// Pure.
import type { ActionState, EntryId, EntryIs } from "../contract.ts";

// ---- the table ----

/** What moves an action by itself: something sent, a reply being awaited for the last thing sent, or not; that a reply
 *  is owed, the last thing sent being unanswered, or that none is; the addressee's own reply to the last thing sent; and
 *  that the last of what was sent was taken back. What a row leaves out changes nothing. */
type Happened = "sent_awaited" | "sent" | "owed" | "not_owed" | "answered" | "emptied";
// canon:59z3wa — An action's states
const TABLE: Readonly<Record<Happened, Partial<Readonly<Record<ActionState, ActionState>>>>> = Object.freeze({
  sent_awaited: { planned: "awaiting", active: "awaiting" },
  sent: { planned: "active" },
  owed: { active: "awaiting" },
  not_owed: { awaiting: "active" },
  answered: { awaiting: "active" },
  emptied: { active: "planned", awaiting: "planned" },
});
/** Where a member may move an action from where it stands. */
// canon:59z3wa — An action's states
const MOVES: Readonly<Record<ActionState, readonly Exclude<ActionState, "planned">[]>> = Object.freeze({
  planned: ["active", "awaiting", "resolved", "abandoned"],
  active: ["awaiting", "resolved", "abandoned"],
  awaiting: ["active", "resolved", "abandoned"],
  resolved: ["active"],
  abandoned: ["active"],
});
export const STATES = Object.freeze(Object.keys(MOVES)) as readonly ActionState[];
export const mayMove = (from: ActionState, to: ActionState): boolean =>
  (MOVES[from] as readonly ActionState[]).includes(to);
/** Every move there is, a member's or one that follows, for the bundle's type. */
export const everyMove = (): readonly { readonly from: ActionState; readonly to: ActionState }[] =>
  STATES.flatMap((from) => {
    const by = Object.values(TABLE).flatMap((row) => row[from] ?? []);
    return [...new Set<ActionState>([...MOVES[from], ...by])].map((to) => ({ from, to }));
  });
export const ended = (state: ActionState): boolean => state === "resolved" || state === "abandoned";

// ---- which entries count, and what answers what ----

/** An entry as the rules read it: its place in the order recorded; the first moment it may have happened and the first
 *  one after it, each `null` where that end is open; for a reply, whether it is the addressee's own; and the sending it names. */
export type Letter = {
  readonly entry: EntryId;
  readonly n: number;
  readonly is: EntryIs;
  readonly earliest: number | null;
  readonly latest: number | null;
  readonly own: boolean;
  readonly names: EntryId | null;
};
/** The order things happened: by the first moment each may have, one with none by its last; then as recorded. */
export const asHappened = (a: Letter, b: Letter): number => {
  const from = (one: Letter) => one.earliest ?? one.latest ?? Number.NEGATIVE_INFINITY;
  const [first, second] = [from(a), from(b)];
  return first === second ? a.n - b.n : first < second ? -1 : 1;
};
/** The sending a reply or a silence answers: the one it names, though that was taken back; else the last of those given
 *  that was sent no later than it came, as far as the two dates tell; else `null`. */
export function answeredBy(letter: Letter, standing: readonly Letter[]): EntryId | null {
  if (letter.is === "sent") return null;
  if (letter.names !== null) return letter.names;
  const came = letter.latest ?? Number.POSITIVE_INFINITY;
  const before = standing.filter((one) => one.is === "sent" && (one.earliest ?? Number.NEGATIVE_INFINITY) < came);
  return before.sort(asHappened).at(-1)?.entry ?? null;
}
/** How one sending stands among the entries that do: answered by the addressee's own reply, a later one counting before
 *  a silence; else recorded as unanswered; else it waits. `by` is the entry that says so, the first recorded. */
export function sendingStands(
  sending: EntryId,
  standing: readonly Letter[],
): { readonly is: "waits" | "answered" | "unanswered"; readonly by: EntryId | null } {
  const of = standing.filter((one) => one.is !== "sent" && answeredBy(one, standing) === sending);
  const reply = of.find((one) => one.is === "received" && one.own);
  if (reply !== undefined) return { is: "answered", by: reply.entry };
  const silence = of.find((one) => one.is === "no_response");
  return silence === undefined ? { is: "waits", by: null } : { is: "unanswered", by: silence.entry };
}

// ---- the fold ----

/** One act, as the state reads it. `owed` is what it says of a reply, where it says anything. */
export type Done = {
  readonly act: string;
  readonly did: string;
  readonly owed: "yes" | "no" | "unsaid" | null;
  readonly to: ActionState | null;
  readonly letter: Letter | null;
};
/** The entries that stand after these acts, in the order recorded. */
export function standingAfter(done: readonly Done[]): readonly Letter[] {
  const taken = new Set(done.flatMap((one) => (one.did === "taken_back" ? [one.letter?.entry] : [])));
  return done.flatMap(({ did, letter }) =>
    did === "recorded" && letter !== null && !taken.has(letter.entry) ? [letter] : [],
  );
}
/** The state after each of these acts, by what stands after the last of them. What was taken back counts for nothing from the start; but where that left
 *  nothing sent, the fold begins anew at that act, whatever a member had moved before it. */
function states(done: readonly Done[]): readonly ActionState[] {
  const counts = new Set(standingAfter(done).map((one) => one.entry));
  const recorded: Letter[] = [];
  const taken = new Set<EntryId>();
  let state: ActionState = "planned";
  let owed = false;
  const happens = (what: Happened) => {
    state = TABLE[what][state] ?? state;
  };
  /** The last thing sent of those recorded so far that stand, and whether the addressee answered it. */
  const last = () => {
    const standing = recorded.filter((one) => counts.has(one.entry));
    const sending = standing
      .filter((one) => one.is === "sent")
      .sort(asHappened)
      .at(-1);
    if (sending === undefined) return null;
    return { entry: sending.entry, answered: sendingStands(sending.entry, standing).is === "answered" };
  };
  return done.map(({ did, owed: said, to, letter }) => {
    if (said !== null) owed = said === "yes";
    if (did === "changed" && said !== null) {
      if (said === "no") happens("not_owed");
      else if (owed && last()?.answered === false) happens("owed");
    } else if (did === "moved" && to !== null) {
      state = to;
    } else if (did === "recorded" && letter !== null) {
      recorded.push(letter);
      if (!counts.has(letter.entry)) return state;
      const of = last();
      if (letter.is === "sent") happens(owed && of?.answered === false ? "sent_awaited" : "sent");
      else if (letter.is === "received" && of?.answered === true) {
        const standing = recorded.filter((one) => counts.has(one.entry));
        if (letter.own && answeredBy(letter, standing) === of.entry) happens("answered");
      }
    } else if (did === "taken_back" && letter !== null) {
      taken.add(letter.entry);
      const left = recorded.some((one) => one.is === "sent" && !taken.has(one.entry));
      if (letter.is === "sent" && !left) happens("emptied");
    }
    return state;
  });
}
/** The state these acts leave an action in. */
export const stateAfter = (done: readonly Done[]): ActionState => states(done).at(-1) ?? "planned";

/** The acts that put something in the place of what stood, whatever they do to the state: after one an action reads
 *  otherwise (`ActionSeen`), as after any other act that moved the state or took a layout away. A change of an entry
 *  alone, of what a reply says of quoting, is none. */
const REPLACES: ReadonlySet<string> = new Set(["started", "changed", "moved", "reply_laid_out", "expunged"]);
/** The act by which an action read as it does after the last of these, given how it stood before that one. */
export function stampAfter(
  before: { readonly state: ActionState; readonly stamp: string } | null,
  done: readonly Done[],
  state: ActionState,
): string {
  const last = done.at(-1);
  if (last === undefined) throw new TypeError("action-keeping: an action with no act");
  const unlaid =
    last.did === "taken_back" &&
    done.some((one) => one.did === "reply_laid_out" && one.letter?.entry === last.letter?.entry);
  const replaces = REPLACES.has(last.did) && !(last.did === "changed" && last.letter !== null);
  return before === null || replaces || unlaid || before.state !== state ? last.act : before.stamp;
}
/** How an action stands after these acts, worked out act by act as it was when each was done: by what stood until the
 *  next taking back, since only that changes what counted before it. */
export function standsAfter(done: readonly Done[]): { readonly state: ActionState; readonly stamp: string } {
  let stands: { readonly state: ActionState; readonly stamp: string } | null = null;
  for (let from = 0; from < done.length; ) {
    const next = done.findIndex((one, n) => n > from && one.did === "taken_back");
    const until = next < 0 ? done.length : next;
    const each = states(done.slice(0, until));
    for (let n = from; n < until; n++) {
      const state = each[n] ?? "planned";
      stands = { state, stamp: stampAfter(stands, done.slice(0, n + 1), state) };
    }
    from = until;
  }
  if (stands === null) throw new TypeError("action-keeping: an action with no act");
  return stands;
}
