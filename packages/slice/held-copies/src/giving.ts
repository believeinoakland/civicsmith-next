// Giving a part of the file to whoever asked for it: what each part holds, worked out anew for each; that it was given,
// recorded before the first byte; and its entries, made as they are read. Nothing of what is in it is written or logged.
import { partLocks } from "@civicsmith/found-part-locks";
import { type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { holdDispute } from "@civicsmith/slice-litigation-holds";
import type * as C from "../contract.ts";
import { dayOf, zoneOf } from "./acts.ts";
import { PARSE } from "./declare.ts";
import { type Copied, countsOf, goesIn, newTally, type Tally } from "./goes-in.ts";
import { factsOf, holdSeen, takingFor } from "./sight.ts";
import { deed, State, sessionRefused } from "./state.ts";
import { type Held, standsNow } from "./states.ts";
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

/** Everything of a taking in order, with the part each is in: one is full before the next begins. Each file comes once,
 *  right after the first copy that names it. */
async function* placed(
  state: State,
  { from, until }: { readonly from: Instant; readonly until: Instant },
  sizes: Sizes,
  tally: Tally,
  where: Where,
): AsyncGenerator<Placed> {
  let [part, filled] = [1, 0];
  const placeOf = (weight: number): number => {
    if (filled > 0 && filled + weight > PART_MOST) [part, filled] = [part + 1, 0];
    filled += weight;
    return part;
  };
  for (const copy of goesIn(state, from, until, tally)) {
    yield { is: "copy", part: placeOf(weighed(copy)), copy };
    const digests = copy.files.map(({ digest }) => digest);
    const known = await sizes(digests);
    for (const digest of digests) {
      const size = known.get(digest) ?? null;
      if (size === null || where.has(digest)) continue;
      if (size > PART_MOST) where.set(digest, { size });
      else {
        const at = placeOf(size);
        where.set(digest, { part: at });
        yield { is: "file", part: at, digest, size };
      }
    }
  }
}

/** How many parts there are, and the text that the parts of one making have alike. */
async function planned(state: State, held: Held, window: Parameters<typeof placed>[1], sizes: Sizes) {
  let parts = 1;
  let making = sha256(held.taking);
  for await (const one of placed(state, window, sizes, newTally(), new Map())) {
    making = sha256(`${making} ${one.part} ${one.is === "copy" ? one.copy.key : one.digest}`);
    parts = one.part;
  }
  return { parts, making: making.slice(0, 16) };
}

/** The bytes of a file, as they are asked for. One that is gone since its size was told is one that isn't whole. */
async function* bytesOf(state: State, digest: Sha256Hex, size: number): AsyncGenerator<Uint8Array> {
  for (let at = 0; at < size; ) {
    const piece = await state.given.files.read(digest, at, Math.min(PIECE, size - at));
    if (piece === null || piece.byteLength === 0) throw new Error("held-copies: a file went while it was given");
    yield piece;
    at += piece.byteLength;
  }
}

/** The entries of one part. Before each the taking is looked at again: once it was stopped, the hold released, or the one
 *  who agreed is no administrator any more, it breaks off. */
async function* entriesOf(
  state: State,
  {
    part,
    sizes,
    window,
    check,
  }: { part: number; sizes: Sizes; window: Parameters<typeof placed>[1]; check: () => void },
): AsyncGenerator<C.HeldEntry> {
  const tally = newTally();
  const where: Where = new Map();
  const named = new Set<Sha256Hex>();
  for await (const one of placed(state, window, sizes, tally, where)) {
    if (one.part !== part) continue;
    check();
    if (one.is === "file") {
      yield { is: "file", digest: one.digest, bytes: bytesOf(state, one.digest, one.size) };
      continue;
    }
    const { at, table, row, files } = one.copy;
    for (const { digest } of files) named.add(digest);
    yield { is: "copy", day: dayOf(state, at), table, row, files };
  }
  check();
  yield {
    is: "left",
    files: [...named].flatMap((digest): C.HeldLeft["files"][number][] => {
      const at = where.get(digest);
      if (at === undefined) return [];
      if ("size" in at) return [{ digest, why: "too_large", size: at.size }];
      return at.part === part ? [] : [{ digest, why: "other_part", part: at.part }];
    }),
    counts: countsOf(tally),
  };
}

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
  const factsNow = ({ hold }: Held) => ({ askerSeesIt: holdSeen(state, ctx, hold)?.released === null });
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
  if (!(await factsOf(state, held)).askerSeesIt) return refuse("taking_over");
  const dispute = await call(state.given.ops, ctx, holdDispute, { hold: held.hold });
  const window = { from: agreed.from, until: agreed.at };
  const sizes = sizesOf(state);
  const plan = await planned(state, held, window, sizes);
  if (args.value.part > plan.parts) return refuse("file_part_unknown");
  const given = state.transact(ctx, (tx) => {
    const one = open();
    if (one.ok) deed(state, tx, ctx, one.value.held, "downloaded");
    return one;
  });
  if (!given.ok) return given;
  const { hold, lock } = given.value;
  const day = (at: Instant) => dayOf(state, at);
  /** What ends a taking, but for its time: a download that began in it may end after it. */
  const check = () => {
    const now = takingFor(state, ctx, held.taking);
    const isOn =
      now !== null &&
      now.stopped === null &&
      factsNow(now).askerSeesIt &&
      state.given.activeMember(now.asked.by) &&
      state.given.custody().administrators.includes(agreed.by);
    if (!isOn) throw new Error("held-copies: the taking was stopped, or is over");
  };
  return accept({
    taking: held.taking,
    part: args.value.part,
    lock,
    about: {
      ...{ zone: zoneOf(state), parts: plan.parts, making: plan.making, of: "hold" },
      dispute: dispute.ok ? (dispute.value.dispute?.words ?? null) : null,
      reason: hold.why.words,
      ...{ placed: day(hold.at), from: day(agreed.from), until: day(agreed.at) },
      asked: { by: held.asked.by, on: day(held.asked.at) },
      agreed: { by: agreed.by, on: day(agreed.at) },
    },
    entries: entriesOf(state, { part: args.value.part, sizes, window, check }),
  });
};
