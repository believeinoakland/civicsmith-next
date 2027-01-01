// The state, which the handle is: what the composition root gave. It holds nothing read from storage, so nothing
// outlives a request.
//
// Which one place answers each fact:
//
// | Fact | Answered by |
// |---|---|
// | may this call know of this packet, and read this version whole | `Eyes.packet` and `Eyes.whole` (`eyes.ts`) |
// | how a thing pinned stands to the call: seen, gone, withheld | `Eyes.sees`, which asks the thing's owner |
// | how a thing pinned stood | the pin's `stood`, made by `Eyes.stood`, whoever may see it |
// | how it stands, and whether it moved for the call | `standingOf` and `hasMoved` (`stood.ts`), by `Eyes.moved` |
// | how a template stands that a version is briefed by | `Eyes.briefing` |
// | whose a thing was when it was pinned | the pin's `was` |
// | whether a member's words accuse, or give themselves out as Civicsmith's | `accusing.ts`, by `wordsAccusing` of `slice/filings` |
// | what Civicsmith states of a norm, or why nothing | `statesOf` (`stated.ts`), by `statementOutside` of `slice/filing-facts` |
// | to whom a proposed theory is told, and which words of one taken are still the AI's | `theoryTold` and `isMembers` (`theories.ts`) |
// | whose a proposal is to remove: its project's, or the packet's that took it | `targetOf` (`remove.ts`) |
// | which of an AI's words an expunging left behind | `leftBehind` (`leaving.ts`), by the words and the removals |
// | what a member wrote, and whether it is gone | `WORDS`, by the act; read as `writtenAt` (`show.ts`) has it |
// | how a packet read when a member looked, for an act over it (`seen`) | `State.readAs` |
// | who proposed a theory first, and whether the machine did | the proposal while it is open; then `THEORY` |
// | how a proposed theory stands | `PROPOSAL.state`, moved by `THEORY_MOVES` alone |
// | what is disclosed, an exhibit's worth, the stamp | `slice/filing-facts`; a briefing's blanks, `slice/filings` |
//
// A packet has one state and only gains versions. Its version is the latest until the next is made over it, by
// whoever read it as it is (`seen`); no version is ever changed, but that the words of its act may be expunged.
import { type Id, type Instant, instantAt, type Outcome, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { NormId } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { PACKET_ID, PRODUCED_BY } from "./declare.ts";
import { KEPT, MARK_KEY, PACKET, PIN, THEORY, VERSION, WORDS } from "./tables.ts";
import { accept, keyOf, must, refuse } from "./values.ts";

/** How a proposed theory stands, and what moves it on. Taken, it may be named again by the packet that took it, and
 *  by no other; set aside, a packet may still take it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const THEORY_MOVES = {
  open: { take: "taken", set_aside: "aside" },
  taken: {},
  aside: { take: "taken" },
} as const satisfies Readonly<Record<string, Readonly<Partial<Record<"take" | "set_aside", string>>>>>;
export type TheoryState = keyof typeof THEORY_MOVES;
/** The state a move leads to, or `null` where a theory that stands so isn't moved by it. */
export const theoryMoved = (from: TheoryState, by: "take" | "set_aside"): TheoryState | null =>
  (THEORY_MOVES[from] as Partial<Record<string, TheoryState>>)[by] ?? null;

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("counsel-packets"), "the package's own name as an actor");

export type PacketRow = {
  readonly packet: C.PacketId;
  readonly project: Id<string> | null;
  readonly action: C.PacketShown["action"];
};
export type VersionRow = {
  readonly n: number;
  readonly packet: C.PacketId;
  readonly version: number;
  readonly act: C.PacketActId;
  readonly side: C.PacketShown["for"];
  readonly counsel: boolean;
  readonly challenged: number;
  readonly brief: "own" | "template" | null;
  readonly template: string | null;
  readonly templateVersion: number;
  readonly by: C.PacketShown["by"];
  readonly at: Instant;
};
export type TheoryRow = {
  readonly version: number;
  readonly n: number;
  readonly by: C.PacketShown["by"];
  readonly machine: boolean;
  readonly proposal: string | null;
  readonly uptake: "as_proposed" | "edited" | null;
  readonly remedy: boolean;
  readonly norms: readonly NormId[];
};

const orNull = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));

