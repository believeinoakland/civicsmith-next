// What arrives from someone who is not a member: a knock at the doorbell, or an item another package's owner lets in.
// Each writes one item and its file, and nothing of the record. A file is put outside the record, which takes a while,
// so it is named here before it is put, and the bound is judged both before and in the commit that writes the item.
import type { WordsMalformed } from "@civicsmith/intake-capture";
import type { FilesUnavailable } from "@civicsmith/intake-captured-files";
import { type Instant, type Outcome, parseId, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  ArrivalBounds,
  BoundReached,
  BoundTold,
  Counted,
  Handed,
  Inbox,
  InboxHold,
  InboxId,
  InboxKindMalformed,
  InboxKindSpec,
  InboxKindTaken,
  KnockEmpty,
  KnockerSecret,
  KnockReceipt,
  KnockTooLarge,
  Pseudonym,
  SecretWeak,
} from "../contract.ts";
import { boundMet, boundTold, type Counting, countIn, countingOf, turnAway } from "./bounds.ts";
import { INBOX_ID } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { textOf, utf8 } from "./platform.ts";
import { digestOf, isWeak, makeSecret, pseudonymOf, SECRET_CHARACTERS_MIN } from "./secret.ts";
import { joinAsOne, newSender, presentersOf } from "./senders.ts";
import { InboxState, runIn } from "./state.ts";
import { CONTENT, FILE, ITEM, PUTTING } from "./tables.ts";
import { bit, isWebAddress, MINUTE, said, within } from "./values.ts";

// canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
export const KNOCK_BOUNDS: ArrivalBounds = Object.freeze({ perSender: 5, inAll: 10, minutes: 10 });
export const ANSWER_BOUNDS: ArrivalBounds = Object.freeze({ perSender: 5, inAll: 10, minutes: 10 });
/** The largest file a knock holds. */
export const KNOCK_BYTES_MAX = 8_388_608;
/** The longest contact a sender leaves, in characters. */
export const CONTACT_MAX = 300;

/** How long a call that puts a file can be running: no platform lets one run so long. */
const PUTTING_FOR = 15 * MINUTE;
/** How many web addresses, and nothing else, the gatekeeper takes for spam. */
const ADDRESSES_MIN = 10;

// ---- files that wait ----

/** What was handed over, as a file: words are kept as plain text. */
type Taken = {
  readonly bytes: Uint8Array;
  readonly capture: Sha256Hex;
  readonly name: string | null;
  readonly mediaType: string | null;
};

const takenOf = (bytes: Uint8Array, name: string | null, mediaType: string | null): Taken => ({
  bytes,
  capture: sha256(bytes),
  // A name or a type of nothing but spaces states none.
  name: name === null || name.trim() === "" ? null : name,
  mediaType: mediaType === null || mediaType.trim() === "" ? null : mediaType,
});

/** Puts a file outside the record under a name of this package's own, answering the name, or that it can't be put. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
async function putFile(state: InboxState, taken: Taken): Promise<Outcome<string, FilesUnavailable>> {
  const { capture, bytes } = taken;
  const putting = state.drawn();
  state.write(null, (tx) => {
    runIn(tx, sql`INSERT INTO ${FILE} (capture, drop_due) VALUES (${capture}, NULL) ON CONFLICT (capture) DO NOTHING`);
    runIn(
      tx,
      sql`INSERT INTO ${PUTTING} (putting, capture, until_ms) VALUES (${putting}, ${capture}, ${state.now() + PUTTING_FOR})`,
    );
  });
  const put = await state.given.waiting.put(capture, bytes);
  if (put.ok) return accept(putting);
  letGo(state, putting, capture);
  if (put.code !== "files_unavailable") throw new TypeError("inbox: a file was refused under its own digest");
  return refuse(put.code);
}

/** Ends a putting that no item came of; what nothing else holds is dropped at the next run. */
const letGo = (state: InboxState, putting: string, capture: string): void =>
  state.write(null, (tx) => {
    runIn(tx, sql`DELETE FROM ${PUTTING} WHERE putting = ${putting}`);
    dropLater(state, tx, capture);
  });

