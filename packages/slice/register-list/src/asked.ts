// A register's source asked, as a member's own act: how big it is, and what a file of it holds. Nothing of a file is
// kept but its sizes, and the headings and hosts by which a limit on use is known.
import { contactFinder, headingLabel } from "@civicsmith/found-jurisdictions";
import { type FileStretch, headingReads, type RegisterBytes, readStretch } from "@civicsmith/found-register-files";
import { INFORMATION_ID, transportOf } from "@civicsmith/intake-capture";
import { type AddressCode, fetchAddress, type OwnHost, readPublicAddress, type Served } from "@civicsmith/intake-fetch";
import { readForUse } from "@civicsmith/intake-file-safety";
import { heldDocuments } from "@civicsmith/intake-review";
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  type Described,
  describe,
  type FileMet,
  fileMark,
  headingsFit,
  hostOf,
  limitKnownBy,
  measuredOf,
  noteMet,
  type Sizes,
  shownTo,
} from "./described.ts";
import { FIRST_STRETCH } from "./reading.ts";
import { actRefused, type Now, noteListed, runIn, type State } from "./state.ts";
import { MEASURED } from "./tables.ts";
import { accept, coded, packageNamed, refuse, said } from "./values.ts";

const FETCH = packageNamed("intake-fetch");
const ADDRESSES = packageNamed("intake-addresses");
const SAFETY = packageNamed("intake-file-safety");
const FILES = packageNamed("found-register-files");

type FetchAnswer = Awaited<ReturnType<typeof fetchAddress>>;
type FetchRefused = Extract<FetchAnswer, { readonly ok: false }>;
type Unasked = { readonly ok: false; readonly code: C.SourceUnread | OwnHost } & OffendingItems;

// ---- why a source gave nothing ----

/** A refusal of fetch's as one here, with what it told. What was tried and what could be done next is no part: this
 *  look is no capture, and the member captures or gives the file otherwise. */
function unasked(refusal: FetchRefused): Unasked {
  if (refusal.code === "own_host") return refuse("own_host");
  const facts: RefusalFact[] = [coded("reason", refusal.code, FETCH)];
  let askAgain: Instant | null = null;
  switch (refusal.code) {
    case "browser_down":
      return refuse("source_unread", { browser: refusal.fault, facts });
    case "browser_full":
      askAgain = refusal.until;
      break;
    case "host_held":
      askAgain = refusal.until;
      facts.push(coded("why", refusal.why, FETCH));
      break;
    case "source_refused":
      askAgain = refusal.until;
      facts.push(coded("why", refusal.reason, ADDRESSES), said("status", refusal.status));
      break;
    case "source_failed":
      facts.push(coded("why", refusal.reason, ADDRESSES));
      if (refusal.status !== null) facts.push(said("status", refusal.status));
      break;
    case "redirect_refused":
      if (refusal.why === "own_host") return refuse("own_host");
      facts.push(coded("why", refusal.why, FETCH));
      break;
    case "body_too_large":
      if (refusal.statedBytes !== null) facts.push(said("size", refusal.statedBytes));
      facts.push(said("bound", refusal.limitBytes));
      break;
    default:
      break;
  }
  return refuse("source_unread", askAgain === null ? { facts } : { askAgain, facts });
}
type StretchRefused = Extract<Awaited<ReturnType<typeof readStretch>>, { readonly ok: false }>;
const unread = ({ code, size, bound }: StretchRefused): Unasked & { readonly code: C.SourceUnread } =>
  refuse("source_unread", {
    facts: [
      coded("reason", code, FILES),
      ...(size === undefined ? [] : [said("size", size)]),
      ...(bound === undefined ? [] : [said("bound", bound)]),
    ],
  });

// ---- bytes from a source, and from a document ----

/** A body that ended before its end, as it passes through the reader of files. */
class BodyBroken extends Error {
  readonly why: string;
  readonly bound: number | null;
  readonly browser: string | null;
  constructor(why: string, bound: number | null = null, browser: string | null = null) {
    super("the body broke off");
    this.why = why;
    this.bound = bound;
    this.browser = browser;
  }
}
/** The most bytes of an answer that are held, so that the reader may ask for the beginning again; and the most that are
 *  let pass, as all before a file late in an archive are. Both keep one asking within what a Worker has. */
