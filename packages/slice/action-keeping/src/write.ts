// Writing an action: making one, and the one way to change it. Each write joins its caller's transaction, reads the
// action again, judges what `ActionWrite` names, puts the words away, adds its rows, and has all that follows worked out
// once (`derive`) and its bundle follow. It waits for nothing.

import type { When } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { allocateId, append, joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { writeBundle } from "./bundle.ts";
import { ENTRY_ID } from "./declare.ts";
import { derive } from "./derive.ts";
import { Eyes } from "./eyes.ts";
import { answeredBy, type Letter, mayMove, sendingStands } from "./fold.ts";
import { type HeldAction, type HeldEntry, heldAction, lettersOf, type Standing, spanOf, standingOf } from "./held.ts";
import { tellsOfBreach } from "./judged.ts";
import { type ActionParts, type EntryParts, isSlot, Keeping, type Slot, wordsIn } from "./parts.ts";
import { actionShown } from "./shown.ts";
import { runIn, type State } from "./state.ts";
import { ACTION, DEED, ENTRY, SAID, WORDS } from "./tables.ts";
import { accept, isObject, must, refuse } from "./values.ts";

// ---- one act ----

/** An act's id: its package, and what is drawn for it. It tells no count: the order done is told by the history. */
// canon:dcw5xt — An id carries no count and is never issued again
function newAct(state: State): C.ActionActId {
  const bytes = new Uint8Array(16);
  state.given.randomness.fill(bytes);
  const drawn = [...bytes].map((one) => one.toString(16).padStart(2, "0")).join("");
  return `action-keeping.${drawn}` as C.ActionActId;
}
type Did = Partial<Readonly<Record<"what" | "entry" | "pressure" | "owed" | "resolution", string | null>>> & {
  readonly wrote?: Slot | null;
};

/** One act as it is written: its rows are added here, and nowhere else. */
export class Act {
  readonly state: State;
  readonly tx: Transaction;
  readonly ctx: CallContext;
  readonly action: C.ActionId;
  readonly act: C.ActionActId;
  constructor(state: State, tx: Transaction, ctx: CallContext, action: C.ActionId) {
    this.state = state;
    this.tx = tx;
    this.ctx = ctx;
    this.action = action;
    this.act = newAct(state);
  }
  add(table: Parameters<typeof append>[1], row: Row): void {
    must(append(this.tx, table, { ...row, act: this.act, action: this.action }), "a row of an act");
  }
  /** Puts words away in a slot of this act, for an entry where they are of one. */
  put(slot: string, words: string, entry = ""): void {
    runIn(
      this.tx,
      sql`INSERT INTO ${WORDS} (act, slot, action, entry, words) VALUES (${this.act}, ${slot}, ${this.action}, ${entry}, ${words})`,
    );
  }
  keeping(entry = "", standing?: ConstructorParameters<typeof Keeping>[2]): Keeping {
    return new Keeping(this.act, (slot, words) => this.put(slot, words, entry), standing);
  }
  say<P extends keyof ActionParts>(part: P, value: ActionParts[P]): void {
    this.add(SAID, { entry: "", part, value: JSON.stringify(value) });
  }
  sayOf<P extends keyof EntryParts>(entry: C.EntryId, part: P, value: EntryParts[P]): void {
    this.add(SAID, { entry, part, value: JSON.stringify(value) });
  }
  did(did: C.ActionDeed["did"], more: Did = {}): void {
    const { what = null, entry = null, pressure = null, owed = null, resolution = null, wrote = null } = more;
    const [by_actor, at] = [this.ctx.caller, this.state.instant()];
    this.add(DEED, {
      did,
      what,
      by_actor,
      at,
      entry,
      pressure,
      owed,
      resolution,
      wrote: wrote === null ? null : JSON.stringify(wrote),
    });
  }
  /** What follows of the rows, in this commit: how the action stands, its indexes, its feed and its bundle. */
  follows(): HeldAction {
    const { held, now } = derive(this.state, this.tx, this.action);
    // The record's check reads the same of a version, and a change of statements alone may make none.
    if (tellsOfBreach(held) && held.part("to")?.value.is !== "office")
      throw new TypeError("action-keeping: an action that tells of a breach is to an office");
    writeBundle.follow(this.state, this.tx, this.ctx, held, now.state);
    return held;
  }
}
const shownTo = (state: State, ctx: CallContext, held: HeldAction): C.ActionHeld => {
  const eyes = Eyes.on(state, ctx, held);
  if (eyes === null) throw new TypeError("action-keeping: an action written for who may not see it");
  return actionShown(eyes);
};

// ---- what an action says ----

/** The parts that `ActionSays` states under their own names; the claim, and whether a reply is owed, are said below. */
const PLAIN = ["name", "asks", "to", "copied", "partners", "contact", "press", "laws", "rests", "states"].concat(
  ...["tier", "confidential", "seeks", "stake"],
) as readonly (keyof ActionParts & keyof C.ActionSays)[];
const owedAs = (owed: boolean | null): string => (owed === null ? "unsaid" : owed ? "yes" : "no");

/** What is said, with what stands put where a citation or a role is left as it is. */
function standingBeside(says: Partial<C.ActionSays>, held: HeldAction | null) {
  const left = (stands: Slot | undefined): Slot => {
    if (stands === undefined) throw new TypeError("action-keeping: something is left as it is that isn't there");
    return stands;
  };
  const { laws, partners } = says;
  const [lawsNow, partnersNow] = [held?.part("laws")?.value ?? [], held?.part("partners")?.value ?? []];
  return {
    ...says,
    ...(laws === undefined
      ? {}
      : {
          laws: laws.map((one) => ({
            ...one,
            citation: one.citation ?? left(lawsNow.find(({ law }) => law === one.law)?.citation),
          })),
        }),
    ...(partners === undefined
      ? {}
      : {
          partners: partners.map((one) => ({
            ...one,
            role: one.role ?? left(partnersNow.find(({ of }) => of === one.of)?.role),
          })),
        }),
  };
}
type Said = ReturnType<typeof standingBeside>;
/** States the parts given. Words that a part has already stay the act's that wrote them. */
function stateParts(act: Act, says: Said, held: HeldAction | null): void {
  const standing = held === null ? undefined : standingIn(held);
  for (const part of PLAIN) {
    const said = says[part];
    if (said === undefined) continue;
    const kept = act.keeping("", (words, drafted) => standing?.(part, words, drafted) ?? null);
    // A law that is new on the action is given its key: its own act's, and its place in it.
    const keyed =
      part === "laws"
        ? (said as NonNullable<Said["laws"]>).map((one, n) => ({ ...one, law: one.law ?? `${act.act}.${n}` }))
        : said;
    act.say(part, kept.kept(part, keyed as never) as never);
  }
  const { claimsBreach, override, replyOwed } = says;
  if (claimsBreach !== undefined || override !== undefined) {
    const now = held?.part("claims_breach")?.value ?? { claims: false, override: null };
    const claims = claimsBreach ?? now.claims;
    const kept = act.keeping("", (words, drafted) => standing?.("claims_breach", words, drafted) ?? null);
    const stated =
      override === undefined
        ? now.override
        : (kept.kept("claims_breach.override", override as never) as ActionParts["claims_breach"]["override"]);
    act.say("claims_breach", { claims, override: claims ? stated : null });
  }
  if (replyOwed !== undefined) act.say("reply_owed", replyOwed);
}
/** Finds words as they stand already in a part. */
const standingIn =
  (held: HeldAction) =>
  (part: keyof ActionParts, words: string, drafted: unknown): Slot | null =>
    wordsIn(held.part(part)?.value ?? null).find(
      (one): one is Slot =>
        isSlot(one) &&
        held.words(one.act, one.slot) === words &&
        canonicalJson(one.drafted as unknown as JsonValue) === canonicalJson(drafted as JsonValue),
    ) ?? null;

/** Something stated or kept, with its words in place of whose they are and what they began as, to tell whether it says
 *  another thing. */
function saying(value: unknown, held: HeldAction | null): unknown {
  if (isSlot(value)) return { words: held?.words(value.act, value.slot) ?? null };
  if (Array.isArray(value)) return value.map((one) => saying(one, held));
  if (!isObject(value)) return value;
  if (typeof value.words === "string" && "drafted" in value) return { words: value.words };
  return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, saying(one, held)]));
}
const isSame = (held: HeldAction, stands: unknown, said: unknown): boolean =>
  canonicalJson(saying(stands, held) as JsonValue) === canonicalJson(saying(said, held) as JsonValue);