/** Has a file looked at by the consumer, which drops it where nothing holds it. */
export const dropLater = (state: InboxState, tx: Transaction, capture: unknown): void =>
  void runIn(tx, sql`UPDATE ${FILE} SET drop_due = ${state.now()} WHERE capture = ${String(capture)}`);

// ---- items ----

/** Writes an item, answering its id. */
// canon:dcw5xt — An id carries no count and is never issued again
export function newItem(
  state: InboxState,
  tx: Transaction,
  given: {
    readonly kind: string;
    readonly received: Instant;
    readonly source?: string;
    readonly secret?: boolean;
    readonly about?: string;
  },
): InboxId {
  const item = must(allocateId(tx, INBOX_ID, new Date(state.now()).getUTCFullYear(), null), "a receipt's id");
  runIn(
    tx,
    sql`INSERT INTO ${ITEM} (item, kind, received, received_ms, state, source, secret, about) VALUES (${item}, ${given.kind}, ${given.received}, ${Date.parse(given.received)}, 'new', ${given.source ?? null}, ${bit(given.secret ?? false)}, ${given.about ?? null})`,
  );
  return item;
}

/** What may stand between the parts of an id that somebody typed or copied: blanks, and a dash of any kind. */
const APART = String.raw`[\s\p{Pd}\u2212]{0,3}`;
const NAMED = new RegExp(String.raw`(?:\bINBX${APART}|\b)(\d{4})${APART}([a-z0-9]{16})(?![a-z0-9])`, "giu");
/** The most ids kept of one item. A file of nothing else would hold more than one value may, or make every reading of them
 *  long. */
const NAMED_MOST = 200;
/** The ids of items that a sender's words name, or the plain text they handed over, each once, the first of them; `null`
 *  for none. Nothing tells here whether one is held. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
function namesIn(taken: Taken | null, words: string | null): string | null {
  const isText = taken?.mediaType?.toLowerCase().startsWith("text/plain") === true;
  const all = `${words ?? ""}\n${taken !== null && isText ? textOf(taken.bytes) : ""}`;
  const ids = new Set<string>();
  for (const [, year, core] of all.matchAll(NAMED)) {
    const id = parseId(INBOX_ID, `INBX-${year}-${core?.toLowerCase()}`);
    if (id.ok) ids.add(id.value);
    if (ids.size === NAMED_MOST) break;
  }
  return ids.size === 0 ? null : [...ids].join(" ");
}

/** Keeps what an item's sender gave. */
function keepContent(
  tx: Transaction,
  item: InboxId,
  taken: Taken | null,
  words: string | null,
  contact: string | null,
): void {
  runIn(
    tx,
    sql`INSERT INTO ${CONTENT} (item, capture, bytes, name, media_type, words, contact, waits, names) VALUES (${item}, ${taken?.capture ?? null}, ${taken?.bytes.length ?? null}, ${taken?.name ?? null}, ${taken?.mediaType ?? null}, ${words}, ${contact}, ${bit(taken !== null)}, ${namesIn(taken, words)})`,
  );
}

// ---- the doorbell ----

/** Whether words are nothing but web addresses, many of them. */
// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
function isOnlyAddresses(words: string): boolean {
  const each = words.split(/[\s,;]+/u).filter((word) => word !== "");
  return (
    each.length >= ADDRESSES_MIN && each.every((word) => isWebAddress(/^www\./i.test(word) ? `http://${word}` : word))
  );
}

// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
export const doorbell = (state: InboxState, ctx: CallContext) => ({
  knocks: boundTold(state, countingOf("knock", KNOCK_BOUNDS, ctx)),
  answers: boundTold(state, countingOf("answer", ANSWER_BOUNDS, ctx)),
  bytesMax: KNOCK_BYTES_MAX,
  secretMin: SECRET_CHARACTERS_MIN,
});

type Knock = {
  readonly material: Handed;
  readonly note: string | null;
  readonly contact: string | null;
  readonly secret: KnockerSecret;
};
type KnockCode = KnockEmpty | KnockTooLarge | WordsMalformed | SecretWeak | BoundReached;