const HELD_MAX = 16_777_216;
const PASSED_MAX = 536_870_912;
/** A body as the reader of files asks for one. */
function bytesOf({ body, observed }: Served): RegisterBytes {
  let pieces: Uint8Array[] = [];
  let held = 0;
  let passed = 0;
  let isWhole = false;
  // A size stated of a body packed for its transfer is not that of what arrives.
  const isPacked = observed.headers.some(({ name, value }) => name === "content-encoding" && value !== "identity");
  return {
    size: isPacked ? null : observed.statedBytes,
    from: async function* (offset) {
      let at = 0;
      const since = (piece: Uint8Array): Uint8Array | null => {
        const begins = at;
        at += piece.length;
        return at > offset ? piece.subarray(Math.max(0, offset - begins)) : null;
      };
      for (const piece of pieces) {
        const rest = since(piece);
        if (rest !== null) yield rest;
      }
      while (!isWhole) {
        // Past what is held the body goes on for the one reader of it; whoever comes after would miss some.
        if (at !== passed) throw new BodyBroken("body_too_large", HELD_MAX);
        const next = await body.next();
        if (!next.ok) throw new BodyBroken(next.code, null, next.code === "browser_down" ? next.fault : null);
        if (next.value === null) {
          isWhole = true;
          return;
        }
        passed += next.value.length;
        if (passed > PASSED_MAX) throw new BodyBroken("body_too_large", PASSED_MAX);
        held += next.value.length;
        if (held <= HELD_MAX) pieces.push(next.value);
        else pieces = [];
        const rest = since(next.value);
        if (rest !== null) yield rest;
      }
      if (at !== passed) throw new BodyBroken("body_too_large", HELD_MAX);
    },
  };
}

/** What came of asking an address: the answer; every address it was led by, also where nothing came of it; and the host
 *  that lets nothing through now, `null` for none. */
type Asked<T> = {
  readonly answer: { readonly ok: true; readonly value: T; readonly at: Instant } | Unread;
  readonly led: readonly string[];
  readonly held: string | null;
};
type Unread = Unasked | ({ readonly ok: false; readonly code: AddressCode } & OffendingItems);
type Looked = { readonly stretch: FileStretch; readonly hosts: readonly string[]; readonly at: Instant };

/** Asks an address and gives the answer's bytes to a reader, then lets the rest of it go. */
async function served<T>(
  state: State,
  ctx: CallContext,
  address: string,
  work: (bytes: RegisterBytes) => Promise<{ readonly ok: true; readonly value: T } | StretchRefused>,
): Promise<Asked<T>> {
  const read = readPublicAddress(address);
  if (!read.ok) return { answer: read, led: [], held: null };
  const answer = await fetchAddress(
    state.given.fetching,
    ctx,
    { address: read.value, directedBy: { directed: "none" }, signIn: null, purpose: "read" },
    // The beginning alone is taken, so the size of the whole is no bound: `PASSED_MAX` is one, of what is taken.
    {
      routes: "publisher",
      mostBytes: Number.MAX_SAFE_INTEGER,
      answerWithinMs: 30_000,
      unlessChanged: null,
      from: null,
    },
  );
  if (!answer.ok) {
    const isHeld = "until" in answer && answer.until !== null;
    const led =
      answer.code === "host_held"
        ? `https://${answer.host}/`
        : answer.code === "redirect_refused"
          ? answer.target
          : null;
    return {
      answer: unasked(answer),
      led: [read.value, ...(led === null ? [] : [led])],
      held: answer.code === "host_held" ? hostOf(String(led)) : isHeld ? hostOf(read.value) : null,
    };
  }
  if (answer.value.answer !== "served") return { answer: refuse("source_unread"), led: [read.value], held: null };
  const { body, observed } = answer.value;
  const led = [read.value, ...observed.redirects.map(({ to }) => to), observed.servedFrom];
  try {
    const looked = await work(bytesOf(answer.value));
    return { answer: looked.ok ? { ...looked, at: observed.at } : unread(looked), led, held: null };
  } catch (error) {
    if (!(error instanceof BodyBroken)) throw error;
    const facts = [coded("reason", error.why, FETCH), ...(error.bound === null ? [] : [said("bound", error.bound)])];
    return {
      answer: refuse("source_unread", error.browser === null ? { facts } : { browser: error.browser, facts }),
      led,
      held: null,
    };
  } finally {
    await body.stop();
  }
}
type FileAsked = { readonly address: string; readonly inside: string | null };
/** Reads the beginning of a file at its source. */
const begun = (
  state: State,
  ctx: CallContext,
  { address, inside }: FileAsked,
  form: C.RegisterForm | null,
  headings: readonly string[] | null,
): Promise<Asked<FileStretch>> =>
  served(state, ctx, address, (bytes) => readStretch({ bytes, inside, form, headings }, null, FIRST_STRETCH));

