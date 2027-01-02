// How a request over HTTP becomes a call of ops or a file, and how the answer is told. The door knows no op but the
// ones that open and end a session, whose secret it keeps from the page.
import { openOriginal, safeCopyBytes } from "@civicsmith/intake-file-safety";
import { joinSourceSignIn } from "@civicsmith/intake-member-sign-ins";
import { safeViewBytes, waitingViewBytes } from "@civicsmith/intake-safe-views";
import {
  type CredentialUnknown,
  type ResolveCode,
  resetPassword,
  signIn,
  signOut,
} from "@civicsmith/kernel-credentials";
import { canonicalJson, type Id, type JsonValue, type Outcome, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { admitCaller, type BrowserHint, type CallContext, describeOp, offered } from "@civicsmith/kernel-ops";
import { writeCompleteEdition } from "@civicsmith/slice-case-document";
import { importedDocument } from "@civicsmith/slice-import";
import {
  openPublic,
  type PublicFile,
  type PublicRefusal,
  readPublicPath,
  writeFeed,
} from "@civicsmith/slice-public-read";
import { pictureOf, readCopy } from "@civicsmith/slice-renditions";
import {
  beginRestoration,
  checkPage,
  checkSourcePage,
  completeRestoration,
  filesWanted,
  firstInChoices,
  giveFile,
  givePart,
  judgeCopy,
  letFirstIn,
  letInNotices,
  readCopy as readRestoredCopy,
  restorationLog,
  restorationProgress,
  restorationUnderway,
  writePage,
  writeSourcePage,
} from "@civicsmith/slice-restore";
import type { FileAskedOf, PlaneCode, Release, Told } from "../contract.ts";
import type { Instance } from "./compose.ts";
import { openLawyersFile, openMyLawyersFile } from "./lawyers-file.ts";
import { FILE_KINDS, PATHS } from "./paths.ts";
import { withAnswer } from "./telling.ts";

/** The headers the entry puts what only the platform knows under, having taken away any the request brought. */
export const FROM = { source: "civicsmith-source", country: "civicsmith-country" } as const;

/** The header beside a published file that names each case of which something later may be missing here. */
const LATER_MISSING = "civicsmith-later-missing";

const MIB = 1024 * 1024;
/** The largest body: a file's range of 8 MiB written as text, with room beside it; and the largest line before a file's
 *  bytes. */
const [MOST_BODY, MOST_ASKED] = [16 * MIB, MIB];
/** The most that is read before it is known who asks, and all that is read of anybody the team did not let in, but for
 *  a file given with an act that is open to them, such as a knock, whose own bound is 8 MiB. */
const [MOST_UNKNOWN, MOST_GIVEN] = [MIB / 4, 8 * MIB];
const FRAMED = "application/x-civicsmith-ask";
/** How much of a stored file is read at once: what the platform holds in memory for one reader. */
const PIECE = 4 * 1024 * 1024;

const nameOf = (op: Parameters<typeof describeOp>[0]): string => describeOp(op).name;
const [SIGN_IN, SIGN_OUT] = [nameOf(signIn), nameOf(signOut)];
/** The calls that a browser's mark goes with, whatever the page says of one. */
// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
const TAKES_MARK: ReadonlySet<unknown> = new Set([SIGN_IN, nameOf(resetPassword)]);

/** The calls of the package that puts a copy back, the only ones answered meanwhile. */
const PUTTING_BACK: ReadonlySet<unknown> = new Set(
  [
    readRestoredCopy,
    beginRestoration,
    givePart,
    checkPage,
    checkSourcePage,
    giveFile,
    filesWanted,
    judgeCopy,
    writePage,
    writeSourcePage,
    completeRestoration,
    restorationProgress,
    firstInChoices,
    letFirstIn,
    letInNotices,
    restorationLog,
  ].map((op) => nameOf(op)),
);

// ---- answers ----

/** What every answer carries: nothing between keeps it, no page elsewhere is told where a reader came from, and nothing
 *  given as a file runs. */
const GUARDS = {
  "cache-control": "no-store",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "content-security-policy": "default-src 'none'; sandbox",
  "cross-origin-resource-policy": "same-origin",
} as const;

/** What a page that Civicsmith wrote itself carries in their place: its own style stands in it, and nothing else may. */
const WRITTEN_HERE = {
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
} as const;
/** What a file carries whose digest is told apart from it: nothing between may press it together or write into it. */
const UNCHANGED = { "cache-control": "no-store, no-transform" } as const;
const HTML = "text/html; charset=utf-8";

const STATUS: Readonly<Partial<Record<PlaneCode | PublicRefusal, number>>> = {
  request_malformed: 400,
  origin_refused: 403,
  path_unknown: 404,
  page_undrawn: 404,
  request_too_large: 413,
  failed: 500,
  being_put_back: 503,
  not_started: 503,
  file_deleted: 410,
  files_unavailable: 503,
  program_unavailable: 503,
};

/** Answers as JSON. What an op answers holds no bytes and no undefined, so it is written as it is. */
export const told = (said: Told, status = 200, headers: Readonly<Record<string, string>> = {}): Response =>
  new Response(JSON.stringify(said), {
    status,
    headers: { ...GUARDS, "content-type": "application/json; charset=utf-8", ...headers },
  });

export const refused = (code: PlaneCode): Response => told({ ok: false, code } as Told, STATUS[code] ?? 400);

/** A file's bytes as they are read: a read that fails ends the answer in an error, never short. */
function streamOf(bytes: AsyncIterable<Uint8Array>): ReadableStream<Uint8Array> {
  const pieces = bytes[Symbol.asyncIterator]();
  return new ReadableStream<Uint8Array>({
    async pull(to) {
      const { done, value } = await pieces.next();
      if (done === true) to.close();
      else to.enqueue(value);
    },
    async cancel() {
      await pieces.return?.();
    },
  });
}

/** The platform's stream of a length stated beforehand, which no library of types this package compiles by names. */
declare const FixedLengthStream: new (size: number) => TransformStream<Uint8Array, Uint8Array>;

type Opened = {
  /** Whether it is a page that Civicsmith wrote itself. */
  readonly writtenHere?: true;
  /** Whether it has to arrive byte for byte as it leaves here. */
  readonly unchanged?: true;
  readonly bytes: AsyncIterable<Uint8Array>;
  readonly size: number | null;
  readonly mediaType: string;
  readonly saveAs: string | null;
};

function fileAnswer({ bytes, size, mediaType, saveAs }: Opened, headers: Readonly<Record<string, string>>): Response {
  const named = saveAs === null ? "inline" : `attachment; filename*=UTF-8''${encodeURIComponent(saveAs)}`;
  // The platform tells a reader the length only of a stream made to be of one, and drops a header that says it.
  const body = size === null ? streamOf(bytes) : streamOf(bytes).pipeThrough(new FixedLengthStream(size));
  return new Response(body, {
    headers: { ...GUARDS, "content-type": mediaType, "content-disposition": named, ...headers },
  });
}

/** Reads a file by ranges, piece after piece, having read the first already, which gave its size. */
async function* rest(
  first: Uint8Array,
  size: number,
  read: (offset: number, length: number) => Promise<Uint8Array | null>,
): AsyncGenerator<Uint8Array> {
  for (let [piece, offset] = [first, 0]; ; ) {
    if (piece.length > 0) yield piece;
    offset += piece.length;
    if (offset >= size) return;
    const next = await read(offset, Math.min(PIECE, size - offset));
    // An error rather than an end: whoever saves the file must not take a part for the whole.
    if (next === null || next.length === 0) throw new Error("app/plane: a file could no longer be read");
    piece = next;
  }
}

// ---- who is asking ----

const COOKIE = "__Host-civicsmith";
/** What the browser holds to be known by at a later sign-in (`kernel/credentials`' `BrowserMark`), for as long as a
 *  browser keeps a cookie. Kept from the page as the session is, and sent on with a sign-in and a reset link
 *  alone. */
const BROWSER_COOKIE = "__Host-civicsmith-browser";
const DAY = 86_400;
const cookieOf = (session: string, more = "", name = COOKIE): string =>
  `${name}=${session}; Path=/; Secure; HttpOnly; SameSite=Strict${more}`;
const CLEARED = { "set-cookie": cookieOf("", "; Max-Age=0") };

const cookieIn = (headers: Headers, name: string): string | undefined =>
  (headers.get("cookie") ?? "")
    .split(/;\s*/u)
    .find((one) => one.startsWith(`${name}=`))
    ?.slice(name.length + 1);

/** The credential a request presents, and whether a browser sent it by itself. */
function presented(headers: Headers): { readonly credential: string | undefined; readonly byCookie: boolean } {
  const bearer = /^Bearer (\S+)$/iu.exec(headers.get("authorization") ?? "")?.[1];
  if (bearer !== undefined) return { credential: bearer, byCookie: false };
  const credential = cookieIn(headers, COOKIE);
  return credential === undefined || credential === ""
    ? { credential: undefined, byCookie: false }
    : { credential, byCookie: true };
}

/** Whether a page of another site sent the request with the member's session. A browser names the page's origin in every
 *  request but a plain read, and the cookie's own rule stops the rest. */
const fromElsewhere = (request: Request): boolean => {
  const origin = request.headers.get("origin");
  return origin !== null && origin !== new URL(request.url).origin && presented(request.headers).byCookie;
};

const UNKNOWN_SESSION: ReadonlySet<string> = new Set<ResolveCode>([
  "credential_unknown" satisfies CredentialUnknown,
  "credential_malformed",
  "credential_expired",
  "credential_revoked",
]);

/** What of the refusals of other packages is counted with the attempts to get in, by how each is counted: a key or an
 *  invitation that is none, a request over a limit, and a hand-over from a browser that was not taken. */
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
const COUNTED: Readonly<Record<string, "credential" | "rate" | "handover">> = {
  invitation_unusable: "credential",
  issued_key_unusable: "credential",
  daily_cap_reached: "rate",
  bound_reached_sender: "rate",
  bound_reached_all: "rate",
  hand_over_absent: "handover",
};

const passes = (milliseconds: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, milliseconds));