/** Why a knock is turned away for what it holds, or `null`. */
function turnedAwayFor({ material, note, contact, secret }: Knock, size: number): KnockCode | null {
  if ("text" in material ? material.text.trim() === "" : size === 0) return "knock_empty";
  if (size > KNOCK_BYTES_MAX) return "knock_too_large";
  const names = "file" in material ? [material.name, material.mediaType] : [];
  if (names.some((name) => name !== null && name.trim() !== "" && !said(name))) return "words_malformed";
  if (note !== null && !said(note)) return "words_malformed";
  if (contact !== null && !within(contact, CONTACT_MAX)) return "words_malformed";
  return secret !== null && secret !== "make_one" && isWeak(secret.own) ? "secret_weak" : null;
}

/** A receipt's fingerprint: SHA-256 of its id, its file's digest and size, and its instant, one to a line. */
// canon:bas156 — Published case
const fingerprintOf = (receipt: string, sha: string, bytes: number, received: string): Sha256Hex =>
  sha256([receipt, sha, bytes, received].join("\n"));

/** Whose a knock is, with the pseudonym they have here: whoever is known by its secret, the one held longest first; or a
 *  sender made for it. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
function senderOfKnock(
  state: InboxState,
  tx: Transaction,
  secret: string | null,
): { readonly whose: readonly [string, ...string[]]; readonly pseudonym: Pseudonym | null } {
  if (secret === null) return { whose: [newSender(state, tx, null)], pseudonym: null };
  const [first, ...others] = presentersOf(state, secret);
  if (first !== undefined)
    return {
      whose: [String(first.source), ...others.map(({ source }) => String(source))],
      pseudonym: String(first.pseudonym) as Pseudonym,
    };
  const digest = digestOf(state.key, secret);
  const pseudonym = pseudonymOf(digest);
  return { whose: [newSender(state, tx, { digest, pseudonym })], pseudonym };
}

// canon:k08zk3 — The doorbell is the one route into a team's copy that needs no account, token or session
// canon:kdt899 — What arrives at the doorbell is material, never an act
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export async function knock(
  state: InboxState,
  ctx: CallContext,
  given: Knock,
): Promise<Outcome<KnockReceipt, KnockCode | FilesUnavailable>> {
  const { material, note, contact } = given;
  const bytes = "text" in material ? utf8(material.text) : material.file;
  const counting = countingOf("knock", KNOCK_BOUNDS, ctx);
  const early = boundMet(state, counting);
  const refused = turnedAwayFor(given, bytes.length) ?? early?.bound ?? null;
  if (refused !== null) {
    turnAway(state, early?.full ?? false);
    return refuse(refused);
  }
  const taken =
    "text" in material
      ? takenOf(bytes, null, "text/plain;charset=utf-8")
      : takenOf(bytes, material.name, material.mediaType);
  const put = await putFile(state, taken);
  if (!put.ok) return put;

  const made = given.secret === "make_one" ? makeSecret(state) : null;
  const secret = made ?? (given.secret !== null && given.secret !== "make_one" ? given.secret.own : null);
  const received = state.instant();
  const answer = state.write(null, (tx) => {
    const late = countIn(state, tx, counting);
    if (late !== null) return late;
    const { whose, pseudonym } = senderOfKnock(state, tx, secret);
    const receipt = newItem(state, tx, { kind: "knock", received, source: whose[0], secret: secret !== null });
    // Whoever this shows to be one has an item by now, of which it is said.
    joinAsOne(tx, whose);
    const fingerprint = fingerprintOf(receipt, taken.capture, bytes.length, received);
    const linksOnly = "text" in material && note === null && isOnlyAddresses(material.text);
    runIn(
      tx,
      sql`UPDATE ${ITEM} SET fingerprint = ${fingerprint}, links_only = ${bit(linksOnly)} WHERE item = ${receipt}`,
    );
    keepContent(tx, receipt, taken, note, contact);
    runIn(tx, sql`DELETE FROM ${PUTTING} WHERE putting = ${put.value}`);
    return { receipt, sha256: taken.capture, bytes: bytes.length, received, fingerprint, pseudonym, secret: made };
  });
  if ("bound" in answer) {
    letGo(state, put.value, taken.capture);
    turnAway(state, answer.full);
    return refuse(answer.bound);
  }
  return accept(answer);
}

// ---- other packages' kinds ----

/** A package's hold on its kind. */
class Kind {
  readonly state: InboxState;
  readonly spec: InboxKindSpec;
  constructor(state: InboxState, spec: InboxKindSpec) {
    this.state = state;
    this.spec = spec;
  }
}

