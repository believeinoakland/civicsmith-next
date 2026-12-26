// The bytes of a register's file as they come, from its source or from a document of the record, for `openRegisterFile`,
// which asks for them from a place on. A source is asked anew only for what the body still open can't give.
import {
  type Body,
  type callService,
  type FetchRefusal,
  fetchAddress,
  type PublicAddress,
  readPublicAddress,
  type Served,
  type Validators,
} from "@civicsmith/intake-fetch";
import { readForUse } from "@civicsmith/intake-file-safety";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, RefusalFact, RefusedWhy } from "@civicsmith/kernel-ops";
import type { PackageName } from "@civicsmith/kernel-store";
import type { RunEvent } from "./moves.ts";
import type { State } from "./state.ts";
import { nameOf } from "./values.ts";

export const FETCH = nameOf("intake-fetch");
export const FILES = nameOf("found-register-files");
export const SAFETY = nameOf("intake-file-safety");
const ADDRESSES = nameOf("intake-addresses");

// ---- what a refusal beneath told ----

type Refusing<T> = Extract<T, { readonly ok: false }>;
type FetchTold =
  FetchRefusal | Refusing<Awaited<ReturnType<typeof callService>>> | Refusing<Awaited<ReturnType<Body["next"]>>>;
export const sourceWhy = (why: string, status: number | null): readonly RefusalFact[] => [
  { name: "why", code: why, owner: ADDRESSES },
  ...(status === null ? [] : [{ name: "status", value: status }]),
];
/** What a refusal of fetch's tells beside its code, as a refusal here passes it on. What was tried and what could be done
 *  next is no part: a reading is no capture, and the member captures or gives the file otherwise. */
export function toldBy(refusal: FetchTold): RefusedWhy {
  switch (refusal.code) {
    case "browser_down":
      return { browser: refusal.fault };
    case "browser_full":
      return { askAgain: refusal.until };
    case "host_held":
      return { askAgain: refusal.until, facts: [{ name: "why", code: refusal.why, owner: FETCH }] };
    case "source_refused": {
      const facts = sourceWhy(refusal.reason, refusal.status);
      return refusal.until === null ? { facts } : { askAgain: refusal.until, facts };
    }
    case "source_failed":
      return { facts: sourceWhy(refusal.reason, refusal.status) };
    case "redirect_refused":
      return { facts: [{ name: "why", code: refusal.why, owner: FETCH }] };
    case "body_too_large":
      return { facts: limitsOf({ size: refusal.statedBytes, bound: refusal.limitBytes }) };
    default:
      return {};
  }
}
/** What is over a limit, by its size and the bound, where the package that read it told them. */
export type SizeTold = { readonly size?: number | null; readonly bound?: number };
export const limitsOf = ({ size = null, bound }: SizeTold): readonly RefusalFact[] => [
  ...(size === null ? [] : [{ name: "size", value: size }]),
  ...(bound === undefined ? [] : [{ name: "bound", value: bound }]),
];

// ---- a file's bytes ----

/** Why a file's bytes stopped coming: what it does to the run, why, whose code that is and what it told beside it, whether
 *  the source was asked anything, and from when it may be asked again. */
export class Stopped extends Error {
  readonly event: Extract<RunEvent, "held_off" | "failed" | "file_refused" | "ended_early">;
  readonly cut:
    | { readonly why: "source"; readonly code: ForeignCode }
    | { readonly why: "file_changed" }
    | { readonly why: "source_whole" };
  readonly owner: PackageName;
  readonly until: Instant | null;
  readonly wasAsked: boolean;
  readonly told: RefusedWhy;
  /** The byte that follows the last that came of the file in this asking, `null` where none did. */
  readonly reached: number | null;
  /** The address of the register's headings, where it was they that were asked for, and not the file. */
  headings: string | null = null;
  constructor(
    event: Stopped["event"],
    cut: Stopped["cut"],
    more: {
      owner?: PackageName;
      until?: Instant | null;
      wasAsked?: boolean;
      told?: RefusedWhy;
      reached?: number | null;
    } = {},
  ) {
    super(cut.why);
    this.event = event;
    this.cut = cut;
    this.owner = more.owner ?? FETCH;
    this.until = more.until ?? null;
    this.wasAsked = more.wasAsked ?? false;
    this.told = more.told ?? {};
    this.reached = more.reached ?? null;
  }
}

