// The world of this package's tests: the kernel of `tools/world` with this package over it, and owners that stand in for
// the packages whose tables leave locked. A member's opener is made here by chance, since no browser runs.
import assert from "node:assert/strict";
import { type PartLock, partLocks } from "@civicsmith/found-part-locks";
import type { AwayCredentials } from "@civicsmith/kernel-credentials";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { ActiveMembersReader } from "@civicsmith/kernel-members";
import type { CallContext } from "@civicsmith/kernel-ops";
import { parsePhase, registerConsumer } from "@civicsmith/kernel-scheduler";
import type { LockedRow, OwnerLocked, Row } from "@civicsmith/kernel-store";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { actor, at, world as begin, HOUR, id, packageName, START, starter, value, type World } from "@civicsmith/world";
import {
  armParts,
  askForParts,
  type PartsMade,
  partPage,
  partsMade,
  registerLockedOwner,
  SOURCE_PARTS_ITEMS,
  SOURCE_PARTS_PACKAGE,
  startSourceParts,
} from "../../contract.ts";

export { at, DAY, HOUR, id, START, value, type World } from "@civicsmith/world";

export const COPY = id("COPY-1");
/** Until when passphrases are chosen, in every case that doesn't say otherwise. */
export const UNTIL = at(START + HOUR);

/** What a case decides of the package's surroundings. */
export type Around = {
  /** What chance answers when it is asked whether the parts are made again: the one draw of a single byte. */
  coin: 0 | 1;
  /** Called before each page is sealed, with what it holds, which it may change. */
  sealing: (held: Uint8Array) => void;
  /** Called before each page is opened. */
  opening: () => Promise<void>;
};
const around = new WeakMap<World, Around>();
export const aroundOf = (w: World): Around => around.get(w) ?? assert.fail("the world has no surroundings");

const cryptography = partLocks({ fill: (bytes) => void crypto.getRandomValues(bytes) });

export const partsOf = starter("intake-source-parts", (w) => {
  const own = w.holds(SOURCE_PARTS_PACKAGE);
  const its: Around = { coin: 0, sealing: () => undefined, opening: async () => undefined };
  around.set(w, its);
  const away = ((member: string) => ({ away: member })) as never as AwayCredentials;
  const active: ActiveMembersReader = () =>
    [...w.here.members]
      .filter(([, one]) => one.active)
      .map(([name]) => actor(name))
      .sort();
  return value(
    startSourceParts({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      items: own.items(SOURCE_PARTS_ITEMS),
      away,
      activeMember: w.authority.activeMember,
      activeMembers: active,
      locks: {
        ...cryptography,
        seal: async (...sealed) => {
          its.sealing(sealed[2]);
          return cryptography.seal(...sealed);
        },
        open: async (...held) => {
          await its.opening();
          return cryptography.open(...held);
        },
      },
      clock: w.clock,
      randomness: { fill: (bytes) => (bytes.length === 1 ? void bytes.fill(its.coin) : w.randomness.fill(bytes)) },
    }),
  );
});

/** An owner that stands in: rows that the members named may see, each with what only some of them are told. */
export class Owner implements OwnerLocked<CallContext> {
  readonly owner;
  readonly rows: { readonly key: string; readonly row: Row; readonly to: readonly string[] }[] = [];
  /** What was put back, by the rows' keys, and the order the owners were asked in. */
  readonly back = new Map<string, Row>();
  readonly #asked: string[];
  /** How many of its rows its own consumer has followed. */
  followed = 0;
  expunged = 0;
  isBroken = false;
  /** Whether it reads the rows that a later release wrote. */
  isUpdated = false;
  constructor(name: string, asked: string[]) {
    this.owner = packageName(name);
    this.#asked = asked;
  }
  readonly seen = (call: CallContext): readonly LockedRow[] => {
    if (call.class !== "interface" || (call.session === null && !call.away)) return [];
    return this.rows.filter(({ to }) => to.includes(call.caller)).map(({ key, row }) => ({ table: "held", key, row }));
  };
  readonly expungings = (): number => this.expunged;
  readonly putBack = (rows: readonly LockedRow[]): number => {
    if (this.isBroken) throw new Error("this owner was stopped");
    this.#asked.push(this.owner);
    const read = rows.filter(({ row }) => this.isUpdated || row.words !== "of a later release");
    for (const { key, row } of read) this.back.set(key, row);
    return rows.length - read.length;
  };
}

export type Begun = ReturnType<typeof world>;

/** Begins a world with two owners: the first, whose own consumer follows what is put back, knows three things a source gave, of which ann may see all, bo two and cy
 *  one; dee sees nothing of a source. */
export function world(state: DurableObjectState, env: CasesEnv) {
  const w = begin(state, env);
  const parts = partsOf(w);
  const asked: string[] = [];
  const [first, second] = [new Owner("first-owner", asked), new Owner("second-owner", asked)];
  value(registerLockedOwner(parts, first));
  value(registerLockedOwner(parts, second));
  const own = { name: first.owner, scope: "corpus", tables: [], idKinds: [], dependsOn: [] } as const;
  const wake = (now: Instant) => (first.back.size > first.followed ? now : null);
  const follows = { name: "first-owner-follows", phase: value(parsePhase(3)), wake, due: wake, holdsItself: false };
  const run = async () => {
    first.followed = first.back.size;
    return { endedRows: true };
  };
  value(registerConsumer(w.holds(own).scheduler, { ...follows, run }));
  first.rows.push(
    { key: "k1", row: { key: "k1", words: "The words of all three." }, to: ["ann", "bo", "cy"] },
    { key: "k2", row: { key: "k2", words: "What ann and bo know." }, to: ["ann", "bo"] },
    { key: "k3", row: { key: "k3", words: "What ann alone knows." }, to: ["ann"] },
  );
  return { w, parts, first, second, asked, around: aroundOf(w) };
}

/** What a passphrase of a member's would have been made into in their browser: an opener by chance, and its lock. */
export async function passphrase(): Promise<{ readonly opener: string; readonly lock: PartLock }> {
  const drawn = crypto.getRandomValues(new Uint8Array(32));
  const text = btoa(String.fromCharCode(...drawn))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
  const opener = `part-opener-1.${text}`;
  return { opener, lock: (await cryptography.matches(opener)) ?? assert.fail("an opener opens a lock") };
}

export type Taken = { readonly made: PartsMade; readonly pages: readonly (readonly Uint8Array[])[] };
/** Takes every page of the making that stands, as whoever carries a copy does. */
export function take(parts: Begun["parts"], copy = COPY): Taken {
  const made = partsMade(parts, copy) ?? assert.fail("the parts are not made");
  const pages = made.locks.map((_, part) =>
    Array.from({ length: made.pages }, (_, page) => value(partPage(parts, copy, made.making, part, page))),
  );
  return { made, pages };
}

/** Asks for the parts of the copy, and lets members choose; then has them made. */
export async function make({ w, parts }: Pick<Begun, "w" | "parts">, choosing: () => Promise<void>): Promise<void> {
  // Started before anything is asked for, so that no start finds the work and only `armParts` sets the alarm for it.
  await w.ready();
  askForParts(parts, COPY, UNTIL);
  await armParts(parts);
  await choosing();
  await w.pass(HOUR);
}
