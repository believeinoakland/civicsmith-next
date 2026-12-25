// The client the main program uses: each method is one request over the binding, or one line of frames, and an answer is
// taken only in a shape the contract states. The browser that answers may be another build.

import type {
  BodyEnd,
  Browser,
  BrowserBinding,
  BrowserVersion,
  Fetched,
  Forgotten,
  Load,
  NotVisited,
  Opening,
  Oversight,
  PlainAnswer,
  Refused,
  Remembered,
  RenderedPage,
  Ruling,
  SettingName,
  SignInEnd,
  SignInResult,
  SignInTicket,
  StillOpen,
  Unanswered,
  Visit,
} from "../contract.ts";
import { type Bytes, type Fields, isFields, joined } from "./codec.ts";
import { type Frame, Inbox, type Line, PIECE, type SocketLike, socketLine } from "./line.ts";
import { JOINING, OWNER, PATHS, type Path, type VisitPlain } from "./wire.ts";

/** Codes a method answers. Each table names every member of its type, so a code added to the contract fails to compile
 *  here until the client knows it. */
type Table<Code extends string> = Readonly<Record<Code, true>>;

const UNANSWERED: Table<Unanswered["code"]> = {
  "browser-absent": true,
  "browser-unreachable": true,
  "browser-not-started": true,
  "browser-stopped": true,
  "browser-full": true,
  "answer-unreadable": true,
  "request-unknown": true,
  "not-installed": true,
};
const SETTINGS: Table<SettingName> = { OUTLETS: true, PAGES: true, MEMBERS: true, SEALING_KEY: true };
const SENT = { "private-address": true, unreachable: true, "no-answer": true } as const;
const VISITED: Table<Exclude<NotVisited["code"], Unanswered["code"]>> = {
  ...SENT,
  stopped: true,
  "sign-in-asked": true,
  "not-remembered": true,
  "opening-over": true,
  "not-https": true,
  "too-large": true,
};
const ENDS: Table<SignInEnd | StillOpen> = {
  left: true,
  lapsed: true,
  "nothing-set": true,
  "set-too-much": true,
  "opening-over": true,
  "browser-stopped": true,
  "still-open": true,
};

const has = <Code extends string>(table: Table<Code>, code: unknown): code is Code =>
  typeof code === "string" && Object.hasOwn(table, code);
const isText = (value: unknown): value is string => typeof value === "string";
const isNumber = (value: unknown): value is number => typeof value === "number";
const orNull =
  <T>(is: (value: unknown) => value is T) =>
  (value: unknown): value is T | null =>
    value === null || is(value);

const UNREADABLE = { ok: false, code: "answer-unreadable" } as const;
const ABSENT = { ok: false, code: "browser-absent" } as const;
const unreachable = (status: number | null): Unanswered => ({ ok: false, code: "browser-unreachable", status });

/** The refusal that an answer states, when it is one the method knows or any method may give; else `null`. */
function refusalOf<Code extends string>(said: Fields, codes: Table<Code>): Refused<Code> | Unanswered | null {
  const { ok, code } = said;
  if (ok !== false) return null;
  if (has(codes, code)) {
    if (code !== "too-large") return { ok, code };
    return orNull(isNumber)(said.statedBytes) ? ({ ok, code, statedBytes: said.statedBytes } as Refused<Code>) : null;
  }
  if (!has(UNANSWERED, code)) return null;
  switch (code) {
    case "browser-full":
      return isText(said.until) ? { ok, code, until: said.until } : null;
    case "request-unknown":
      return orNull(isText)(said.field) && orNull(isText)(said.build)
        ? { ok, code, field: said.field, build: said.build }
        : null;
    case "not-installed":
      return has(SETTINGS, said.setting) ? { ok, code, setting: said.setting } : null;
    case "browser-unreachable":
      return unreachable(null);
    default:
      return { ok, code } as Unanswered;
  }
}

const NONE = {} as const;

type Upgraded = Response & { readonly webSocket?: (SocketLike & { accept(): void }) | null };

/** Opens a line to one of the browser's paths. */
async function lineTo(binding: BrowserBinding, path: Path, owner: string | null = null): Promise<Line | Unanswered> {
  try {
    const answer: Upgraded = await binding.fetch(
      new Request(`https://browser${path}`, {
        headers: { upgrade: "websocket", ...(owner === null ? {} : { [OWNER]: owner }) },
      }),
    );
    const { webSocket } = answer;
    if (!webSocket) {
      if (answer.status !== 200 && answer.status !== 404) return unreachable(answer.status);
      const said: unknown = await answer.json().catch(() => null);
      return (isFields(said) ? refusalOf(said, NONE) : null) ?? UNREADABLE;
    }
    webSocket.accept();
    return socketLine(webSocket);
  } catch {
    return unreachable(null);
  }
}