/** What a source told of its file as it was first given, by which a later answer is known to be of the same file. */
export type Given = {
  readonly etag: string | null;
  readonly lastModified: string | null;
  readonly size: number | null;
  /** Whether it serves the file from a byte on: only by a strong entity tag is what comes later known to be the same. */
  readonly inStretches: boolean | null;
  readonly servedFrom: string;
  readonly servedBy: string;
  /** How it was had, as a receipt of what is kept of it tells it. */
  readonly fetch: Served["made"];
  /** Every address its bytes came by. */
  readonly addresses: readonly string[];
  readonly at: Instant;
  /** What each `MARK_BYTES` of a file served only whole was, in order, by which one asked for whole again is known to be
   *  that file still: its source may tell nothing by which it could be. */
  readonly marks: readonly string[];
};
const givenBy = (served: Served): Given => {
  const { observed, validators } = served;
  const isStrong = validators.etag !== null && !validators.etag.startsWith("W/");
  const ranges = observed.headers
    .find(({ name }) => name.toLowerCase() === "accept-ranges")
    ?.value.trim()
    .toLowerCase();
  return {
    etag: validators.etag,
    lastModified: validators.lastModified,
    size: observed.statedBytes,
    inStretches: !isStrong || ranges === "none" ? false : ranges === "bytes" ? true : null,
    servedFrom: observed.servedFrom,
    servedBy: observed.servedBy,
    fetch: served.made,
    addresses: [observed.requested, ...observed.redirects.map((one) => one.to), observed.servedFrom],
    at: observed.at,
    marks: [],
  };
};

/** The most bytes one file may have, and the most that are read of one that its source serves only whole, which has to
 *  come in one go. */
export const FILE_BYTES_MOST = 64 * 1024 ** 3;
export const WHOLE_BYTES_MOST = 32 * 1024 ** 2;
/** Whether a file is too large to come in one go, as far as its source says how large it is. */
const isLarge = ({ size }: Pick<Given, "size">): boolean => size !== null && size > WHOLE_BYTES_MOST;
const MARK_BYTES = 64 * 1024;
/** How much of what was given last is held, so that a stretch goes on where a row began. */
const HELD_BYTES = 1024 * 1024;
const DOCUMENT_PIECE = 4 * 1024 * 1024;

/** A file's bytes, as `RegisterBytes` of `found/register-files` has them. `end` is called once whoever reads is done. */
export interface FileBytes {
  readonly size: number | null;
  readonly given: Given | null;
  from(offset: number): AsyncIterable<Uint8Array>;
  end(): Promise<void>;
}

/** The source said that what it holds is what it was asked by. */
export class Unchanged extends Error {
  readonly at: Instant;
  constructor(at: Instant) {
    super("unchanged");
    this.at = at;
  }
}

