// A register's source asked, as a member's own act: how big it is, and what a file of it holds. Nothing of a file is
// kept but its sizes, its headings and the hosts its address led to.
import { contactFinder } from "@civicsmith/found-jurisdictions";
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
  fileMark,
  hostOf,
  limitKnownBy,
  measuredOf,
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
const unread = ({ code, size, bound }: StretchRefused): Unasked =>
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
  constructor(why: string) {
    super("the body broke off");
    this.why = why;
  }
}
/** A body as the reader of files asks for one. What came is held while it is read, since the reader may ask for the
 *  beginning again; little of a large file is. */
function bytesOf({ body, observed }: Served): RegisterBytes {
  const pieces: Uint8Array[] = [];
  let isWhole = false;
  // A size stated of a body packed for its transfer is not that of what arrives.
  const isPacked = observed.headers.some(({ name, value }) => name === "content-encoding" && value !== "identity");
  return {
    size: isPacked ? null : observed.statedBytes,
    from: async function* (offset) {
      let at = 0;
      for (let i = 0; ; i += 1) {
        if (i === pieces.length) {
          if (isWhole) return;
          const next = await body.next();
          if (!next.ok) throw new BodyBroken(next.code);
          if (next.value === null) {
            isWhole = true;
            return;
          }
          pieces.push(next.value);
        }
        const piece = pieces[i] as Uint8Array;
        if (at + piece.length > offset) yield piece.subarray(Math.max(0, offset - at));
        at += piece.length;
      }
    },
  };
}

type Looked = { readonly stretch: FileStretch; readonly hosts: readonly string[]; readonly at: Instant };

/** Asks an address and gives the answer's bytes to a reader, then lets the rest of it go. */
async function served<T>(
  state: State,
  ctx: CallContext,
  address: string,
  work: (bytes: RegisterBytes) => Promise<T>,
): Promise<
  | { readonly ok: true; readonly value: T; readonly hosts: readonly string[]; readonly at: Instant }
  | Unasked
  | { readonly ok: false; readonly code: AddressCode }
> {
  const read = readPublicAddress(address);
  if (!read.ok) return read;
  const answer = await fetchAddress(
    state.given.fetching,
    ctx,
    { address: read.value, directedBy: { directed: "none" }, signIn: null, purpose: "read" },
    // The beginning alone is taken, so the size of the whole is no bound.
    {
      routes: "publisher",
      mostBytes: Number.MAX_SAFE_INTEGER,
      answerWithinMs: 30_000,
      unlessChanged: null,
      from: null,
    },
  );
  if (!answer.ok) return unasked(answer);
  if (answer.value.answer !== "served") return refuse("source_unread");
  const { body, observed } = answer.value;
  try {
    const hosts = [read.value, ...observed.redirects.map(({ to }) => to), observed.servedFrom].flatMap(
      (one) => hostOf(one) ?? [],
    );
    return { ok: true, value: await work(bytesOf(answer.value)), hosts: [...new Set(hosts)], at: observed.at };
  } catch (error) {
    if (!(error instanceof BodyBroken)) throw error;
    return refuse("source_unread", { facts: [coded("reason", error.why, FETCH)] });
  } finally {
    await body.stop();
  }
}
/** Reads the beginning of a file at its source, its headings first where they stand at an address of their own. */
async function begun(
  state: State,
  ctx: CallContext,
  file: { readonly address: string; readonly inside: string | null },
  form: C.RegisterForm | null,
) {
  const headings = await headingsOf(state, ctx, form);
  if (!headings.ok) return headings;
  const answer = await served(state, ctx, file.address, (bytes) =>
    readStretch({ bytes, inside: file.inside, form, headings: headings.value }, null, FIRST_STRETCH),
  );
  if (!answer.ok) return answer;
  if (!answer.value.ok) return unread(answer.value);
  const looked: Looked = {
    stretch: answer.value.value,
    hosts: [...answer.hosts, ...headings.hosts],
    at: answer.at,
  };
  return accept(looked);
}
/** The headings that stand at an address of their own: the first row there, written as the rows are. */
async function headingsOf(state: State, ctx: CallContext, form: C.RegisterForm | null) {
  if (form?.as !== "delimited" || form.headings.stand !== "at_address")
    return { ok: true, value: null, hosts: [] as readonly string[] } as const;
  const inRow = { ...form, headings: { stand: "first_row" } } as const;
  const answer = await served(state, ctx, form.headings.address, (bytes) =>
    readStretch({ bytes, inside: null, form: inRow, headings: null }, null, FIRST_STRETCH),
  );
  if (!answer.ok) return answer;
  if (!answer.value.ok) return unread(answer.value);
  return { ok: true, value: answer.value.value.told.headings, hosts: answer.hosts } as const;
}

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