const isLine = (made: Line | Unanswered): made is Line => "next" in made;

/** The bytes that follow an answer, each asked for as the reader takes the one before. `over` is called once no more is
 *  read of them, by whatever way. */
function bodyOf(next: () => Promise<Frame | null>, line: Line, over: () => void): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>(
    {
      async pull(to) {
        const frame = await next();
        if (frame?.head.t === "part" && frame.bytes !== null) {
          void line.send({ t: "ack", bytes: frame.bytes.length });
          return to.enqueue(frame.bytes);
        }
        over();
        if (frame?.head.t === "end") to.close();
        // The container says itself where the source broke off or the bound was passed; one that stopped says nothing.
        else {
          const said = frame?.head.t;
          const cause: BodyEnd =
            said === "broken" ? "broke-off" : said === "too-large" ? "too-large" : "browser-stopped";
          to.error(new Error("the body ended early", { cause }));
        }
      },
      cancel: over,
    },
    { highWaterMark: 0 },
  );
}

/** Answers each request the browser asks a ruling of, and tells on what each host answered, as they come and whatever
 *  else the caller is at; and gives the other frames, in order. A ruling that throws stops its request. */
function overseeing(line: Line, oversight: Oversight): () => Promise<Frame | null> {
  const ruled = async (leaving: unknown): Promise<Ruling> => {
    try {
      return await oversight.rule(leaving as Parameters<Oversight["rule"]>[0]);
    } catch {
      return { go: false };
    }
  };
  const others = new Inbox();
  void (async () => {
    for (let frame = await line.next(); frame !== null; frame = await line.next()) {
      const { t, n, leaving, host, status, retryAfter } = frame.head;
      if (t === "rule") void ruled(leaving).then((ruling) => line.send({ t: "ruling", n, ruling }));
      else if (t !== "answered") others.put(frame);
      else if (isText(host) && isNumber(status))
        try {
          oversight.answered(host, status, isText(retryAfter) ? retryAfter : null);
        } catch {}
    }
    others.end();
  })();
  return () => others.next();
}

async function sendParts(line: Line, bytes: Uint8Array): Promise<void> {
  for (let at = 0; at < bytes.length; at += PIECE) await line.send({ t: "part" }, bytes.subarray(at, at + PIECE));
  await line.send({ t: "end" });
}

const OUTCOMES: Table<Load["outcome"]> = { completed: true, failed: true, blocked: true, "still-open": true };

function loadOf({ load, bytes }: Fields, held: Bytes): Load | null {
  if (!isFields(load) || !isText(load.address) || !isText(load.kind) || !has(OUTCOMES, load.outcome)) return null;
  const { address, addressSha256, kind, outcome, status, mementoDatetime } = load;
  if (!orNull(isText)(addressSha256) || !orNull(isNumber)(status) || !orNull(isText)(mementoDatetime)) return null;
  return { address, addressSha256, kind, outcome, status, mementoDatetime, bytes: bytes === true ? held : null };
}

/** What is asked, without the caller's own code. */
function plainOf(asked: Omit<Visit, "as">): VisitPlain {
  const { take: _take, ...rest } = asked as Omit<Extract<Visit, { readonly what: "rendered" }>, "as">;
  return rest;
}

const isObserved = (value: unknown): boolean =>
  isFields(value) &&
  isText(value.servedFrom) &&
  isNumber(value.status) &&
  isText(value.at) &&
  [value.sent, value.redirects, value.headers].every(Array.isArray);

/** Whose browser an opening or a ticket is of, which the browser asks before it takes a line. */
const ownerIn = (name: string): string => name.split(".")[0] ?? "";

async function visit(
  binding: BrowserBinding,
  asked: Visit,
  oversight: Oversight,
): Promise<Fetched | RenderedPage | NotVisited> {
  const line = await lineTo(binding, PATHS.visit, asked.as === null ? null : ownerIn(asked.as));
  if (!isLine(line)) return line;
  const next = overseeing(line, oversight);
  const { as, ...rest } = asked;
  await line.send({ t: "visit", opening: as, visit: plainOf(rest) });
  let held: Bytes[] = [];
  try {
    for (;;) {
      const frame = await next();
      if (frame === null) return unreachable(null);
      const { head, bytes } = frame;
      if (head.t === "part" && bytes !== null) {
        held.push(bytes);
        void line.send({ t: "ack", bytes: bytes.length });
      } else if (head.t === "load") {
        const load = loadOf(head, joined(held));
        held = [];
        if (load === null) return UNREADABLE;
        if (asked.what === "rendered") await asked.take(load);
        void line.send({ t: "taken" });
      } else if (head.t === "answer") return await answered(head.answer, next, line);
      else return UNREADABLE;
    }
  } catch (why) {
    line.close();
    throw why;
  }
}