type Directed = Parameters<typeof fetchAddress>[2]["directedBy"];
export class SourceBytes implements FileBytes {
  given: Given | null;
  private body: Body | null = null;
  /** The last pieces given, and the byte that follows them. */
  private held: { readonly at: number; readonly bytes: Uint8Array }[] = [];
  private next = 0;
  /** Where the body in hand began, and so much of it as came since the last mark. */
  private began = 0;
  private marking = { n: 0, bytes: new Uint8Array(MARK_BYTES), held: 0 };
  private readonly state: State;
  private readonly ctx: CallContext;
  private readonly address: PublicAddress;
  private readonly directedBy: Directed;
  constructor(state: State, ctx: CallContext, address: string, directedBy: Directed, given: Given | null) {
    const read = readPublicAddress(address);
    if (!read.ok) {
      const cut = { why: "source", code: read.code as unknown as ForeignCode } as const;
      throw new Stopped("file_refused", cut, { owner: ADDRESSES });
    }
    this.state = state;
    this.ctx = ctx;
    this.address = read.value;
    this.directedBy = directedBy;
    this.given = given;
  }
  get size(): number | null {
    return this.given?.size ?? null;
  }
  /** Asks the source for the file from a byte on, before anything of it is read; `unless` it is still the one it gave
   *  these validators with, when it throws `Unchanged`. */
  async open(offset: number, unless: Validators | null = null): Promise<void> {
    await this.end();
    const before = this.given;
    // One that is served only whole is asked for whole again, and what came before is passed over.
    if (offset > 0 && before?.inStretches === false && isLarge(before)) {
      throw new Stopped("file_refused", { why: "source_whole" });
    }
    const etag = before?.inStretches === false ? null : (before?.etag ?? null);
    const answer = await fetchAddress(
      this.state.given.fetching,
      this.ctx,
      { address: this.address, directedBy: this.directedBy, signIn: null, purpose: "capture" },
      {
        routes: "publisher",
        mostBytes: FILE_BYTES_MOST,
        answerWithinMs: 60_000,
        unlessChanged: unless,
        from: offset > 0 && etag !== null ? { offset, etag } : null,
      },
    );
    if (!answer.ok) throw stoppedBy(answer, answer.source.asked !== "no");
    const served = answer.value;
    if (served.answer !== "served") throw new Unchanged(served.observed.at);
    this.body = served.body;
    const now = givenBy(served);
    // The rest is given on the strong tag alone, and a source then leaves out what else it said with the whole.
    const isRest = served.body.begins > 0;
    const differs = (then: string | null, told: string | null): boolean => then !== told && !(isRest && told === null);
    const isOther =
      before !== null &&
      (differs(before.etag, now.etag) ||
        differs(before.lastModified, now.lastModified) ||
        (!isRest && before.size !== now.size));
    if (isOther) {
      await this.end();
      throw new Stopped("file_refused", { why: "file_changed" }, { wasAsked: true });
    }
    // A source that was asked for the rest and gives the whole again serves no stretch.
    const isWhole = offset > 0 && !isRest;
    this.given = before === null ? now : isWhole ? { ...before, inStretches: false } : before;
    if (isWhole && isLarge(now)) {
      await this.end();
      throw new Stopped("file_refused", { why: "source_whole" }, { wasAsked: true });
    }
    this.next = served.body.begins;
    this.began = this.next;
    this.marking = { ...this.marking, n: 0, held: 0 };
    this.held = [];
  }
  /** Marks what came of a file served only whole, or finds that it isn't what came before in the same place. */
  private marks(came: Uint8Array): void {
    const { given, marking } = this;
    if (given?.inStretches !== false || this.began > 0) return;
    const marks = [...given.marks];
    for (let at = 0; at < came.length; ) {
      const part = came.subarray(at, at + MARK_BYTES - marking.held);
      marking.bytes.set(part, marking.held);
      marking.held += part.length;
      at += part.length;
      if (marking.held < MARK_BYTES) continue;
      const mark = sha256(marking.bytes).slice(0, 16);
      if ((marks[marking.n] ??= mark) !== mark) throw this.stops("file_refused", { why: "file_changed" });
      marking.n += 1;
      marking.held = 0;
    }
    if (marks.length > given.marks.length) this.given = { ...given, marks };
  }
  /** The byte that follows the last that came of the body in hand, `null` where none did. */
  get reached(): number | null {
    return this.next > this.began ? this.next : null;
  }
  /** Why its body goes no further, with how far it came. */
  private stops(event: Stopped["event"], cut: Stopped["cut"], told: RefusedWhy = {}): Stopped {
    return new Stopped(event, cut, { wasAsked: true, reached: this.reached, told });
  }
  async *from(offset: number): AsyncGenerator<Uint8Array> {
    const begins = this.held[0]?.at ?? this.next;
    if (this.body === null || offset < begins) await this.open(offset);
    // What a place lies behind is passed over, of a body that began earlier.
    for (const { at, bytes } of [...this.held]) {
      if (at + bytes.length > offset) yield at >= offset ? bytes : bytes.subarray(offset - at);
    }
    for (;;) {
      const got = await this.body?.next();
      if (got === undefined) return;
      if (!got.ok) {
        const event =
          got.code === "body_interrupted" ? "failed" : got.code === "body_too_large" ? "file_refused" : "held_off";
        this.body = null;
        throw this.stops(event, { why: "source", code: got.code as ForeignCode }, toldBy(got));
      }
      if (got.value === null) return;
      const at = this.next;
      this.next += got.value.length;
      this.held.push({ at, bytes: got.value });
      while (this.held.length > 1 && this.next - (this.held[1]?.at ?? 0) >= HELD_BYTES) this.held.shift();
      if (this.given?.inStretches === false && this.next > WHOLE_BYTES_MOST) {
        throw this.stops("file_refused", { why: "source_whole" });
      }
      this.marks(got.value);
      if (this.next > offset) yield at >= offset ? got.value : got.value.subarray(offset - at);
    }
  }
  async end(): Promise<void> {
    const { body } = this;
    this.body = null;
    this.held = [];
    await body?.stop();
  }
}