type FileRefused = { readonly ok: false; readonly code: string } & OffendingItems;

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
  const first = judge();
  if (!first.ok) return first;
  const { one } = first.value;
  const until = state.given.clock.now() + ASKING_MS;
  let hasLearned = false;
  let failed: { readonly refusal: FileRefused; readonly part: string } | null = null;
  for (const file of longestUnasked(state, one)) {
    if (state.given.clock.now() > until) break;
    if (file.address === null || one.read === null) continue;
    const answer = await begun(state, ctx, { address: file.address, inside: file.inside }, one.read.form);
    if (!answer.ok) {
      // The pace of a host ran out after some were asked: the rest wait for the next asking, as when time runs out.
      if (hasLearned && failed === null && isPaced(answer)) break;
      failed ??= { refusal: answer, part: file.name };
      // A host that lets nothing through now would answer the rest alike.
      if ("askAgain" in answer || "browser" in answer) break;
      continue;
    }
    const { stretch, hosts, at } = answer.value;
    const mark = fileMark(file, one.read.form);
    const kept = state.transact(ctx, (tx) => {
      const still = judge();
      if (!still.ok) return still;
      const { read } = still.value.one;
      if (read?.files.some((now) => fileMark(now, read.form) === mark) === true)
        runIn(
          tx,
          sql`INSERT INTO ${MEASURED} (register, file, sizes, hosts, headings, at) VALUES (${register}, ${mark}, ${JSON.stringify(sizesOf(stretch, at))}, ${JSON.stringify(hosts)}, ${JSON.stringify(stretch.told.headings)}, ${at}) ON CONFLICT (register, file) DO UPDATE SET sizes = excluded.sizes, hosts = excluded.hosts, headings = excluded.headings, at = excluded.at`,
        );
      return accept(true);
    });
    if (!kept.ok) return kept;
    hasLearned = true;
  }
  if (failed !== null) return withPart(failed.refusal, failed.part, one);
  const last = judge();
  if (!last.ok) return last;
  const shown = shownTo(state, last.value.now, ctx, last.value.one);
  return shown === null ? refuse("register_unknown") : accept(shown);
}
/** Whether nothing was asked since the team's own copy is at its pace, which says nothing of the source. */
const isPaced = (refusal: FileRefused): boolean =>
  refusal.facts?.some(({ name, code }) => name === "reason" && (code === "host_held" || code === "browser_full")) ??
  false;
/** The refusal of one file. What its source could not be asked for is told as unread, whichever code said so, with the
 *  file's name where the register has several; what was learned of the others is kept. */
function withPart(refusal: FileRefused, part: string, one: Described) {
  const { ok: _, code, facts = [], ...why } = refusal;
  return refuse("source_unread", {
    ...why,
    facts: [
      ...(facts.length > 0 ? facts : [coded("reason", code, code === "own_host" ? FETCH : ADDRESSES)]),
      ...((one.read?.files.length ?? 0) > 1 ? [said("part", part)] : []),
    ],
  });
}
/** A register's files, the ones never asked for first, then those asked for longest ago. */
function longestUnasked(state: State, one: Described): readonly C.RegisterFile[] {
  const { read } = one;
  if (read === null) return [];
  const measured = measuredOf(state, one);
  const asked = (file: C.RegisterFile): string => measured.get(fileMark(file, read.form))?.at ?? "";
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
  const looked =
    "address" in file
      ? await begun(state, ctx, { address: file.address, inside }, form)
      : await begunIn(state, ctx, file.document, inside, form);
  return looked.ok ? accept(foundIn(state.now(), looked.value)) : looked;
}

const PIECE = 1_048_576;
/** Reads the beginning of a document's file. */
async function begunIn(
  state: State,
  ctx: CallContext,
  asked: string,
  inside: string | null,
  form: C.RegisterForm | null,
) {
  const id = parseId(INFORMATION_ID, asked);
  if (!id.ok) return refuse("document_unknown");
  const document: Id<string> = id.value;
  const [held] = heldDocuments(state.given.reviewing, ctx, [document]);
  if (held === null || held === undefined) return refuse("document_unknown");
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  if (held.limitedTo !== null) return refuse("document_limited");
  const piece = (offset: number) => readForUse(state.given.safety, ctx, document, null, { offset, length: PIECE });
  const first = await piece(0);
  if (!first.ok) return unreadable(first, document);
  const headings = await headingsOf(state, ctx, form);
  if (!headings.ok) return headings;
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
    const read = await readStretch({ bytes, inside, form, headings: headings.value }, null, FIRST_STRETCH);
    if (!read.ok) return unread(read);
    const hosts = [...hostsOf(state, ctx, document, held.address), ...headings.hosts];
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
          rows.map((cells) => cells[i] ?? ""),
        ),
    })),
    useLimit: limitKnownBy(now, hosts, told.headings),
    readsStreets: finder.readsStreets,
  };
}
/** What a column's first cells read as: a contact, where most of those that hold anything hold one of that kind. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
function cellsRead(finder: ReturnType<typeof contactFinder>, cells: readonly string[]): "address" | "phone" | null {
  const filled = cells.filter((cell) => cell.trim() !== "");
  const holding = (is: "phone" | "street_address"): number =>
    filled.filter((cell) => finder.in(cell).some((place) => place.is === is)).length;
  if (holding("street_address") * 2 > filled.length) return "address";
  return holding("phone") * 2 > filled.length ? "phone" : null;
}