/** Whether what is said stands so already, part by part. */
function saysNothingNew(held: HeldAction, says: Said): boolean {
  const claim = held.part("claims_breach")?.value ?? { claims: false, override: null };
  const { claimsBreach = claim.claims, override = claim.override, replyOwed } = says;
  return (
    PLAIN.every((part) => says[part] === undefined || isSame(held, held.part(part)?.value ?? null, says[part])) &&
    claimsBreach === claim.claims &&
    (!claimsBreach || isSame(held, claim.override, override)) &&
    (replyOwed === undefined || replyOwed === (held.part("reply_owed")?.value ?? null))
  );
}

// ---- making one ----

// canon:59z3wa — An action's states
export function openAction(state: State, open: Transaction, ctx: CallContext, opening: C.ActionOpening): C.ActionHeld {
  const tx = joinTransaction(open, state.given.store);
  const { project, kind, follows, step, from, says } = opening;
  const act = new Act(state, tx, ctx, writeBundle.make(state, tx, ctx, project));
  act.add(ACTION, {
    ...{ project, kind, step },
    ...{ follows_action: follows?.action ?? null, follows_entry: follows?.entry ?? null },
    ...{ plan: from?.plan ?? null, option: from?.option ?? null },
  });
  stateParts(act, standingBeside(says, null), null);
  act.did("started", { owed: owedAs(says.replyOwed) });
  return shownTo(state, ctx, act.follows());
}