/** Counts one more request with no credential, or with one that is none, and holds it back as long as its address is to
 *  wait. */
async function waits({ strangers }: Instance, headers: Headers): Promise<void> {
  const wait = strangers.counts(headers.get(FROM.source) ?? "");
  if (wait > 0) await passes(wait);
}

/** Counts a refusal at the door with the attempts to get in. A member's own session that ran out is none. */
function count({ counted }: Instance, code: string, headers: Headers): void {
  const byBearer = UNKNOWN_SESSION.has(code) && !presented(headers).byCookie;
  const kind = byBearer ? "credential" : Object.hasOwn(COUNTED, code) ? COUNTED[code] : undefined;
  if (kind !== undefined) counted(kind, headers.get(FROM.country));
}

/** What clears the session's cookie, where a refusal says that it stands for nothing any more. */
const clearing = (code: string, headers: Headers): Readonly<Record<string, string>> =>
  UNKNOWN_SESSION.has(code) && presented(headers).byCookie ? CLEARED : {};

/** Answers a refusal that is not this package's own, once it is counted, and where its credential is none has waited. */
async function turnedAway(
  instance: Instance,
  said: { readonly ok: false; readonly code: string },
  headers: Headers,
): Promise<Response> {
  count(instance, said.code, headers);
  await instance.settlesAttempts();
  if (UNKNOWN_SESSION.has(said.code)) await waits(instance, headers);
  return told(said as Told, 200, clearing(said.code, headers));
}

