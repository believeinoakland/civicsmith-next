// Giving a part of a file to whom it is for, the team's or a member's own: what each part holds, worked out anew for each; that it was given,
// recorded before the first byte; and its entries, made as they are read. Nothing of what is in it is written or logged.
import { partLocks } from "@civicsmith/found-part-locks";
import { type Instant, parseSha256, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { holdDispute } from "@civicsmith/slice-litigation-holds";
import type * as C from "../contract.ts";
import { dayOf, zoneOf } from "./acts.ts";
import { PARSE } from "./declare.ts";
import { goesToMember, Sight } from "./for-member.ts";
import { type Copied, countsOf, FILES_ALONE, goesIn, newTally } from "./goes-in.ts";
import { ownDeed, ownFor, ownOf, ownStands, tellThem, whoIsTold } from "./own.ts";
import { factsIn, factsOf, holdSeen, type OwnFacts, ownFacts, takingFor } from "./sight.ts";
import { add, deed, runIn, State, sessionRefused } from "./state.ts";
import { areBothThere, type Held, isTeamTold, standsNow, takingsHeld } from "./states.ts";
import { DEED, FINGERPRINT, OWN, OWN_DEED } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** As much as a part holds, in bytes. A file larger than that is in none. */
const PART_MOST = 200 * 1024 * 1024;
/** As much of a file as is read at once. */
const PIECE = 4 * 1024 * 1024;
/** As many files as are asked for their size at once. */
const SIDE_BY_SIDE = 6;

/** The sizes of the files, each asked for once while a part is made: both passes cut by the same. */
function sizesOf(state: State) {
  const known = new Map<Sha256Hex, number | null>();
  return async (digests: readonly Sha256Hex[]): Promise<ReadonlyMap<Sha256Hex, number | null>> => {
    const asked = [...new Set(digests)].filter((digest) => !known.has(digest));
    for (let at = 0; at < asked.length; at += SIDE_BY_SIDE)
      await Promise.all(
        asked.slice(at, at + SIDE_BY_SIDE).map(async (digest) => {
          known.set(digest, await state.given.files.sizeOf(digest));
        }),
      );
    return known;
  };
}
type Sizes = ReturnType<typeof sizesOf>;

const weightOf = (value: Copied["row"][string] | undefined): number =>
  value === null || value === undefined ? 1 : value instanceof Uint8Array ? value.byteLength : 3 * String(value).length;
const weighed = ({ row }: Copied): number =>
  Object.entries(row).reduce((sum, [name, value]) => sum + name.length + weightOf(value), 100);

/** One thing in its place: in which part it is. */
type Placed =
  | { readonly is: "copy"; readonly part: number; readonly copy: Copied }
  | { readonly is: "file"; readonly part: number; readonly digest: Sha256Hex; readonly size: number };
/** Where a file is, by its digest: its part, or that it is too large. One in neither is no longer held. */
type Where = Map<Sha256Hex, { readonly part: number } | { readonly size: number }>;

/** Everything of a file in order, with the part each is in: one is full before the next begins. Each file comes once,
 *  right after the first copy that names it. Where that copy still went into the part before, one that names the file alone
 *  comes ahead of it: a lawyer finds a file only by a copy of its own part. */
async function* placed(copies: Iterable<Copied>, sizes: Sizes, where: Where): AsyncGenerator<Placed> {
  let [part, filled] = [1, 0];
  const placeOf = (weight: number): number => {
    if (filled > 0 && filled + weight > PART_MOST) [part, filled] = [part + 1, 0];
    filled += weight;
    return part;
  };
  for (const copy of copies) {
    const its = placeOf(weighed(copy));
    yield { is: "copy", part: its, copy };
    const digests = copy.files.map(({ digest }) => digest);
    const known = await sizes(digests);
    for (const file of copy.files) {
      const { digest } = file;
      const size = known.get(digest) ?? null;
      if (size === null || where.has(digest)) continue;
      if (size > PART_MOST) where.set(digest, { size });
      else {
        const at = placeOf(size);
        where.set(digest, { part: at });
        const alone = { ...copy, key: `${copy.key}/${digest}`, table: FILES_ALONE, row: {}, files: [file] };
        if (at !== its) yield { is: "copy", part: at, copy: alone };
        yield { is: "file", part: at, digest, size };
      }
    }
  }
}

/** Gathers the text that the parts of one making have alike: what goes in, in its order, and the part of each. */
function making(file: string) {
  let sum = sha256(file);
  return {
    add: (one: Placed): void => {
      sum = sha256(`${sum} ${one.part} ${one.is === "copy" ? one.copy.key : one.digest}`);
    },
    text: (): string => sum.slice(0, 16),
  };
}
/** How many parts there are, and that text. */
type Plan = { readonly parts: number; readonly making: string };
async function planned(file: string, copies: Iterable<Copied>, sizes: Sizes): Promise<Plan> {
  let parts = 1;
  const made = making(file);
  for await (const one of placed(copies, sizes, new Map())) {
    made.add(one);
    parts = one.part;
  }
  return { parts, making: made.text() };
}

/** The bytes of a file, as they are asked for, the taking looked at before each piece. One that is gone since its size was
 *  told is one that isn't whole. */
async function* bytesOf(state: State, digest: Sha256Hex, size: number, check: () => void): AsyncGenerator<Uint8Array> {
  for (let at = 0; at < size; ) {
    check();
    const piece = await state.given.files.read(digest, at, Math.min(PIECE, size - at));
    if (piece === null || piece.byteLength === 0) throw new Error("held-copies: a file went while it was given");
    yield piece;
    at += piece.byteLength;
  }
}

/** One part of a file to be given: the file's id; which part, by what plan; what the file holds, walked anew; what throws
 *  once it may go on no more, asked before each entry and each piece; the same asked anew, before the last; and the counts
 *  that this tells, once all was walked. */
type Giving = {
  readonly file: string;
  readonly part: number;
  readonly plan: Plan;
  readonly sizes: Sizes;
  readonly copies: () => Iterable<Copied>;
  readonly check: () => void;
  readonly checkAnew: () => Promise<void>;
  readonly counts: () => C.HeldLeft["counts"];
};
/** The entries of one part. Before each it is looked at whether it goes on: once the taking was stopped, the hold released,
 *  another asked for while it was suspended, or one of the two is gone, it breaks off. Without the last entry a file opens
 *  to nothing, so before that all is asked anew: who sees what by then, and whether this was the making that the first page
 *  names. */
async function* entriesOf(
  state: State,
  { file, part, plan, sizes, copies, check, checkAnew, counts }: Giving,
): AsyncGenerator<C.HeldEntry> {
  const where: Where = new Map();
  const named = new Set<Sha256Hex>();
  const made = making(file);
  for await (const one of placed(copies(), sizes, where)) {
    made.add(one);
    if (one.part !== part) continue;
    check();
    if (one.is === "file") {
      yield { is: "file", digest: one.digest, bytes: bytesOf(state, one.digest, one.size, check) };
      continue;
    }
    const { at, table, row, files } = one.copy;
    for (const { digest } of files) named.add(digest);
    yield { is: "copy", day: at === null ? null : dayOf(state, at), table, row, files };
  }
  await checkAnew();
  check();
  if (made.text() !== plan.making) throw new Error("held-copies: a copy went while the file was given");
  yield {
    is: "left",
    files: [...named].flatMap((digest): C.HeldLeft["files"][number][] => {
      const at = where.get(digest);
      if (at === undefined) return [];
      if ("size" in at) return [{ digest, why: "too_large", size: at.size }];
      return at.part === part ? [] : [{ digest, why: "other_part", part: at.part }];
    }),
    counts: counts(),
  };
}

const ENDED = "held-copies: the taking was stopped, or is over";

export const lawyersFile: typeof C.lawyersFile = async (handle, ctx, asked) => {
  const state = State.of(handle);
  const args = PARSE.file(asked);
  if (!args.ok) return args;
  const judge = () => {
    const none = sessionRefused(ctx);
    if (none !== null) return refuse(none);
    const held = takingFor(state, ctx, args.value.taking);
    if (held === null) return refuse("taking_unknown");
    return held.asked.by === ctx.caller ? accept(held) : refuse("not_yours_to_download");
  };
  /** The hold by the caller's own sight, which is that of whoever asked. */
  const factsNow = ({ hold }: Held) => factsIn(holdSeen(state, ctx, hold));
  const open = () => {
    const one = judge();
    if (!one.ok) return one;
    const held = one.value;
    const { stands } = standsNow(state, held, factsNow(held));
    if (stands === "asked" || stands === "agreed") return refuse("taking_not_open");
    const hold = holdSeen(state, ctx, held.hold);
    const { agreed } = held;
    const lock = partLocks(state.given.randomness).lockOf(held.lock);
    if (stands !== "open" || hold === null || agreed === null || lock === null) return refuse("taking_over");
    return accept({ held, hold, agreed, lock });
  };
  const first = open();
  if (!first.ok) return first;
  const { held, agreed } = first.value;
  // Asked as it is now too, and not only by the sight this call came with.
  const now = await factsOf(state, held);
  if (!now.askerSeesIt || now.isReleased) return refuse("taking_over");
  const dispute = await call(state.given.ops, ctx, holdDispute, { hold: held.hold });
  const window = { from: agreed.from, until: agreed.at, placedAt: held.placedAt };
  const sizes = sizesOf(state);
  const plan = await planned(held.taking, goesIn(state, window.from, window.until, newTally()), sizes);
  if (args.value.part > plan.parts) return refuse("file_part_unknown");
  // Who may see something of what stays out by now is told that a file was made, unless they were with an earlier one.
  const told = await whoIsTold(state, held, window);
  const given = state.transact(ctx, (tx) => {
    const one = open();
    if (!one.ok) return one;
    tellThem(state, tx, one.value.held, told);
    const forTeam = isTeamTold(state, one.value.held, one.value.agreed.by);
    const download = deed(state, tx, ctx, one.value.held, "downloaded", { part: args.value.part, forTeam });
    return accept({ ...one.value, download });
  });
  if (!given.ok) return given;
  const { hold, lock, download } = given.value;
  const day = (at: Instant) => dayOf(state, at);
  /** What ends a taking, but for its time: a download that began in it may end after it. */
  const check = () => {
    const now = takingFor(state, ctx, held.taking);
    const facts = now === null ? null : factsNow(now);
    const isOn =
      now !== null &&
      now.stopped === null &&
      now.isNewest &&
      facts?.askerSeesIt === true &&
      !facts.isReleased &&
      areBothThere(state, now);
    if (!isOn) throw new Error(ENDED);
  };
  const tally = newTally();
  return accept({
    taking: held.taking,
    part: args.value.part,
    download,
    lock,
    about: {
      ...{ zone: zoneOf(state), parts: plan.parts, making: plan.making, of: "hold" },
      dispute: dispute.ok ? (dispute.value.dispute?.words ?? null) : null,
      reason: hold.why.words,
      ...{ placed: day(hold.at), from: day(agreed.from) },
      asked: { by: held.asked.by, on: day(held.asked.at) },
      agreed: { by: agreed.by, on: day(agreed.at) },
    },
    entries: entriesOf(state, {
      ...{ file: held.taking, part: args.value.part, plan, sizes, check },
      copies: () => goesIn(state, window.from, window.until, tally),
      checkAnew: async () => {
        const { askerSeesIt, isReleased } = await factsOf(state, held);
        if (!askerSeesIt || isReleased) throw new Error(ENDED);
      },
      counts: () => countsOf(tally),
    }),
  });
};

// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const myLawyersFile: typeof C.myLawyersFile = async (handle, ctx, asked) => {
  const state = State.of(handle);
  const args = PARSE.ownPart(asked);
  if (!args.ok) return args;
  const { file, part } = args.value;
  const open = (facts: OwnFacts) => {
    const none = sessionRefused(ctx);
    if (none !== null) return refuse(none);
    const own = ownFor(state, ctx, file);
    if (own === null) return refuse("own_file_unknown");
    const { stands } = ownStands(state, own, facts);
    if (stands === "offered" || stands === "waiting") return refuse("own_file_not_ready");
    const { made, held } = own;
    const lock = partLocks(state.given.randomness).lockOf(own.lock);
    if (stands !== "ready" || made === null || held.agreed === null || lock === null) return refuse("own_file_over");
    const window = { from: held.agreed.from, until: held.agreed.at, placedAt: held.placedAt };
    return accept({ own, made, held, lock, window });
  };
  const none = sessionRefused(ctx);
  if (none !== null) return refuse(none);
  const mine = ownFor(state, ctx, file);
  if (mine === null) return refuse("own_file_unknown");
  const facts = await ownFacts(state, ctx, mine.held);
  const first = open(facts);
  if (!first.ok) return first;
  const { own, made, held, window } = first.value;
  /** What they may see, as it is now, by the same context by which they were told. */
  const copiesNow = async () => {
    const away = await state.given.asMember(ctx.caller);
    if (away === null) throw new Error(ENDED);
    const sight = new Sight(state, away, held);
    return { away, seesHold: sight.seesHold, copies: () => goesToMember(state, sight, window) };
  };
  const { copies, seesHold } = await copiesNow();
  const sizes = sizesOf(state);
  const plan = await planned(own.file, copies(), sizes);
  if (part > plan.parts) return refuse("file_part_unknown");
  const dispute = seesHold ? await call(state.given.ops, ctx, holdDispute, { hold: held.hold }) : null;
  const given = state.transact(ctx, (tx) => {
    const one = open(facts);
    if (!one.ok) return one;
    return accept({ ...one.value, download: ownDeed(state, tx, one.value.own, "downloaded", part) });
  });
  if (!given.ok) return given;
  const { lock, download } = given.value;
  const check = () => {
    const now = ownFor(state, ctx, own.file);
    const isOn =
      now?.made?.act === made.act &&
      now.held.stopped === null &&
      state.given.activeMember(own.member) &&
      (!seesHold || areBothThere(state, now.held));
    if (!isOn) throw new Error(ENDED);
  };
  return accept({
    taking: own.file,
    part,
    download,
    lock,
    about: {
      ...{ zone: zoneOf(state), parts: plan.parts, making: plan.making, of: "member" },
      dispute: dispute?.ok ? (dispute.value.dispute?.words ?? null) : null,
      made: { by: own.member, on: dayOf(state, made.at) },
    },
    entries: entriesOf(state, {
      ...{ file: own.file, part, plan, sizes, copies, check },
      // What they may see is asked anew: a file is ended only as the same is theirs still.
      checkAnew: async () => {
        const now = await copiesNow();
        const { isOver, isLacking } = await ownFacts(state, now.away, held);
        if (isOver || isLacking) throw new Error(ENDED);
        const still = await planned(own.file, now.copies(), sizes);
        // The hold by itself too: by its sight the dispute's words and the days are told.
        if (now.seesHold !== seesHold || still.making !== plan.making)
          throw new Error("held-copies: what the member may see changed");
      },
      counts: () => null,
    }),
  });
};