type HeadingsRead = {
  readonly answer: { readonly ok: true; readonly value: readonly string[] | null } | Unread;
  readonly led: readonly string[];
};
/** The headings that stand at an address of their own: the first row there, written as the rows are; `null` where they
 *  stand elsewhere. A refusal says that it is of them. */
async function headingsOf(state: State, ctx: CallContext, form: C.RegisterForm | null): Promise<HeadingsRead> {
  if (form?.as !== "delimited" || form.headings.stand !== "at_address")
    return { answer: { ok: true, value: null }, led: [] };
  const inRow = { ...form, headings: { stand: "first_row" } } as const;
  const { answer, led } = await served(state, ctx, form.headings.address, (bytes) =>
    readStretch({ bytes, inside: null, form: inRow, headings: null }, null, FIRST_STRETCH),
  );
  return {
    answer: answer.ok ? { ok: true, value: answer.value.told.headings } : ofField(answer, "headings_address"),
    led,
  };
}
/** A refusal with which of the addresses it is of. */
const ofField = (refusal: Unread, field: "file_address" | "headings_address"): Unread => ({
  ...refusal,
  facts: [...(refusal.facts ?? []), coded("field", field)],
});
const hostsAt = (addresses: readonly string[]): readonly string[] => [
  ...new Set(addresses.flatMap((one) => hostOf(one) ?? [])),
];

/** What a file's beginning tells of its size: its rows counted where it was read whole, else estimated from as many as
 *  were read, where its source states how big it is. */
// canon:8ghvb1 — Undetermined is a first-class answer
function sizesOf(stretch: FileStretch, at: Instant): Sizes {
  if (stretch.next === null)
    return {
      bytes: { figure: stretch.bytes, how: "counted", at },
      rows: { figure: stretch.rows.length, how: "counted", at },
    };
  const { size } = stretch.told;
  if (size === null) return { bytes: { figure: null, why: "not_stated" }, rows: { figure: null, why: "not_stated" } };
  const bytes: C.Figure = { figure: size, how: "stated", at };
  if (stretch.rows.length === 0) return { bytes, rows: { figure: null, why: "not_stated" } };
  const figure = Math.max(stretch.rows.length, Math.round((stretch.rows.length / stretch.bytesRead) * size));
  return { bytes, rows: { figure, how: "estimated", at } };
}

// ---- how big a register is ----

/** How long files are asked for one after another in one call. A register has up to 200, at the pace of their host;
 *  those not asked by then are first the next time. */
const ASKING_MS = 40_000;