/** Reads a visit's answer, and what follows it: the document whole, or the body as it is read. */
async function answered(
  answer: unknown,
  next: () => Promise<Frame | null>,
  line: Line,
): Promise<Fetched | RenderedPage | NotVisited> {
  if (!isFields(answer)) return closing(line, UNREADABLE);
  const refusal = refusalOf(answer, VISITED);
  if (refusal !== null) return closing(line, refusal as NotVisited);
  if (answer.ok !== true || !isObserved(answer.observed)) return closing(line, UNREADABLE);
  if (answer.what === "document" || answer.what === "part") {
    const fetched = { ...answer, body: null } as unknown as Fetched;
    if (answer.body !== true) return closing(line, fetched);
    return { ...fetched, body: bodyOf(next, line, () => line.close()) };
  }
  const page = answer as unknown as RenderedPage;
  if (
    answer.what !== "rendered" ||
    !isText(page.ended) ||
    !isText(page.engine) ||
    typeof page.asksPassword !== "boolean"
  )
    return closing(line, UNREADABLE);
  if ((answer.document as unknown) !== true) return closing(line, { ...page, document: null });
  const parts: Bytes[] = [];
  for (;;) {
    const frame = await next();
    if (frame?.head.t === "part" && frame.bytes !== null) {
      parts.push(frame.bytes);
      void line.send({ t: "ack", bytes: frame.bytes.length });
    } else if (frame?.head.t === "end") return closing(line, { ...page, document: joined(parts) });
    else return closing(line, { ok: false, code: "browser-stopped" });
  }
}

function closing<T>(line: Line, answer: T): T {
  line.close();
  return answer;
}

async function send(
  binding: BrowserBinding,
  { body, ...request }: Parameters<Browser["send"]>[0],
): ReturnType<Browser["send"]> {
  const line = await lineTo(binding, PATHS.send);
  if (!isLine(line)) return line;
  await line.send({ t: "send", request, body: body !== null });
  if (body !== null) await sendParts(line, body);
  const frame = await line.next();
  if (frame === null) return closing(line, unreachable(null));
  const { answer } = frame.head;
  if (frame.head.t !== "answer" || !isFields(answer)) return closing(line, UNREADABLE);
  const refusal = refusalOf(answer, SENT);
  if (refusal !== null) return closing(line, refusal);
  const { ok, status, headers, at } = answer;
  if (ok !== true || !isNumber(status) || !Array.isArray(headers) || !isText(at)) return closing(line, UNREADABLE);
  const plain: PlainAnswer = { ok, status, headers, body: null, at };
  if (answer.body !== true) return closing(line, plain);
  return {
    ...plain,
    body: bodyOf(
      () => line.next(),
      line,
      () => line.close(),
    ),
  };
}

/** One request that is answered whole. */
async function ask<Said extends { readonly ok: true }, Code extends string>(
  binding: BrowserBinding,
  path: Path,
  asked: object | null,
  codes: Table<Code>,
  reads: (said: Fields) => boolean = () => true,
): Promise<Said | Refused<Code> | Unanswered> {
  let answer: Response;
  try {
    answer = await binding.fetch(
      new Request(`https://browser${path}`, asked === null ? {} : { method: "POST", body: JSON.stringify(asked) }),
    );
  } catch {
    return unreachable(null);
  }
  // A status other than these is the platform's, not the browser's.
  if (answer.status !== 200 && answer.status !== 404) return unreachable(answer.status);
  let said: unknown;
  try {
    said = await answer.json();
  } catch {
    return answer.status === 404 ? unreachable(404) : UNREADABLE;
  }
  if (!isFields(said)) return UNREADABLE;
  const refusal = refusalOf(said, codes);
  if (refusal !== null) return refusal;
  return said.ok === true && reads(said) ? (said as unknown as Said) : UNREADABLE;
}

const isRemembered = (value: unknown): value is Remembered =>
  isFields(value) &&
  [value.site, value.whose, value.way, value.since, value.used].every(isText) &&
  typeof value.asksAgain === "boolean" &&
  typeof value.saved === "boolean" &&
  isFields(value.presents);