// ---- what is asked ----

type Loose = { readonly [key: string]: unknown };
const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function parsed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function joined(pieces: readonly Uint8Array[], size: number): Uint8Array {
  const whole = new Uint8Array(size);
  let at = 0;
  for (const piece of pieces) {
    whole.set(piece, at);
    at += piece.length;
  }
  return whole;
}

/** Reads a request's body, held to its bound as it arrives, since a length stated proves nothing. Past `MOST_UNKNOWN`
 *  nothing more is read until `most` has said, of what came so far, how much may come in all. */
async function bodyOf(
  request: Request,
  most: (begun: Uint8Array) => Promise<Outcome<number, string>>,
): Promise<Outcome<Uint8Array, string>> {
  const pieces: Uint8Array[] = [];
  let [size, bound, isJudged] = [0, MOST_UNKNOWN, false];
  for await (const piece of (request.body ?? []) as AsyncIterable<Uint8Array>) {
    size += piece.length;
    pieces.push(piece);
    if (size > bound && !isJudged) {
      const said = await most(joined(pieces, size));
      if (!said.ok) return said;
      [bound, isJudged] = [said.value, true];
    }
    if (size > bound) return { ok: false, code: "request_too_large" };
  }
  return { ok: true, value: joined(pieces, size) };
}