/** What a refusal of fetch's does to a run. Whatever only says that our own pace, the team's browser or the pause held it
 *  back is no failure of the source's; any other is one, so that none is met again without end. */
function stoppedBy(refusal: FetchRefusal, wasAsked: boolean): Stopped {
  const until = "until" in refusal ? (refusal.until as Instant | null) : null;
  const cut = { why: "source", code: refusal.code as ForeignCode } as const;
  const more = { until, wasAsked, told: toldBy(refusal) };
  switch (refusal.code) {
    case "host_held":
    case "browser_down":
    case "browser_full":
    case "browser_unread":
    case "member_gone":
    case "unattended_paused":
      return new Stopped("held_off", cut, more);
    case "source_refused":
      return new Stopped(until === null ? "failed" : "held_off", cut, more);
    case "own_host":
    case "private_address":
    case "act_not_in_force":
    case "address_not_covered":
    case "drive_not_a_document":
    case "body_too_large":
      return new Stopped("file_refused", cut, more);
    default:
      return new Stopped("failed", cut, more);
  }
}

export class DocumentBytes implements FileBytes {
  readonly given = null;
  private readonly state: State;
  private readonly ctx: CallContext;
  private readonly document: string;
  readonly size: number;
  private constructor(state: State, ctx: CallContext, document: string, size: number) {
    this.state = state;
    this.ctx = ctx;
    this.document = document;
    this.size = size;
  }
  static async of(state: State, ctx: CallContext, document: string): Promise<DocumentBytes> {
    const { size } = await DocumentBytes.read(state, ctx, document, 0, 1);
    return new DocumentBytes(state, ctx, document, size);
  }
  private static async read(state: State, ctx: CallContext, document: string, offset: number, length: number) {
    const got = await readForUse(state.given.safety, ctx, document as Id<string>, null, { offset, length });
    if (got.ok) return got.value;
    const event = got.code === "files_unavailable" ? "held_off" : "ended_early";
    const told = got.why === undefined ? {} : { heldFor: got.why };
    throw new Stopped(event, { why: "source", code: got.code as ForeignCode }, { owner: SAFETY, told });
  }
  async *from(offset: number): AsyncGenerator<Uint8Array> {
    for (let at = offset; at < this.size; at += DOCUMENT_PIECE) {
      yield (await DocumentBytes.read(this.state, this.ctx, this.document, at, DOCUMENT_PIECE)).bytes;
    }
  }
  async end(): Promise<void> {}
}
