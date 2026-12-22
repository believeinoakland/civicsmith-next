// The engine: Chromium with no window, its profile in memory alone, and no way out of its own. Its pages
// are opened in contexts, each a browser of its own that knows nothing of the others, reaches the internet through a
// forwarder of its own and leaves nothing when it is closed.

import { type ChildProcess, spawn } from "node:child_process";
import { chown, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Readable, Writable } from "node:stream";
import { Cdp, type EngineEvent, EngineFault, type Fields, fieldsOf, textIn } from "./cdp.mts";
import { type Forwarder, startForwarder } from "./forwarder.mts";
import type { Given } from "./given.mts";
import type { Network } from "./reach.mts";

export type EngineSettings = {
  readonly program: string;
  /** Whom the engine runs as, so that a page that broke out of it could not read this program's memory. */
  readonly user: { readonly uid: number; readonly gid: number } | null;
  readonly more: readonly string[];
  readonly network: Network;
  readonly given: Given;
};

/** What the engine asks for of its own accord is switched off where there is a switch for it; the rest finds
 *  no way out. */
const SWITCHES = [
  "--headless=new",
  "--remote-debugging-pipe",
  "--no-first-run",
  "--no-default-browser-check",
  "--no-startup-window",
  "--no-pings",
  "--disable-auto-reload",
  "--disable-background-networking",
  "--disable-breakpad",
  "--disable-client-side-phishing-detection",
  "--disable-component-extensions-with-background-pages",
  "--disable-component-update",
  "--disable-default-apps",
  "--disable-domain-reliability",
  "--disable-extensions",
  "--disable-features=AcceptCHFrame,AutofillServerCommunication,DeviceBoundSessions,DialMediaRouteProvider,EnableEarlyHintsOnHttp11,FedCm,GlobalMediaControls,HttpsFirstBalancedModeAutoEnable,HttpsUpgrades,InterestFeedContentSuggestions,MediaRouter,NetworkErrorLogging,NetworkTimeServiceQuerying,OptimizationHints,Prerender2,Reporting,ServiceWorkerPaymentApps,SpareRendererForSitePerProcess,Translate,WebPayments",
  // Over HTTP/2 a host may name what to load ahead of its answer. The engine then asks for it by itself, held by nothing,
  // and has no switch for that alone.
  "--disable-http2",
  "--disable-print-preview",
  "--disable-quic",
  "--disable-speech-api",
  "--disable-sync",
  "--force-webrtc-ip-handling-policy=disable_non_proxied_udp",
  "--hide-scrollbars",
  "--lang=en-US",
  "--mute-audio",
  "--password-store=basic",
  "--proxy-bypass-list=<-loopback>",
  // Each context has a way out of its own. For the engine itself there is none: nothing listens here.
  "--proxy-server=socks5://127.0.0.1:1",
  "--use-mock-keychain",
  // What it presents where no page's own identification was put in its place.
  "--user-agent=",
];

/** A page the engine opened, which waits: its session; its own name; and whether it was opened apart from the page that
 *  opened it, which it then can't reach, nor that page it. */
export type Opened = { readonly session: string; readonly id: string; readonly isApart: boolean };

/** A browser of its own within the engine. `opened` is told of each page in it, held before it runs. */
export type Context = {
  readonly id: string;
  /** Its own way out, which knows what it alone was let reach. */
  readonly forwarder: Forwarder;
  readonly page: () => Promise<Opened>;
  readonly close: () => Promise<void>;
};

const HOLDS = { patterns: [{ urlPattern: "*", requestStage: "Request" }] };

/** The engine's own processes may write there for a moment after it has ended, and what is left then matters to nobody:
 *  no page's anything is in it. */
const removed = (folder: string): Promise<void> =>
  rm(folder, { recursive: true, force: true, maxRetries: 10 }).catch(() => {});

export class Engine {
  readonly cdp: Cdp;
  readonly given: Given;
  readonly #network: Network;
  readonly #forwarders = new Set<Forwarder>();
  /** Its name and version. */
  readonly name: string;
  readonly #child: ChildProcess;
  readonly #folder: string;
  readonly #opened = new Map<string, (page: Opened) => void>();
  readonly #attached = new Map<string, (page: Opened) => void>();
  /** The requests let go, by the engine's own names for them. */
  readonly #let = new Set<string>();
  /** What to do when a page is gone, by its session. */
  readonly closed = new Map<string, () => void>();
  ended = false;

  private constructor(cdp: Cdp, given: Given, network: Network, child: ChildProcess, folder: string, name: string) {
    this.cdp = cdp;
    this.given = given;
    this.#network = network;
    this.#child = child;
    this.#folder = folder;
    this.name = name;
  }

