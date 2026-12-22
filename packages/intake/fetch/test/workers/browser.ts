// The runtime's browser as the cases know it: the two addresses its binding answers, and then its debugging protocol
// over a socket. It holds each request until it is let go, as the browser does, and only what is let go counts as sent.
// It proves how this package drives a browser, and nothing about the platform's own; how it holds requests, and what
// leaves without being held, are as Chrome 159 was seen to do.

/** One request a page makes, and how it ends. */
export type PageRequest = {
  readonly url: string;
  readonly type?: string;
  readonly afterMs?: number;
  readonly lastsMs?: number;
  /** How it ends once let go: `open` for one that never does. */
  readonly end?: "finished" | "failed" | "open";
  readonly status?: number;
  readonly body?: string;
  readonly base64?: boolean;
  /** Where the source sends it on, as a request held again. */
  readonly leads?: string;
  readonly headers?: Readonly<Record<string, string>>;
};

/** What an address shows: the document's status and headers, what it then loads, runs and does. */
export type BrowserPage = {
  readonly status?: number;
  readonly headers?: Readonly<Record<string, string>>;
  readonly html?: string | null;
  readonly requests?: readonly PageRequest[];
  readonly scripts?: readonly string[];
  readonly sockets?: readonly string[];
  /** Hosts it calls as another browser, over no request at all, and its frame with it. */
  readonly calls?: readonly string[];
  /** What the browser asks for with no page named as asking, such as a worker's code. */
  readonly strays?: readonly string[];
  /** What a frame of its own loads. */
  readonly frame?: readonly PageRequest[];
  /** Where the document's source sends it on, or, after a while, its own code. */
  readonly leads?: string;
  readonly movesTo?: { readonly url: string; readonly afterMs: number };
  /** The address it writes into its own bar. */
  readonly shows?: string;
  readonly dialog?: true;
  readonly unreachable?: true;
  readonly hangs?: true;
};

export type BrowserMode = {
  readonly acquire?: number;
  readonly upgrade?: number;
  readonly refuses?: readonly string[];
  readonly slowMs?: number;
  /** Commands it never answers. */
  readonly silent?: readonly string[];
};

type Message = {
  readonly id: number;
  readonly method: string;
  readonly params: Record<string, never>;
  readonly sessionId?: string;
};
type Let = { readonly url: string; readonly headers: Readonly<Record<string, string>> };

/** What the browser presents as where it is told nothing else. */
const ENGINE = "HeadlessChrome/140";

const later = (milliseconds: number, call: () => void) => globalThis.setTimeout(call, milliseconds);