function resultOf(value: unknown): SignInResult | Refused<StillOpen> | null {
  if (!isFields(value)) return null;
  if (value.ok === true) return isRemembered(value.remembered) ? { ok: true, remembered: value.remembered } : null;
  return value.ok === false && has(ENDS, value.code) ? { ok: false, code: value.code } : null;
}

const STILL_OPEN = { ok: false, code: "still-open" } as const;

async function join(
  binding: BrowserBinding,
  request: Request,
  ticket: SignInTicket,
  oversight: Oversight,
): ReturnType<Browser["joinSignIn"]> {
  const line = await lineTo(binding, PATHS.oversee, ownerIn(ticket));
  if (!isLine(line)) return line;
  await line.send({ t: "oversee", ticket });
  const first = await line.next();
  if (first === null) return closing(line, unreachable(null));
  const { answer } = first.head;
  if (!isFields(answer)) return closing(line, UNREADABLE);
  const refusal = refusalOf(answer, { "ticket-over": true });
  if (refusal !== null) return closing(line, refusal);
  if (answer.ok !== true || !isText(answer.joining)) return closing(line, UNREADABLE);
  const ended = (async (): Promise<SignInResult | Refused<StillOpen>> => {
    const next = overseeing(line, oversight);
    for (let frame = await next(); frame !== null; frame = await next())
      if (frame.head.t === "ended") return closing(line, resultOf(frame.head.result) ?? STILL_OPEN);
    return STILL_OPEN;
  })();
  try {
    // The page's own request, as it came, but for where it goes.
    const headers = new Headers({ upgrade: "websocket", [OWNER]: ownerIn(ticket), [JOINING]: answer.joining });
    for (const name of ["sec-websocket-key", "sec-websocket-version", "sec-websocket-extensions"]) {
      const value = request.headers.get(name);
      if (value !== null) headers.set(name, value);
    }
    const response = await binding.fetch(new Request(`https://browser${PATHS.page}`, { headers }));
    if ((response as Upgraded).webSocket) return { ok: true, response, ended };
    return closing(line, unreachable(response.status));
  } catch {
    return closing(line, unreachable(null));
  }
}

const isForgotten = ({ places }: Fields): boolean => isNumber(places);

export function browserImpl(binding: BrowserBinding | null | undefined): Browser {
  const to =
    <Given extends readonly unknown[], Answer>(call: (binding: BrowserBinding, ...given: Given) => Promise<Answer>) =>
    async (...given: Given): Promise<Answer | typeof ABSENT> =>
      binding ? call(binding, ...given) : ABSENT;
  return {
    version: to((at) =>
      ask<BrowserVersion, never>(
        at,
        PATHS.version,
        null,
        NONE,
        ({ build, engine, limits }) =>
          orNull(isText)(build) && isText(engine) && isFields(limits) && Object.values(limits).every(isNumber),
      ),
    ),
    send: to(send),
    visit: to(visit),
    open: to((at, request) =>
      ask<{ readonly ok: true; readonly opening: Opening; readonly until: string }, "secret-other" | "not-remembered">(
        at,
        PATHS.open,
        request,
        { "secret-other": true, "not-remembered": true },
        ({ opening, until }) => isText(opening) && isText(until),
      ),
    ),
    close: to((at, request) => ask<{ readonly ok: true }, never>(at, PATHS.close, request, NONE)),
    beginSignIn: to((at, request) =>
      ask<
        { readonly ok: true; readonly ticket: SignInTicket; readonly until: string },
        "notices-untold" | "secret-other" | "not-https"
      >(
        at,
        PATHS.begin,
        request,
        { "notices-untold": true, "secret-other": true, "not-https": true },
        ({ ticket, until }) => isText(ticket) && isText(until),
      ),
    ),
    joinSignIn: to(join),
    remembered: to((at, owner) =>
      ask<{ readonly ok: true; readonly places: readonly Remembered[] }, never>(
        at,
        PATHS.remembered,
        { owner },
        NONE,
        ({ places }) => Array.isArray(places) && places.every(isRemembered),
      ),
    ),
    changeSecret: to((at, request) =>
      ask<{ readonly ok: true }, "secret-other">(at, PATHS.changeSecret, request, { "secret-other": true }),
    ),
    forgetSaved: to((at, request) => ask<Forgotten, never>(at, PATHS.forgetSaved, request, NONE, isForgotten)),
    forgetPlace: to((at, request) => ask<Forgotten, never>(at, PATHS.forgetPlace, request, NONE, isForgotten)),
    forgetMember: to((at, owner) => ask<Forgotten, never>(at, PATHS.forgetMember, { owner }, NONE, isForgotten)),
  };
}