  static async start({ program, user, more, network, given }: EngineSettings): Promise<Engine> {
    const folder = await mkdtemp(join(tmpdir(), "engine-"));
    if (user !== null) await chown(folder, user.uid, user.gid);
    const child = spawn(program, [...SWITCHES, `--user-data-dir=${folder}`, ...more], {
      // What the engine and its pages write out goes nowhere: it may hold addresses and what pages say.
      // canon:p762cz — Logs carry codes, keys, ids and measured numbers only
      stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"],
      env: { PATH: process.env.PATH ?? "", HOME: folder, TZ: "UTC", LANG: "C.UTF-8" },
      ...(user ?? {}),
    });
    child.on("error", () => {});
    const cdp = new Cdp(child.stdio[3] as Writable, child.stdio[4] as Readable, given);
    try {
      const version = await cdp.send("Browser.getVersion", {}, null, 25_000);
      const name = `Chromium/${(textIn(version, "product") ?? "").split("/")[1] ?? ""}`;
      const engine = new Engine(cdp, given, network, child, folder, name);
      child.once("exit", () => engine.#over());
      cdp.listen(null, (event) => engine.#heard(event));
      // What no page is named as asking for is held at the engine itself.
      await cdp.send("Fetch.enable", HOLDS);
      await cdp.send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
      return engine;
    } catch (why) {
      child.kill("SIGKILL");
      void removed(folder);
      throw why;
    }
  }

  async context(opened: (page: Opened) => void): Promise<Context> {
    const forwarder = await startForwarder(this.#network, this.given);
    this.#forwarders.add(forwarder);
    const made = await this.cdp.send("Target.createBrowserContext", {
      proxyServer: `socks5://127.0.0.1:${forwarder.port}`,
      proxyBypassList: "<-loopback>",
    });
    const id = textIn(made, "browserContextId");
    if (id === null) throw new EngineFault("made no context");
    this.#opened.set(id, opened);
    // A file a page offers is taken from its answer, and never written to the disk.
    await this.cdp.send("Browser.setDownloadBehavior", { behavior: "deny", browserContextId: id });
    return {
      id,
      forwarder,
      page: async () => {
        let settle: (page: Opened) => void = () => {};
        const made = new Promise<Opened>((resolve) => {
          settle = resolve;
        });
        const target = await this.cdp.send("Target.createTarget", { url: "about:blank", browserContextId: id });
        const name = textIn(target, "targetId") ?? "";
        const early = this.#early.get(name);
        if (early === undefined) this.#attached.set(name, settle);
        else settle(early);
        this.#early.delete(name);
        return made;
      },
      close: async () => {
        this.#opened.delete(id);
        await this.cdp.send("Target.disposeBrowserContext", { browserContextId: id }).catch(() => {});
        this.#forwarders.delete(forwarder);
        forwarder.close();
      },
    };
  }
  /** Pages of our own making that the engine told of before it answered that they were made. */
  readonly #early = new Map<string, Opened>();

  /** Lets one request go, to be passed at the engine itself. */
  letGo(network: string | null, address: string): void {
    this.#let.add(network ?? address);
  }

  #heard({ method, params }: EngineEvent): void {
    if (method === "Fetch.requestPaused") return this.#pausedAgain(params);
    if (method === "Target.detachedFromTarget") {
      const gone = textIn(params, "sessionId") ?? "";
      this.closed.get(gone)?.();
      this.closed.delete(gone);
      return;
    }
    if (method !== "Target.attachedToTarget") return;
    const info = fieldsOf(params.targetInfo);
    const [session, id] = [textIn(params, "sessionId"), textIn(info, "targetId")];
    if (session === null || id === null) return;
    const waiting = this.#attached.get(id);
    this.#attached.delete(id);
    const own: Opened = { session, id, isApart: false };
    if (waiting !== undefined) return waiting(own);
    if (textIn(info, "openerId") === null) this.#early.set(id, own);
    else this.#opened.get(textIn(info, "browserContextId") ?? "")?.({ ...own, isApart: info.canAccessOpener !== true });
  }

  /** Rules on a request at the engine itself, where each comes that a page was let make, and with them those no page is
   *  named as making, which were judged by nobody and are stopped. */
  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  #pausedAgain(params: Fields): void {
    const requestId = textIn(params, "requestId");
    const address = textIn(fieldsOf(params.request), "url") ?? "";
    const network = textIn(params, "networkId");
    // An address judged for a page's request is spent by it: the engine may ask for the same by itself, as itself.
    const known =
      /^(?:data|blob|about):/i.test(address) ||
      (network !== null && this.#let.delete(network)) ||
      this.#let.delete(address);
    const command = known
      ? this.cdp.send("Fetch.continueRequest", { requestId })
      : this.cdp.send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" });
    void command.catch(() => {});
  }

  #over(): void {
    this.ended = true;
    this.cdp.end();
    for (const forwarder of this.#forwarders) forwarder.close();
    void removed(this.#folder);
  }

  close(): void {
    this.#child.kill("SIGKILL");
  }
}