/** Puts a file's bytes among the arguments at the place named, whose every step but the last must be there already. */
function placed(args: unknown, at: unknown, bytes: Uint8Array): boolean {
  if (!Array.isArray(at) || at.length === 0 || !at.every((step) => typeof step === "string")) return false;
  const [last, ...steps] = [...at].reverse() as [string, ...string[]];
  const held = steps
    .reverse()
    .reduce<unknown>((from, step) => (isObject(from) && Object.hasOwn(from, step) ? from[step] : undefined), args);
  if (!isObject(held) || last === "__proto__") return false;
  Object.assign(held, { [last]: bytes });
  return true;
}

/** How large a body may be, of which `begun` has come: the largest from anybody the team let in; and from a stranger the
 *  least, unless it gives a file with an act open to strangers. A credential that is none any more is refused as it is. */
async function mostOf(
  { ops }: Instance,
  { headers }: Request,
  begun: Uint8Array,
  isFramed: boolean,
): Promise<Outcome<number, string>> {
  const ctx = await admitCaller(ops, presented(headers).credential);
  if (!ctx.ok) return ctx;
  if (ctx.value.class !== "stranger") return { ok: true, value: MOST_BODY };
  const line = isFramed ? begun.indexOf(10) : -1;
  if (line < 0 || line > MOST_UNKNOWN) return { ok: true, value: MOST_UNKNOWN };
  const asked = parsed(new TextDecoder().decode(begun.subarray(0, line)));
  const isOpen = isObject(asked) && offered(ops, ctx.value).some(({ name }) => name === asked.op);
  return { ok: true, value: isOpen ? line + 1 + MOST_GIVEN : MOST_UNKNOWN };
}

/** Holds a request back for a moment, before anything of it is read, where its address keeps asking with no credential,
 *  or one that is none, which is then refused here; and returns `null` where the request goes on. A member's own waits
 *  for nobody, and is judged here only where its address keeps asking: elsewhere the refusal of one that is none counts
 *  it. */
async function slowed(instance: Instance, { headers }: Request): Promise<Response | null> {
  const { credential } = presented(headers);
  if (credential === undefined) await waits(instance, headers);
  else if (instance.strangers.isRepeating(headers.get(FROM.source) ?? "")) {
    const ctx = await admitCaller(instance.ops, credential);
    if (!ctx.ok) return turnedAway(instance, ctx, headers);
  }
  return null;
}