export function kindOf(hold: InboxHold): Kind {
  const given: object = hold;
  if (!(given instanceof Kind)) throw new TypeError("inbox: the hold was not made by bindInboxKind");
  return given;
}

const isCount = (value: number, least: number): boolean => Number.isSafeInteger(value) && value >= least;

// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export function bindInboxKind(
  inbox: Inbox,
  kind: InboxKindSpec,
): Outcome<InboxHold, InboxKindMalformed | InboxKindTaken> {
  const state = InboxState.of(inbox);
  const { perSender, inAll, minutes } = kind.bounds;
  const isWhole = [perSender, inAll, minutes].every((figure) => isCount(figure, 1)) && isCount(kind.bytesMax, 0);
  if (!isWhole || !/^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(kind.name)) return refuse("inbox_kind_malformed");
  if (kind.name === "knock" || kind.name === "answer" || state.kinds.has(kind.name)) return refuse("inbox_kind_taken");
  state.kinds.set(kind.name, kind);
  const hold: object = Object.freeze(new Kind(state, kind));
  return accept(hold as InboxHold);
}

// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
export function boundOfKind(hold: InboxHold, ctx: CallContext, counted: Counted | null): BoundTold {
  const { state, spec } = kindOf(hold);
  return boundTold(state, countingOf(spec.name, spec.bounds, ctx, counted));
}

type Sent = {
  readonly words: string | null;
  readonly contact: string | null;
  readonly file: Extract<Handed, { readonly file: Uint8Array }> | null;
};

// canon:y34vs4 — Only an authenticated member's act writes record state
export async function receiveItem(
  hold: InboxHold,
  ctx: CallContext,
  about: string,
  sent: Sent,
  counted: Counted | null,
): Promise<
  Outcome<
    { readonly receipt: InboxId; readonly received: Instant },
    KnockEmpty | KnockTooLarge | WordsMalformed | BoundReached | FilesUnavailable
  >
> {
  if (ctx.away) throw new TypeError("inbox: nothing arrives by a call made for a member who is away");
  const { state, spec } = kindOf(hold);
  const { words, contact, file } = sent;
  if ((words === null && contact === null && file === null) || file?.file.length === 0) return refuse("knock_empty");
  if (file !== null && file.file.length > spec.bytesMax) return refuse("knock_too_large");
  const names = file === null ? [] : [file.name, file.mediaType];
  if (names.some((name) => name !== null && name.trim() !== "" && !said(name))) return refuse("words_malformed");
  if ((words !== null && !said(words)) || (contact !== null && !within(contact, CONTACT_MAX)))
    return refuse("words_malformed");
  const counting: Counting = countingOf(spec.name, spec.bounds, ctx, counted);
  const early = boundMet(state, counting);
  if (early !== null) return refuse(early.bound);
  const taken = file === null ? null : takenOf(file.file, file.name, file.mediaType);
  const put = taken === null ? null : await putFile(state, taken);
  if (put !== null && !put.ok) {
    await state.arm();
    return put;
  }
  const received = state.instant();
  const answer = state.write(null, (tx) => {
    const late = countIn(state, tx, counting);
    if (late !== null) return late;
    const receipt = newItem(state, tx, { kind: spec.name, received, about });
    keepContent(tx, receipt, taken, words, contact);
    if (put !== null) runIn(tx, sql`DELETE FROM ${PUTTING} WHERE putting = ${put.value}`);
    return { receipt, received };
  });
  await state.arm();
  if (!("bound" in answer)) return accept(answer);
  if (put !== null && taken !== null) letGo(state, put.value, taken.capture);
  await state.arm();
  return refuse(answer.bound);
}