export class State {
  readonly given: C.CounselPacketsStart;
  constructor(given: C.CounselPacketsStart) {
    this.given = given;
  }
  static of(handle: C.CounselPackets | State): State {
    if (!(handle instanceof State))
      throw new TypeError("counsel-packets: the handle was not made by startCounselPackets");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** An opaque id of an act, drawn at random. */
  // canon:dcw5xt — An id carries no count and is never issued again
  drawAct(): C.PacketActId {
    return `packet-act-${this.draw().slice(0, 32)}` as C.PacketActId;
  }
  draw(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes);
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first use, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = this.draw();
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
  /** The secret that how a pinned thing stood is kept under, and a piece's address sealed, drawn at the first need. */
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  markSecret(): string {
    const held = () => this.rows(sql`SELECT secret FROM ${MARK_KEY}`)[0]?.secret;
    if (held() === undefined) {
      const made = this.draw();
      this.transact(null, (tx) =>
        accept(void runIn(tx, sql`INSERT INTO ${MARK_KEY} (one, secret) VALUES (1, ${made})`)),
      );
    }
    return String(held());
  }

  // ---- what is held of a packet ----

  packet(asked: string): PacketRow | null {
    const id = parseId(PACKET_ID, asked);
    if (!id.ok) return null;
    const [row] = this.rows(sql`SELECT * FROM ${PACKET} WHERE packet = ${id.value}`);
    return row === undefined
      ? null
      : ({ packet: String(row.packet), project: orNull(row.project), action: orNull(row.action) } as PacketRow);
  }
  /** Every version of a packet, oldest first. */
  versions(packet: C.PacketId): readonly VersionRow[] {
    return this.rows(sql`SELECT * FROM ${VERSION} WHERE packet = ${packet} ORDER BY version`).map(versionOf);
  }
  /** How a packet reads at one version, opaque: every version until that one, and of these those whose words are gone. So
   *  what a member wrote over words of the packet that they read before these were expunged is refused, and writes none of
   *  them back. That a proposal's own words went is no part of it: the packet holds what it took, and somebody who isn't
   *  told an AI's words would learn that they had stood. The list of nothing beside is where that once was. */
  // canon:343836 — A write over a stale base is never silently applied
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  readAs(packet: C.PacketId, version: number): C.PacketSeen {
    const acts = this.rows(
      sql`SELECT act, EXISTS (SELECT 1 FROM ${WORDS} w WHERE w.act = v.act) AS held FROM ${VERSION} v WHERE packet = ${packet} AND version <= ${version} ORDER BY version`,
    );
    const read = [acts.map(({ act, held }) => [String(act), Number(held)]), []];
    return sha256(keyOf(read)) as string as C.PacketSeen;
  }
  versionOfAct(act: string): VersionRow | null {
    const [row] = this.rows(sql`SELECT * FROM ${VERSION} WHERE act = ${act}`);
    return row === undefined ? null : versionOf(row);
  }
  /** The theories of one version, in its order, or of every version, the latest first. */
  theories(packet: C.PacketId, version: number | null): readonly TheoryRow[] {
    return this.rows(
      sql`SELECT * FROM ${THEORY} WHERE packet = ${packet} AND (${version} IS NULL OR version = ${version}) ORDER BY version DESC, n`,
    ).map(
      (row) =>
        ({
          version: Number(row.version),
          n: Number(row.n),
          by: String(row.by_actor),
          machine: Number(row.machine) === 1,
          proposal: orNull(row.proposal),
          uptake: orNull(row.uptake),
          remedy: Number(row.remedy) === 1,
          norms: JSON.parse(String(row.norms)),
        }) as TheoryRow,
    );
  }
  pins(packet: C.PacketId, version: number): readonly Row[] {
    return this.rows(sql`SELECT * FROM ${PIN} WHERE packet = ${packet} AND version = ${version} ORDER BY n`);
  }
  /** Every place an act filled that is not expunged, by its slot. */
  words(act: C.PacketActId): ReadonlyMap<string, { readonly words: string; readonly drafted: DraftMark | null }> {
    return new Map(
      this.rows(sql`SELECT slot, words, drafted FROM ${WORDS} WHERE act = ${act}`).map((row) => [
        String(row.slot),
        { words: String(row.words), drafted: row.drafted === null ? null : JSON.parse(String(row.drafted)) },
      ]),
    );
  }
}

const versionOf = (row: Row): VersionRow =>
  ({
    n: Number(row.n),
    packet: String(row.packet),
    version: Number(row.version),
    act: String(row.act),
    side: String(row.side),
    counsel: Number(row.counsel) === 1,
    challenged: Number(row.challenged),
    brief: orNull(row.brief),
    template: orNull(row.template),
    templateVersion: Number(row.template_version ?? 0),
    by: String(row.by_actor),
    at: String(row.at),
  }) as unknown as VersionRow;

/** The places a version's act may fill, as `WORDS` names them. */
export const SLOTS = {
  reason: "reason",
  counsel: "counsel",
  brief: "brief",
  statement: (n: number) => `statement/${n}`,
  theory: (n: number) => `theory/${n}`,
  remedy: (n: number) => `remedy/${n}`,
};

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

// ---- who may act ----

/** Whether the call is a member's own signed-in session. */
export const inSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed
 *  over. */
// canon:m3nb22 — A count is a disclosure
const crossed = (secret: string, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));
export function positionAt(state: State, list: string, n: number): string {
  const secret = state.secret();
  const mark = sha256(`${secret}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(secret, mark, n).toString(16).padStart(12, "0")}`;
}
export function orderAfter(
  state: State,
  list: string,
  position: string | null,
  start: number,
): Outcome<number, "position_malformed"> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