/** Reads what is asked: JSON, or a line of it and a file's bytes. */
async function askedOf(instance: Instance, request: Request): Promise<Outcome<Loose, string>> {
  const malformed = { ok: false, code: "request_malformed" } as const;
  if (request.method !== "POST") return malformed;
  const type = (request.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase();
  if (type !== "application/json" && type !== FRAMED) return malformed;
  const read = await bodyOf(request, (begun) => mostOf(instance, request, begun, type === FRAMED));
  if (!read.ok) return read;
  const body = read.value;
  const line = type === FRAMED ? body.indexOf(10) : body.length;
  if (line < 0) return malformed;
  if (type === FRAMED && line > MOST_ASKED) return { ok: false, code: "request_too_large" };
  const asked = parsed(new TextDecoder().decode(body.subarray(0, line)));
  if (!isObject(asked)) return malformed;
  if (type === FRAMED && !placed(asked.args, asked.bytesAt, body.slice(line + 1))) return malformed;
  return { ok: true, value: asked };
}

/** Answers a request whose body was not taken: by this package's own code, or by the one its credential is refused with. */
const unread = async (instance: Instance, { headers }: Request, code: string): Promise<Response> =>
  code === "request_malformed" || code === "request_too_large"
    ? refused(code)
    : turnedAway(instance, { ok: false, code }, headers);

// ---- the ops ----

const HINTS = ["sec-ch-ua", "sec-ch-ua-mobile", "sec-ch-ua-platform"] as const satisfies readonly BrowserHint["name"][];

/** Calls an op, and keeps the session's secret in the cookie alone. */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
async function ask(instance: Instance, request: Request, asked: Loose): Promise<Response> {
  const { headers } = request;
  const from = (name: string) => headers.get(name) ?? undefined;
  const { credential } = presented(headers);
  const takesMark = TAKES_MARK.has(asked.op) && isObject(asked.args);
  const call = {
    op: asked.op,
    args: takesMark ? { ...(asked.args as Loose), browser: cookieIn(headers, BROWSER_COOKIE) } : asked.args,
    dryRun: asked.dryRun,
    target: asked.target,
    password: asked.password,
    credential,
    source: from(FROM.source),
    country: from(FROM.country),
    browser: from("user-agent"),
    browserHints: Object.fromEntries(HINTS.flatMap((name) => (headers.has(name) ? [[name, headers.get(name)]] : []))),
  };
  const said = await withAnswer(asked.tellsSource, () => instance.answers(call));
  if (!said.ok) return turnedAway(instance, said, headers);
  if (asked.dryRun === true) return told(said);
  if (asked.op === SIGN_OUT) return told(said, 200, CLEARED);
  if (asked.op !== SIGN_IN) return told(said);
  const { written, ...receipt } = said.value as { readonly written: Loose };
  const { session, browser, ...issued } = written;
  const answered = told({ ok: true, value: { ...receipt, written: issued } as JsonValue });
  // On a member's own computer the session outlives a closed browser, for as long as any may last; on a shared one it
  // goes with it.
  // canon:cagrsg — Your team's page
  const lasts = issued.computer === "own" ? `; Max-Age=${30 * DAY}` : "";
  answered.headers.append("set-cookie", cookieOf(String(session), lasts));
  answered.headers.append("set-cookie", cookieOf(String(browser), `; Max-Age=${400 * DAY}`, BROWSER_COOKIE));
  return answered;
}

/** Makes the call's context for what is no op, and answers by it. */
async function admitted(
  instance: Instance,
  request: Request,
  answer: (ctx: CallContext) => Promise<Response>,
): Promise<Response> {
  const ctx = await admitCaller(instance.ops, presented(request.headers).credential);
  return ctx.ok ? answer(ctx.value) : turnedAway(instance, ctx, request.headers);
}

// ---- files for a member ----

type Files = {
  readonly [Kind in keyof FileAskedOf]: (
    instance: Instance,
    ctx: CallContext,
    asked: FileAskedOf[Kind],
  ) => Promise<Outcome<Opened, string, object>>;
};

type Derived = Outcome<
  { readonly bytes: AsyncIterable<Uint8Array>; readonly size: number; readonly mediaType: string },
  string,
  object
>;
const shown = async (made: Promise<Derived>): Promise<Outcome<Opened, string, object>> => {
  const file = await made;
  return file.ok ? { ok: true, value: { ...file.value, saveAs: null } } : file;
};

const FILES: Files = {
  original: async ({ safety }, ctx, { document, file, confirmed }) => {
    const opened = await openOriginal(safety, ctx, { document, file }, confirmed);
    if (!opened.ok) return opened;
    const { bytes, size, name, digest } = opened.value;
    return { ok: true, value: { bytes, size, mediaType: "application/octet-stream", saveAs: name ?? digest } };
  },
  safe_view: ({ views }, ctx, { document, file }) => shown(safeViewBytes(views, ctx, { document, file })),
  safe_copy: ({ safety }, ctx, { document, file }) => shown(safeCopyBytes(safety, ctx, { document, file })),
  waiting_view: ({ views }, ctx, { item }) => shown(waitingViewBytes(views, ctx, item as Id<string>)),
  picture: async ({ renditions }, ctx, { document, place }) => {
    const made = await pictureOf(renditions, ctx, document as Id<string>, place);
    if (!made.ok) return made;
    const { file, shown: of } = made.value;
    return {
      ok: true,
      value: {
        bytes: rest(file, file.length, async () => null),
        size: file.length,
        mediaType: of.mediaType,
        saveAs: null,
      },
    };
  },
  copy: async ({ renditions }, ctx, { document, copy }) => {
    const read = (offset: number, length: number) =>
      readCopy(renditions, ctx, document as Id<string>, copy as Sha256Hex, { offset, length });
    const first = await read(0, PIECE);
    if (!first.ok) return first;
    const { bytes, size } = first.value;
    const more = async (offset: number, length: number) => {
      const next = await read(offset, length);
      return next.ok ? next.value.bytes : null;
    };
    return {
      ok: true,
      value: { bytes: rest(bytes, size, more), size, mediaType: "application/octet-stream", saveAs: copy },
    };
  },
  // canon:hps4gm — No case file is "import-only": it always carries the complete edition
  imported_edition: async ({ importing }, ctx, at) => {
    const read = await importedDocument(importing, ctx, at);
    if (!read.ok) return read;
    const { document, sha256, manifest } = read.value;
    const page = new TextEncoder().encode(writeCompleteEdition(document, sha256, manifest.keys, manifest.displayName));
    const bytes = rest(page, page.length, async () => null);
    return { ok: true, value: { bytes, size: page.length, mediaType: HTML, saveAs: null, writtenHere: true } };
  },
  lawyers_file: ({ lawyers }, ctx, asked) => openLawyersFile(lawyers, ctx, asked),
  my_lawyers_file: ({ lawyers }, ctx, asked) => openMyLawyersFile(lawyers, ctx, asked),
};

const isText = (value: unknown): boolean => typeof value === "string";
const isTextOrNull = (value: unknown): boolean => value === null || isText(value);
const isCounted = (value: unknown): boolean => Number.isSafeInteger(value) && Number(value) >= 1;
const WARNINGS: readonly unknown[] = ["own_device", "macros_off"] satisfies FileAskedOf["original"]["confirmed"];

/** What each field a kind of file is asked by must be. A place is judged by the package that reads it. */
const FIELDS: {
  readonly [Kind in keyof FileAskedOf]: Readonly<Record<keyof FileAskedOf[Kind], (value: unknown) => boolean>>;
} = {
  original: {
    document: isText,
    file: isTextOrNull,
    confirmed: (value) => Array.isArray(value) && value.every((one) => WARNINGS.includes(one)),
  },
  safe_view: { document: isText, file: isTextOrNull },
  safe_copy: { document: isText, file: isTextOrNull },
  waiting_view: { item: isText },
  picture: { document: isText, place: (value) => value !== undefined },
  copy: { document: isText, copy: isText },
  imported_edition: { imported: isText, edition: isCounted },
  lawyers_file: { taking: isText, part: isCounted },
  my_lawyers_file: { file: isText, part: isCounted },
};

const isAsked = (kind: keyof FileAskedOf, asked: unknown): boolean =>
  isObject(asked) && Object.entries(FIELDS[kind]).every(([field, isSound]) => isSound(asked[field]));

async function file(instance: Instance, request: Request, url: URL): Promise<Response> {
  const kind = url.pathname.slice(PATHS.files.length + 1);
  const asked = parsed(url.searchParams.get("asked") ?? "");
  if (!FILE_KINDS.some((one) => one === kind)) return refused("path_unknown");
  if (request.method !== "GET" || !isAsked(kind as keyof FileAskedOf, asked)) return refused("request_malformed");
  // canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
  // A browser that doesn't say where it will show the page is not given it.
  if (kind === "imported_edition" && request.headers.get("sec-fetch-dest") !== "iframe")
    return refused("request_malformed");
  const open = FILES[kind as keyof FileAskedOf] as Files["original"];
  return admitted(instance, request, async (ctx) => {
    const opened = await open(instance, ctx, asked as never);
    if (!opened.ok) return told(opened as Told);
    const { writtenHere, unchanged } = opened.value;
    return fileAnswer(opened.value, { ...(writtenHere && WRITTEN_HERE), ...(unchanged && UNCHANGED) });
  });
}

// ---- the public ----

/** The cases a published file is of, of which something later may be missing here, said beside its bytes. */
// canon:krb8v7 — A published case is revised only as a new edition
const lacking = ({ laterMissing }: Pick<PublicFile, "laterMissing">): Readonly<Record<string, string>> =>
  laterMissing.length === 0 ? {} : { [LATER_MISSING]: laterMissing.join(", ") };

/** A published file, read by ranges, each of which asks again whether it was deleted by then. */
export async function publicFile(file: PublicFile, headers: Readonly<Record<string, string>>): Promise<Response> {
  const read = (offset: number, length: number) => file.read({ offset, length });
  const first =
    file.size === 0 ? { ok: true as const, value: new Uint8Array() } : await read(0, Math.min(PIECE, file.size));
  if (!first.ok) return told(first as Told, STATUS[first.code as PublicRefusal] ?? 404);
  const more = async (offset: number, length: number) => {
    const next = await read(offset, length);
    return next.ok ? next.value : null;
  };
  const [size, inPage] = [file.size, file.show === "in_page"];
  const mediaType = inPage ? file.media : "application/octet-stream";
  return fileAnswer(
    { bytes: rest(first.value, size, more), size, mediaType, saveAs: inPage ? null : file.name },
    { ...headers, ...(inPage && file.media === HTML && WRITTEN_HERE), ...lacking(file) },
  );
}

/** Answers what is published, to anyone, or `null` for an address that is none of the public's. */
// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
async function published(
  { publicRead }: Instance,
  request: Request,
  url: URL,
  release: Release,
): Promise<Response | null> {
  const asked = readPublicPath(url.pathname + url.search);
  if (!asked.ok) return null;
  if (request.method !== "GET" && request.method !== "HEAD") return refused("request_malformed");
  const { target, form } = asked.value;
  const holds = /^(?:W\/)?"([0-9a-f]{64})"$/u.exec(request.headers.get("if-none-match") ?? "")?.[1] ?? null;
  const said = await openPublic(publicRead, target, holds);
  if (!said.ok) return told(said as Told, STATUS[said.code] ?? 404);
  // Asked for again at every use: what is deleted or withdrawn is told of at the next request.
  const headers = {
    "cache-control": "no-cache",
    etag: `"${said.value.tag}"`,
    "cross-origin-resource-policy": "cross-origin",
  };
  if (said.value.as === "unchanged") return new Response(null, { status: 304, headers });
  if (said.value.as === "file") return publicFile(said.value.file, headers);
  const { page } = said.value;
  if (form === "data") {
    const type = "application/json; charset=utf-8";
    return new Response(canonicalJson(page), { headers: { ...GUARDS, ...headers, "content-type": type } });
  }
  if (page.at !== "feed" || release.feedWords === null) return refused("page_undrawn");
  const feed = writeFeed(page, release.feedWords);
  if (!feed.ok) return told(feed as Told, 503);
  return new Response(feed.value, {
    headers: { ...GUARDS, ...headers, "content-type": "application/atom+xml; charset=utf-8" },
  });
}

// ---- every request ----

/** Answers one request to the object. `waits` is the platform's: what goes on after the answer. */
export async function answer(
  instance: Instance,
  release: Release,
  request: Request,
  waits: (goingOn: Promise<unknown>) => void,
): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;
  const underway = restorationUnderway(instance.restoring);
  if (fromElsewhere(request)) return refused("origin_refused");
  // What is published is anyone's to read, so only the program's own addresses are held back.
  const turned = pathname.startsWith("/api/") ? await slowed(instance, request) : null;
  if (turned !== null) return turned;
  if (pathname === PATHS.ask) {
    const asked = await askedOf(instance, request);
    if (underway && !(asked.ok && PUTTING_BACK.has(asked.value.op))) return refused("being_put_back");
    return asked.ok ? ask(instance, request, asked.value) : unread(instance, request, asked.code);
  }
  if (underway) return refused("being_put_back");
  if (pathname === PATHS.offered) {
    if (request.method !== "POST") return refused("request_malformed");
    return admitted(instance, request, async (ctx) =>
      told({ ok: true, value: offered(instance.ops, ctx) as unknown as JsonValue }),
    );
  }
  if (pathname.startsWith(`${PATHS.files}/`)) return file(instance, request, url);
  if (pathname === PATHS.signInPage)
    return admitted(instance, request, async (ctx) => {
      const joined = await joinSourceSignIn(instance.signIns, ctx, request, url.searchParams.get("ticket"));
      if (!joined.ok) return told(joined as Told);
      waits(joined.value.ended);
      return joined.value.response;
    });
  return (await published(instance, request, url, release)) ?? refused("path_unknown");
}