// ---- writing one that is held ----

type Refusal = Extract<ReturnType<typeof C.writeAction>, { readonly ok: false }>;
type Written = { readonly act: Act; readonly entry: C.EntryId | null };
type Write<W extends C.ActionWrite["write"]> = Extract<C.ActionWrite, { readonly write: W }>;
/** An action as an act finds it, with the act that is to change it, made once nothing refuses it. */
type Found = {
  readonly state: State;
  readonly held: HeldAction;
  readonly stands: Standing;
  readonly act: () => Act;
};
const ids = (...of: readonly string[]) => of as readonly Id<string>[];
export const stateFact = ({ stands }: { readonly stands: Pick<Standing, "state"> }): RefusalFact => ({
  name: "state",
  code: stands.state,
});
/** Whether the action reads as it did when the member looked. */
// canon:343836 — A write over a stale base is never silently applied
const moved = (found: Found, seen: C.ActionSeen): Refusal | null =>
  found.stands.stamp === seen
    ? null
    : refuse("action_moved", { items: ids(found.held.action), facts: [stateFact(found)] });
/** An entry of the action that stands, of the kinds named. */
function entryIn(
  found: Found,
  entry: string,
  is: readonly C.EntryIs[],
): Outcome<HeldEntry, C.EntryUnknown, OffendingItems> {
  const one = found.held.entries.find((each) => each.entry === entry);
  return one !== undefined && one.takenBack === null && is.includes(one.says.is)
    ? accept(one)
    : refuse("entry_unknown", { items: ids(entry), facts: [stateFact(found)] });
}