/** The same of a member's own file, whose fingerprint stands with the download, as it is read by them alone. */
function gaveOwn(state: State, tx: Transaction, download: string, digest: Sha256Hex): ReturnType<typeof C.gaveWhole> {
  const [row] = state.rows(
    sql`SELECT d.digest, o.file, o.member FROM ${OWN_DEED} d JOIN ${OWN} o ON o.file = d.file WHERE d.act = ${download} AND d.did = 'downloaded'`,
  );
  if (row === undefined) return refuse("download_unknown");
  if (row.digest !== null) return refuse("fingerprint_kept");
  const [own] = ownOf(state, String(row.member) as Actor, String(row.file));
  // One made since a stop is another, and so this is ended too.
  const last = own?.deeds.findLast(({ did }) => did !== "downloaded");
  const began = own?.deeds.findIndex(({ act }) => act === download) ?? -1;
  const isOn =
    own !== undefined && own.held.stopped === null && last?.did === "made" && own.deeds.indexOf(last) < began;
  if (!isOn) return refuse("taking_over");
  runIn(tx, sql`UPDATE ${OWN_DEED} SET digest = ${digest} WHERE act = ${download}`);
  return accept(true as const);
}
export const gaveWhole: typeof C.gaveWhole = (handle, { download, fingerprint }) => {
  const state = State.of(handle);
  const read = parseSha256(fingerprint);
  if (!read.ok) return refuse("fingerprint_malformed");
  return state.transact(null, (tx) => {
    const [row] = state.rows(
      sql`SELECT d.taking, d.hold, f.digest FROM ${DEED} d LEFT JOIN ${FINGERPRINT} f ON f.download = d.act WHERE d.act = ${download} AND d.did = 'downloaded'`,
    );
    if (row === undefined) return gaveOwn(state, tx, download, read.value);
    if (row.digest !== null) return refuse("fingerprint_kept");
    // Stopped while the last page was sealed: the end of the file isn't given out any more.
    const [held] = takingsHeld(state, { taking: String(row.taking) });
    if (held === undefined || held.stopped !== null || !held.isNewest) return refuse("taking_over");
    add(tx, FINGERPRINT, { download, taking: row.taking ?? null, hold: row.hold ?? null, digest: read.value });
    return accept(true as const);
  });
};