export async function measureRun(state: State, ctx: CallContext, { register }: { readonly register: string }) {
  noteListed(state, state.now());
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const now = state.now();
    const one = describe(state, now, register);
    if (one === null || shownTo(state, now, ctx, one) === null) return refuse("register_unknown");
    if (one.listed.from === "no_longer_listed") return refuse("no_longer_listed");
    // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
    return one.access === "open" ? accept({ now, one }) : refuse("act_required");
  };
  /** Keeps what came of asking for a file: what it was met by; and, while the register still has it so, that it was
   *  asked, where it was, and its sizes where it had any. */
  const keep = (file: C.RegisterFile, form: C.RegisterForm, met: FileMet, sizes: Sizes | null, wasAsked: boolean) =>
    state.transact(ctx, (tx) => {
      const still = judge();
      if (!still.ok) return still;
      const { read, register: id } = still.value.one;
      const mark = fileMark(file, form);
      noteMet(state, tx, id, file, form, met);
      if (read?.files.some((now) => fileMark(now, read.form) === mark) !== true) return accept(true);
      const asked = state.instant();
      const sized = sizes === null ? null : JSON.stringify(sizes);
      if (wasAsked)
        runIn(
          tx,
          sql`INSERT INTO ${MEASURED} (register, file, asked, sizes) VALUES (${register}, ${mark}, ${asked}, ${sized}) ON CONFLICT (register, file) DO UPDATE SET asked = excluded.asked, sizes = coalesce(excluded.sizes, sizes)`,
        );
      return accept(true);
    });

  const first = judge();
  if (!first.ok) return first;
  const { one } = first.value;
  const files = longestUnasked(state, one).flatMap((file) =>
    file.address === null ? [] : [{ file, address: file.address, host: hostOf(file.address) ?? "" }],
  );
  const [next] = files;
  if (one.read !== null && next !== undefined) {
    const { form, columns } = one.read;
    const until = state.given.clock.now() + ASKING_MS;
    const headings = await headingsOf(state, ctx, form);
    if (!headings.answer.ok) {
      const kept = keep(next.file, form, { addresses: [], headingAddresses: headings.led, told: null }, null, false);
      return kept.ok ? asUnread(headings.answer, null) : kept;
    }
    let failed: ReturnType<typeof asUnread> | null = null;
    // The hosts that let nothing through now, and those from which something was learned before.
    const held = new Set<string>();
    const learned = new Set<string>();
    for (const { file, address, host } of files) {
      if (state.given.clock.now() > until) break;
      if (held.has(host)) continue;
      const asked = await begun(state, ctx, { address, inside: file.inside }, form, headings.answer.value);
      const told = asked.answer.ok ? asked.answer.value.told : null;
      // Of a file whose headings stand elsewhere, only its rows tell that something else was served.
      const isThat =
        asked.answer.ok &&
        headingsFit(columns, asked.answer.value.told.headings) &&
        (asked.answer.value.rows.length === 0 || asked.answer.value.rows.some((row) => "cells" in row));
      const met: FileMet = { addresses: asked.led, headingAddresses: headings.led, told };
      const sizes = asked.answer.ok && isThat ? sizesOf(asked.answer.value, asked.answer.at) : null;
      // Nothing was asked where the team's browser can't go, or its own copy keeps to the pace of the file's host.
      const wasAsked =
        asked.answer.ok ||
        !(isOf(asked.answer, ...BROWSER) || (isOf(asked.answer, "host_held") && asked.held === host));
      const kept = keep(file, form, met, sizes, wasAsked);
      if (!kept.ok) return kept;
      if (sizes !== null) {
        learned.add(host);
        continue;
      }
      if (asked.held !== null) held.add(asked.held);
      const refusal = asked.answer.ok
        ? refuse("source_unread", { facts: [coded("reason", "not_that_register")] })
        : asked.answer;
      // The pace of a host ran out after some were asked: the rest wait for the next asking, as when time runs out.
      const isLater = isPaced(refusal) && (asked.held === null ? learned.size > 0 : learned.has(asked.held));
      if (!isLater) failed ??= asUnread(refusal, (one.read?.files.length ?? 0) > 1 ? file.name : null);
      // Without the team's browser no other host can be asked either.
      if (isOf(refusal, ...BROWSER)) break;
    }
    if (failed !== null) return failed;
  }
  const last = judge();
  if (!last.ok) return last;
  const shown = shownTo(state, last.value.now, ctx, last.value.one);
  return shown === null ? refuse("register_unknown") : accept(shown);
}
const BROWSER = ["browser_down", "browser_full"] as const;
const isOf = (refusal: Unread, ...reasons: readonly string[]): boolean =>
  refusal.facts?.some(({ name, code }) => name === "reason" && code !== undefined && reasons.includes(code)) ?? false;