function says(found: Found, write: Write<"says">): Outcome<Written, Refusal["code"], OffendingItems> {
  const { held } = found;
  const stale = moved(found, write.seen);
  if (stale !== null) return stale;
  const to = held.part("to")?.value;
  const sent = lettersOf(held).find((one) => one.is === "sent");
  // canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
  if (write.says.to !== undefined && sent !== undefined && to?.is !== "undetermined")
    return refuse("addressee_fixed", { items: ids(held.action, sent.entry), facts: [stateFact(found)] });
  const said = standingBeside(write.says, held);
  if (write.why !== null && saysNothingNew(held, said))
    return refuse("nothing_changed", { items: ids(held.action), facts: [stateFact(found)] });
  const act = found.act();
  stateParts(act, said, held);
  const { replyOwed } = write.says;
  const owed = replyOwed === undefined ? null : owedAs(replyOwed);
  act.did("changed", { what: write.set, owed, wrote: act.keeping().kept<C.Written | null>("why", write.why) });
  return accept({ act, entry: null });
}

// canon:c9dcdt — State and its transitions are legal for the type
function move(found: Found, write: Write<"move">): Outcome<Written, Refusal["code"], OffendingItems> {
  const stale = moved(found, write.seen);
  if (stale !== null) return stale;
  if (!mayMove(found.stands.state, write.to))
    return refuse("move_illegal", { items: ids(found.held.action), facts: [stateFact(found)] });
  const act = found.act();
  const keeping = act.keeping();
  if (write.outcome !== null) act.say("outcome", keeping.kept<C.Written>("outcome", write.outcome));
  const wrote = keeping.kept<C.Written>("why", write.why);
  act.did("moved", { what: write.to, resolution: write.as, wrote });
  return accept({ act, entry: null });
}

const documentOf = (held: C.EntryKept["held"]): string | null =>
  held !== null && "document" in held ? held.document : null;
function entry(found: Found, { entry: given }: Write<"entry">): Outcome<Written, Refusal["code"], OffendingItems> {
  const { held } = found;
  const document = documentOf(given.held);
  const same = held.entries.find(({ says: one, takenBack }) =>
    document !== null && takenBack === null && one.held !== null && "document" in one.held
      ? one.held.document === document
      : false,
  );
  if (same !== undefined && document !== null)
    return refuse("entry_held", { items: ids(same.entry, document), facts: [stateFact(found)] });
  if (given.answers !== null) {
    // What the team sends answers a reply; a reply or a silence answers what the team sent.
    const answered = entryIn(found, given.answers, [given.is === "sent" ? "received" : "sent"]);
    if (!answered.ok) return answered;
  }
  if (given.is === "no_response") {
    const silent = silence(found, given);
    if (silent !== null) return silent;
  }
  const act = found.act();
  const year = new Date(act.state.given.clock.now()).getUTCFullYear();
  const id = must(allocateId(act.tx, ENTRY_ID, year, null), "an entry's id") as C.EntryId;
  const kept = act.keeping(id).entry(given);
  act.add(ENTRY, { entry: id, says: JSON.stringify(kept) });
  act.did("recorded", { entry: id, wrote: kept.note, pressure: given.pressure?.kind ?? null });
  return accept({ act, entry: id });
}
/** Why a silence may not be recorded, by what stands as it is. */
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
function silence(found: Found, given: C.EntryKept): Refusal | null {
  const { held } = found;
  const owed = held.part("reply_owed")?.value ?? null;
  if (owed !== true) {
    const why = { name: "why", code: owed === null ? "nobody_said" : "none_owed" };
    return refuse("no_reply_owed", { items: ids(held.action), facts: [stateFact(found), why] });
  }
  const standing = lettersOf(held);
  const letter: Letter = {
    ...{ entry: "" as C.EntryId, n: Number.MAX_SAFE_INTEGER, is: given.is, own: false, names: given.answers },
    ...spanOf(given.at as When),
  };
  const sending = answeredBy(letter, standing);
  const by = sending === null ? null : sendingStands(sending, standing).by;
  return by === null ? null : refuse("answered_already", { items: ids(by), facts: [stateFact(found)] });
}