export function fakeBrowser(pages: Readonly<Record<string, BrowserPage>>, mode: BrowserMode = {}) {
  const log = {
    sessions: 0,
    ended: 0,
    closed: 0,
    /** Every request let go: the address it went to, and its headers by name in lower case. */
    sent: [] as Let[],
    settings: {} as Record<string, unknown>,
    /** What the page reached by a socket or a call, which the browser holds nothing of. */
    reached: [] as string[],
    dialogs: 0,
  };

  const socket = () => {
    const heard: ((event: { readonly data: string }) => void)[] = [];
    let open = true;
    let count = 0;
    let showing: BrowserPage = {};
    let bar = "about:blank";
    const held = new Map<
      string,
      { readonly url: string; readonly headers: Let["headers"]; readonly settle: (go: Let | null) => void }
    >();
    const holding = new Set<string>();
    /** The code a target runs before its pages' own. */
    const before = new Map<string, string>();
    const bodies = new Map<string, PageRequest>();
    const deliver = (message: object) =>
      later(0, () => open && heard.forEach((hear) => hear({ data: JSON.stringify(message) })));
    const event = (method: string, params: object, sessionId = "page") =>
      deliver({ method, params, ...(sessionId === "browser" ? {} : { sessionId }) });

    /** Holds a request for one session, where that holds any, until it is let go or stopped. */
    const hold = (session: string, id: string | null, { url, headers }: Let, type: string, frameId: string) => {
      if (!holding.has(session)) return Promise.resolve<Let | null>({ url, headers });
      const requestId = `held-${count++}`;
      const named = id === null ? {} : { networkId: id };
      event(
        "Fetch.requestPaused",
        { requestId, ...named, request: { url, headers }, resourceType: type, frameId },
        session,
      );
      return new Promise<Let | null>((settle) => held.set(requestId, { url, headers, settle }));
    };

    /** Asks for something as a target, whose session holds the request first and the browser's own after it, answering
     *  where it goes. */
    const ask = async (session: string, id: string | null, url: string, type: string, frameId: string) => {
      const headers = { "User-Agent": ENGINE, "sec-ch-ua": '"HeadlessChrome"', Accept: "*/*" };
      const allowed = await hold(session, id, { url, headers }, type, frameId);
      const went =
        allowed === null || session === "browser" ? allowed : await hold("browser", id, allowed, type, frameId);
      if (went !== null) log.sent.push(went);
      return went;
    };

    const load = (session: string, frameId: string, request: PageRequest) =>
      later(request.afterMs ?? 0, async () => {
        const id = `load-${count++}`;
        const type = request.type ?? "Fetch";
        bodies.set(id, request);
        event("Network.requestWillBeSent", { requestId: id, type, frameId, request: { url: request.url } }, session);
        let went = await ask(session, id, request.url, type, frameId);
        if (went !== null && request.leads !== undefined) {
          event(
            "Network.requestWillBeSent",
            { requestId: id, type, frameId, request: { url: request.leads }, redirectResponse: { status: 302 } },
            session,
          );
          went = await ask(session, id, request.leads, type, frameId);
        }
        if (went === null) return event("Network.loadingFailed", { requestId: id, errorText: "blocked" }, session);
        if (request.end === "open") return;
        later(request.lastsMs ?? 0, () => {
          if (request.end === "failed") return event("Network.loadingFailed", { requestId: id }, session);
          const { status = 200, headers = {} } = request;
          event(
            "Network.responseReceived",
            { requestId: id, type, frameId, response: { url: went.url, status, headers } },
            session,
          );
          event("Network.loadingFinished", { requestId: id }, session);
        });
      });

    /** Goes to an address as the browser does, following where its source leads. */
    const go = async (url: string): Promise<string | null> => {
      const id = `main-${count++}`;
      let address = url;
      event("Network.requestWillBeSent", { requestId: id, type: "Document", frameId: "main", request: { url } });
      for (;;) {
        const went = await ask("page", id, address, "Document", "main");
        if (went === null) return "net::ERR_BLOCKED_BY_CLIENT";
        const page = pages[went.url] ?? {};
        if (page.unreachable) return "net::ERR_CONNECTION_REFUSED";
        if (page.leads === undefined) {
          showing = page;
          bar = page.shows ?? address;
          break;
        }
        const from = { status: 302 };
        address = page.leads;
        event("Network.requestWillBeSent", {
          requestId: id,
          type: "Document",
          frameId: "main",
          request: { url: address },
          redirectResponse: from,
        });
      }
      const page = showing;
      event("Network.responseReceived", {
        requestId: id,
        type: "Document",
        frameId: "main",
        response: { url: address, status: page.status ?? 200, headers: page.headers ?? {} },
      });
      event("Network.loadingFinished", { requestId: id });
      if (page.dialog) event("Page.javascriptDialogOpening", { type: "alert" });
      for (const url of page.scripts ?? []) event("Debugger.scriptParsed", { url });
      const kept = before.get("page") ?? "";
      for (const url of page.sockets ?? []) {
        const stopped = kept.includes('"WebSocket", ours');
        const asked = stopped ? `wss://held.invalid/?${encodeURIComponent(url)}` : url;
        event("Network.webSocketCreated", { requestId: `ws-${count++}`, url: asked });
        if (!stopped) log.reached.push(url);
      }
      if (!kept.includes('"RTCPeerConnection"')) log.reached.push(...(page.calls ?? []));
      for (const url of page.strays ?? []) void ask("browser", null, url, "Other", "main");
      for (const request of page.requests ?? []) load("page", "main", request);
      if (page.frame) event("Target.attachedToTarget", { sessionId: "frame", waitingForDebugger: true });
      if (!page.hangs) later(20, () => event("Page.loadEventFired", {}));
      const moves = page.movesTo;
      if (moves) later(moves.afterMs, () => void go(moves.url));
      return null;
    };

    return {
      accept() {},
      close() {
        if (open) log.closed++;
        open = false;
      },
      addEventListener(kind: string, listener: (event: { readonly data: string }) => void) {
        if (kind === "message") heard.push(listener);
      },
      send(raw: string) {
        const { id, method, params, sessionId } = JSON.parse(raw) as Message;
        const given = params as unknown as Record<string, unknown>;
        const answer = (result: object = {}) => deliver({ id, result });
        const session = sessionId ?? "browser";
        if (mode.refuses?.includes(method) || mode.refuses?.includes(`${session} ${method}`))
          return void deliver({ id, error: { message: "refused" } });
        if (mode.silent?.includes(method)) return;
        switch (method) {
          case "Browser.getVersion":
            return void answer({ product: "HeadlessChrome/140.0.1" });
          case "Browser.close":
            log.ended++;
            return void answer();
          case "Target.createBrowserContext":
            return void answer({ browserContextId: "C" });
          case "Page.addScriptToEvaluateOnNewDocument":
            // It runs only in the pages of a target told to report on them.
            if (`${session} Page.enable` in log.settings) before.set(session, String(given.source));
            return void answer({ identifier: "1" });
          case "Target.createTarget":
            log.settings.target = given;
            return void answer({ targetId: "T" });
          case "Target.attachToTarget":
            return void answer({ sessionId: "page" });
          case "Page.getFrameTree":
            return void answer({ frameTree: { frame: { id: "main" } } });
          case "Fetch.enable":
            holding.add(session);
            return void answer();
          case "Fetch.continueRequest":
          case "Fetch.failRequest": {
            const requestId = String(given.requestId);
            const headers = given.headers as { name: string; value: string }[] | undefined;
            const paused = held.get(requestId);
            held.delete(requestId);
            if (method === "Fetch.failRequest") paused?.settle(null);
            else if (paused !== undefined) {
              // It goes to the address it asked for, unless it was sent to another.
              const url = String(given.url ?? paused.url);
              // A name left out is put back, the browser's own where it was told no other.
              const told = headers?.map(({ name, value }): [string, string] => [name.toLowerCase(), value]);
              const presents = log.settings[`${session} Emulation.setUserAgentOverride`] as { userAgent?: string };
              paused.settle({
                url,
                headers:
                  told === undefined
                    ? paused.headers
                    : { "user-agent": presents?.userAgent || ENGINE, ...Object.fromEntries(told) },
              });
            }
            return void answer();
          }
          case "Runtime.runIfWaitingForDebugger":
            for (const request of showing.frame ?? []) load("frame", "inner", request);
            if (!before.get("frame")?.includes('"RTCPeerConnection"')) log.reached.push(...(showing.calls ?? []));
            event("Page.loadEventFired", {}, "frame");
            return void answer();
          case "Page.navigate":
            if (mode.slowMs !== undefined) return void later(mode.slowMs, () => answer({ frameId: "main" }));
            return void go(String(given.url)).then((errorText) =>
              answer({ frameId: "main", ...(errorText === null ? {} : { errorText }) }),
            );
          case "Page.handleJavaScriptDialog":
            log.dialogs++;
            return void answer();
          case "Network.getResponseBody": {
            const { body, base64 } = bodies.get(String(given.requestId)) ?? {};
            if (body === undefined) return void deliver({ id, error: { message: "no body" } });
            return void answer({ body, base64Encoded: base64 === true });
          }
          case "Runtime.evaluate": {
            const html = showing.html === undefined ? "<html><body><p>Rendered</p></body></html>" : showing.html;
            const document = { doctype: { name: "html" }, documentElement: html === null ? null : { outerHTML: html } };
            const shown = html === null ? "" : `<!DOCTYPE html>\n${document.documentElement?.outerHTML}`;
            const most = Number(/length > (\d+)/.exec(String(given.expression))?.[1]);
            const value = { html: shown.length > most ? null : shown, size: shown.length, address: bar };
            return void answer({ result: { value: JSON.stringify(value) } });
          }
          default:
            log.settings[`${session} ${method}`] = given;
            return void answer();
        }
      },
    };
  };

  return {
    log,
    binding: {
      async fetch(_address: string, init: { readonly method?: string } = {}) {
        if (init.method === "POST") {
          log.sessions++;
          return { status: mode.acquire ?? 200, json: async () => ({ sessionId: "s" }) };
        }
        if (mode.upgrade !== undefined) return { status: mode.upgrade, json: async () => ({}) };
        return { status: 101, webSocket: socket(), json: async () => ({}) };
      },
    },
  };
}