/** Whether nothing was asked since the team's own copy is at its pace, which says nothing of the source. */
const isPaced = (refusal: Unread): boolean => isOf(refusal, "host_held", "browser_full");
/** What the source could not be asked for, told as unread, whichever code said so, with the file's name where the register
 *  has several; what was learned of the others is kept. */
function asUnread(refusal: Unread, part: string | null) {
  const { ok: _, code, facts = [], ...why } = refusal;
  const reason = code === "source_unread" ? [] : [coded("reason", code, code === "own_host" ? FETCH : ADDRESSES)];
  return refuse("source_unread", {
    ...why,
    facts: [...reason, ...facts, ...(part === null ? [] : [said("part", part)])],
  });
}
/** A register's files, the ones never asked for first, then those asked for longest ago. */
function longestUnasked(state: State, one: Described): readonly C.RegisterFile[] {
  const { read } = one;
  if (read === null) return [];
  const measured = measuredOf(state, one);
  const asked = (file: C.RegisterFile): string => measured.get(fileMark(file, read.form))?.asked ?? "";
  return [...read.files].sort((a, b) => (asked(a) < asked(b) ? -1 : asked(a) > asked(b) ? 1 : 0));
}

// ---- a file looked at, for whoever describes a register ----

type LookAsked = {
  readonly file: { readonly address: string } | { readonly document: string };
  readonly inside: string | null;
  readonly form: C.RegisterForm | null;
};
export async function lookRun(state: State, ctx: CallContext, args: LookAsked) {
  noteListed(state, state.now());
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const { file, inside, form } = args;
  if ("document" in file) {
    const looked = await begunIn<Unread>(state, ctx, file.document, inside, form, () => headingsOf(state, ctx, form));
    return looked.ok ? accept(foundIn(state.now(), looked.value)) : looked;
  }
  const headings = await headingsOf(state, ctx, form);
  if (!headings.answer.ok) return headings.answer;
  const { answer, led } = await begun(state, ctx, { address: file.address, inside }, form, headings.answer.value);
  if (!answer.ok) return answer.code === "source_unread" ? answer : ofField(answer, "file_address");
  return accept(
    foundIn(state.now(), { stretch: answer.value, hosts: hostsAt([...led, ...headings.led]), at: answer.at }),
  );
}
/** As `lookRun`, of a document that the record holds, with no form given: so there is no address at which its headings
 *  could stand, and no way from here to ask one. */
export const lookHeldRun = async (
  state: State,
  ctx: CallContext,
  { document, inside }: { readonly document: string; readonly inside: string | null },
) => {
  noteListed(state, state.now());
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const looked = await begunIn<never>(state, ctx, document, inside, null, async () => NONE_APART);
  return looked.ok ? accept(foundIn(state.now(), looked.value)) : looked;
};