/** What is stated of an entry that stands. */
function ofEntry(
  found: Found,
  write: Exclude<C.ActionWrite, { readonly write: "says" | "move" | "entry" | "promise" | "promise_ended" }>,
): Outcome<Written, Refusal["code"], OffendingItems> {
  if (write.write === "layout") {
    const stale = moved(found, write.seen);
    if (stale !== null) return stale;
  }
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
  const ofAny = write.write === "take_back" || write.write === "arisen";
  const kinds: readonly C.EntryIs[] = ofAny
    ? ["sent", "received", "no_response"]
    : [write.write === "receipt" ? "sent" : "received"];
  const one = entryIn(found, write.entry, kinds);
  if (!one.ok) return one;
  const act = found.act();
  const { entry: id } = one.value;
  const keeping = act.keeping(id);
  switch (write.write) {
    case "receipt":
      act.sayOf(id, "receipt", keeping.receipt(write.receipt));
      act.did("receipt_recorded", { entry: id });
      break;
    case "take_back": {
      const why = keeping.kept<C.Written>("why", write.why);
      act.sayOf(id, "taken_back", { why });
      act.did("taken_back", { entry: id, wrote: why });
      break;
    }
    case "layout":
      act.sayOf(id, "layout", keeping.kept<Exclude<C.EntryShown["claims"], null>>("layout", write.claims));
      act.did("reply_laid_out", { entry: id });
      break;
    // The history has no name of its own for this: the reply was changed, and nothing of how the action reads.
    case "not_quotable":
      act.sayOf(id, "not_quotable", keeping.quoted("not_quotable", write.says));
      act.did("changed", { entry: id });
      break;
    case "pressure": {
      const marked = write.pressure;
      const kept = marked === null ? null : keeping.kept<Pick<C.PressureShown, "kind" | "note">>("pressure", marked);
      act.sayOf(id, "pressure", kept);
      act.did("pressure_marked", { entry: id, pressure: marked?.kind ?? null, wrote: kept?.note ?? null });
      break;
    }
    case "arisen":
      act.sayOf(id, "arisen", write.arisen);
      act.did("linked", { entry: id });
  }
  return accept({ act, entry: null });
}

// canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
function promise(
  found: Found,
  write: Write<"promise" | "promise_ended">,
): Outcome<Written, Refusal["code"], OffendingItems> {
  if (write.write === "promise") {
    const act = found.act();
    const said = act.keeping().kept<C.Written>("says", write.says);
    act.say("promise", { kind: write.kind, says: said });
    act.did("promised", { wrote: said });
    return accept({ act, entry: null });
  }
  const made = found.held.promises.find((one) => one.made.act === write.promise && one.ended === null);
  if (made === undefined) return refuse("promise_unknown", { items: ids(write.promise), facts: [stateFact(found)] });
  const act = found.act();
  const why = act.keeping().kept<C.Written>("why", write.why);
  act.say("promise_ended", { promise: write.promise, why });
  act.did("promise_ended", { wrote: why });
  return accept({ act, entry: null });
}

function written(found: Found, write: C.ActionWrite): Outcome<Written, Refusal["code"], OffendingItems> {
  switch (write.write) {
    case "says":
      return says(found, write);
    case "move":
      return move(found, write);
    case "entry":
      return entry(found, write);
    case "promise":
    case "promise_ended":
      return promise(found, write);
    default:
      return ofEntry(found, write);
  }
}

/** Every refusal comes before the first row, so that one leaves nothing written in its caller's transaction. */
export function writeAction(
  state: State,
  open: Transaction,
  ctx: CallContext,
  action: C.ActionId,
  write: C.ActionWrite,
): ReturnType<typeof C.writeAction> {
  const tx = joinTransaction(open, state.given.store);
  const [held, stands] = [heldAction(state, action), standingOf(state, action)];
  if (held === null || stands === null || Eyes.on(state, ctx, held)?.sight !== "sees")
    throw new TypeError("action-keeping: a write on an action that its member doesn't see");
  const act = () => new Act(state, tx, ctx, action);
  const done = written({ state, held, stands, act }, write);
  if (!done.ok) return done as Refusal;
  const after = shownTo(state, ctx, done.value.act.follows());
  return accept({ action: after, act: done.value.act.act, entry: done.value.entry });
}