const PIECE = 1_048_576;
/** The headings a file's rows go by where they stand elsewhere, `null` where they don't; or what came of asking, `R`. */
type Apart<R extends Unread> = {
  readonly answer: Extract<HeadingsRead["answer"], { readonly ok: true }> | R;
  readonly led: readonly string[];
};
const NONE_APART: Apart<never> = { answer: { ok: true, value: null }, led: [] };
/** Reads the beginning of a document's file, its headings had by `apart` once the document is known to be readable. */
async function begunIn<R extends Unread>(
  state: State,
  ctx: CallContext,
  asked: string,
  inside: string | null,
  form: C.RegisterForm | null,
  apart: () => Promise<Apart<R>>,
) {
  const id = parseId(INFORMATION_ID, asked);
  if (!id.ok) return refuse("document_unknown");
  const document: Id<string> = id.value;
  const [held] = heldDocuments(state.given.reviewing, ctx, [document]);
  if (held === null || held === undefined) return refuse("document_unknown");
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  if (held.limitedTo !== null) return refuse("document_limited");
  const piece = (offset: number) => readForUse(state.given.safety, ctx, document, null, { offset, length: PIECE });
  const first = await piece(0);
  if (!first.ok) return unreadable(first, document);
  const headings = await apart();
  if (!headings.answer.ok) return headings.answer;
  const { size } = first.value;
  const bytes: RegisterBytes = {
    size,
    from: async function* (offset) {
      for (let at = offset; at < size; ) {
        const next = at === 0 ? first : await piece(at);
        if (!next.ok) throw new PieceRefused(next);
        yield next.value.bytes;
        at += next.value.bytes.length;
      }
    },
  };
  try {
    const read = await readStretch({ bytes, inside, form, headings: headings.answer.value }, null, FIRST_STRETCH);
    if (!read.ok) return unread(read);
    const hosts = [...hostsOf(state, ctx, document, held.address), ...hostsAt(headings.led)];
    return accept({ stretch: read.value, hosts, at: state.instant() });
  } catch (error) {
    if (error instanceof PieceRefused) return unreadable(error.refusal, document);
    throw error;
  }
}
/** The hosts a document came from: that of its address, and those each fetch of it was led to. */
function hostsOf(state: State, ctx: CallContext, document: Id<string>, address: string | null): readonly string[] {
  const fetches = transportOf(state.given.capturing, ctx, document);
  const addresses = (fetches.ok ? fetches.value : []).flatMap(({ redirects, servedFrom }) => [
    ...redirects.flatMap(({ from, to }) => [from, to]),
    servedFrom,
  ]);
  return [address ?? "", ...addresses].flatMap((one) => hostOf(one) ?? []);
}
type PieceRefusal = Extract<Awaited<ReturnType<typeof readForUse>>, { readonly ok: false }>;
/** A file that went out of use, or away, while it was read. */
class PieceRefused extends Error {
  readonly refusal: PieceRefusal;
  constructor(refusal: PieceRefusal) {
    super("the file could not be read on");
    this.refusal = refusal;
  }
}
function unreadable(
  refusal: PieceRefusal,
  document: Id<string>,
): {
  readonly ok: false;
  readonly code: "document_unknown" | "document_not_in_use" | "source_unread";
} & OffendingItems {
  if (refusal.code === "document_unknown") return refuse("document_unknown");
  if (refusal.code === "file_not_in_use")
    return refuse("document_not_in_use", {
      items: [document],
      ...(refusal.why === undefined ? {} : { heldFor: refusal.why }),
    });
  return refuse("source_unread", { facts: [coded("reason", refusal.code, SAFETY)] });
}

function foundIn(now: Now, { stretch, hosts, at }: Looked): C.RegisterFound {
  const { told } = stretch;
  const finder = contactFinder(now.view);
  const rows = stretch.rows.flatMap((row) => ("cells" in row ? [row.cells] : [])).slice(0, 200);
  return {
    inside: told.inside,
    form: told.form,
    ...sizesOf(stretch, at),
    columns: told.headings.map((heading, i) => ({
      heading,
      reads:
        headingReads(now.view, heading) ??
        cellsRead(
          finder,
          heading,
          rows.map((cells) => cells[i] ?? ""),
        ),
    })),
    useLimit: limitKnownBy(now, hosts, [told.headings]),
    readsStreets: finder.readsStreets,
  };
}
/** What a column's first cells read as: a contact, where most of those that hold anything hold one of that kind, by
 *  themselves or with the column's heading before them. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
function cellsRead(
  finder: ReturnType<typeof contactFinder>,
  heading: string,
  cells: readonly string[],
): "address" | "phone" | null {
  const label = headingLabel(heading);
  const filled = cells.filter((cell) => cell.trim() !== "");
  const holding = (is: "phone" | "street_address"): number =>
    filled.filter((cell) =>
      [cell, label + cell].some((text, i) =>
        finder.in(text).some((place) => place.is === is && place.from >= (i === 0 ? 0 : label.length)),
      ),
    ).length;
  if (holding("street_address") * 2 > filled.length) return "address";
  return holding("phone") * 2 > filled.length ? "phone" : null;
}
