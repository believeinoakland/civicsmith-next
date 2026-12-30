// A real Chromium for the test, driven by its own debugging protocol over a pipe, and a local server that answers
// for every host name, so that nothing of the test leaves this machine.

import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createServer } from "node:https";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Readable, Writable } from "node:stream";

const PROGRAM = [process.env.CHROMIUM, "/opt/pw-browsers/chromium", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(
  (path) => path !== undefined && existsSync(path),
);

type Answer = { readonly [key: string]: unknown };
type Event = { readonly method: string; readonly params: Answer; readonly sessionId?: string };

/** What one host answers. */
export type Site = (request: IncomingMessage, response: ServerResponse) => void;

export type Chromium = {
  readonly send: (method: string, params?: object, session?: string) => Promise<Answer>;
  /** Waits for the first event since the call that is of this kind, of this session where one is given, and passes the
   *  test. Only where the session is given does it fail once that page has crashed. */
  readonly heard: (method: string, session?: string, is?: (event: Event) => boolean) => Promise<Event>;
  /** Opens a tab at an address and answers its target and its session once the page has loaded. */
  readonly tab: (address: string) => Promise<Tab>;
  /** Joins the next page to stand at such an address that none of these tests has joined, waiting until one does
   *  or any page has crashed: it may be the one awaited, or the one that was to open it. */
  readonly appears: (is: (url: string) => boolean) => Promise<Tab>;
  readonly sites: Map<string, Site>;
  readonly close: () => Promise<void>;
};

export type Tab = {
  readonly target: string;
  readonly session: string;
  /** Evaluates an expression in the page, as a press of the member's would, and answers its value. */
  readonly run: (expression: string) => Promise<unknown>;
  readonly go: (address: string) => Promise<void>;
};

function certificate(): { key: Buffer; cert: Buffer } {
  const folder = mkdtempSync(join(tmpdir(), "browser-tool-"));
  const [key, cert] = [join(folder, "key.pem"), join(folder, "cert.pem")];
  const made = "req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -days 30 -subj /CN=test".split(" ");
  execFileSync("openssl", [...made, "-keyout", key, "-out", cert], { stdio: "ignore" });
  const read = { key: readFileSync(key), cert: readFileSync(cert) };
  rmSync(folder, { recursive: true });
  return read;
}

export async function chromium(): Promise<Chromium> {
  if (PROGRAM === undefined) throw new Error("these tests need Chromium: name its program in CHROMIUM");
  const sites = new Map<string, Site>();
  const server = createServer(certificate(), (request, response) => {
    const host = (request.headers.host ?? "").replace(/:\d+$/, "");
    const site = sites.get(host);
    if (site === undefined) response.writeHead(404).end();
    else site(request, response);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;

  const profile = mkdtempSync(join(tmpdir(), "browser-tool-profile-"));
  const child: ChildProcess = spawn(
    PROGRAM,
    [
      "--headless=new",
      "--remote-debugging-pipe",
      "--enable-unsafe-extension-debugging",
      `--user-data-dir=${profile}`,
      `--host-resolver-rules=MAP * 127.0.0.1:${port}`,
      "--ignore-certificate-errors",
      "--no-proxy-server",
      "--no-first-run",
      "--disable-background-networking",
      "--disable-component-update",
      "--window-size=1200,900",
      ...(process.getuid?.() === 0 ? ["--no-sandbox"] : []),
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", process.env.CHROMIUM_SAYS ? "inherit" : "ignore", "pipe", "pipe"] },
  );
  const [toChild, fromChild] = [child.stdio[3] as Writable, child.stdio[4] as Readable];
  const ended = new Promise<void>((resolve) => child.once("exit", () => resolve()));

  let last = 0;
  type Wait = { resolve: (value: Answer) => void; reject: (error: Error) => void; session?: string | undefined };
  const waiting = new Map<number, Wait>();
  const listeners = new Set<(event: Event) => void>();
  let held: Buffer[] = [];
  const take = (text: string): void => {
    const said = JSON.parse(text);
    if (said.id === undefined) {
      for (const listener of listeners) listener(said);
      return;
    }
    const one = waiting.get(said.id);
    waiting.delete(said.id);
    if (said.error === undefined) one?.resolve(said.result);
    else one?.reject(new Error(`${said.error.message} ${said.error.data ?? ""}`));
  };
  fromChild.on("data", (chunk: Buffer) => {
    let from = 0;
    for (let at = chunk.indexOf(0); at !== -1; at = chunk.indexOf(0, from)) {
      const whole = Buffer.concat([...held, chunk.subarray(from, at)]).toString();
      held = [];
      from = at + 1;
      take(whole);
    }
    held.push(chunk.subarray(from));
  });
  // Neither a browser that has ended nor a page whose process has crashed answers any more: what waits for one fails.
  let hasEnded = false;
  let anyCrashed = false;
  const crashed = new Set<string>();
  const silent = (session?: string): Error | null => {
    if (hasEnded) return new Error("the browser ended");
    return session !== undefined && crashed.has(session) ? new Error("the page crashed") : null;
  };
  const giveUp = (): void => {
    for (const [id, { reject, session }] of waiting) {
      const why = silent(session);
      if (why === null) continue;
      waiting.delete(id);
      reject(why);
    }
  };
  void ended.then(() => {
    hasEnded = true;
    giveUp();
  });
  listeners.add(({ method, sessionId }) => {
    if (method === "Target.targetCrashed") anyCrashed = true;
    if (method !== "Inspector.targetCrashed" || sessionId === undefined) return;
    crashed.add(sessionId);
    giveUp();
  });
  /** Waits for what the browser is to tell, by a number of its own. */
  const answered = (id: number, session?: string): Promise<Answer> =>
    new Promise((resolve, reject) => {
      waiting.set(id, { resolve, reject, session });
      giveUp();
    });

  const send: Chromium["send"] = (method, params = {}, session) => {
    last += 1;
    if (silent(session) === null)
      toChild.write(`${JSON.stringify({ id: last, method, params, ...(session && { sessionId: session }) })}\0`);
    return answered(last, session);
  };
  const heard: Chromium["heard"] = (method, session, is = () => true) => {
    last += 1;
    const id = last;
    const listener = (event: Event): void => {
      if (event.method !== method || (session !== undefined && event.sessionId !== session) || !is(event)) return;
      listeners.delete(listener);
      waiting.get(id)?.resolve(event);
      waiting.delete(id);
    };
    listeners.add(listener);
    return answered(id, session) as Promise<Event>;
  };
  // Without this the browser tells of a crash only to whoever has joined the page.
  await send("Target.setDiscoverTargets", { discover: true });

  const known = new Set<string>();
  const joined = async (target: string): Promise<Tab> => {
    known.add(target);
    const { sessionId } = await send("Target.attachToTarget", { targetId: target, flatten: true });
    const session = sessionId as string;
    await send("Inspector.enable", {}, session);
    await send("Page.enable", {}, session);
    await send("Runtime.enable", {}, session);
    const run: Tab["run"] = async (expression) => {
      const how = { expression, userGesture: true, awaitPromise: true, returnByValue: true };
      const got = await send("Runtime.evaluate", how, session);
      if (got.exceptionDetails !== undefined) throw new Error(JSON.stringify(got.exceptionDetails));
      return (got.result as Answer).value;
    };
    return {
      target,
      session,
      run,
      async go(address) {
        const loaded = heard("Page.loadEventFired", session);
        await Promise.all([send("Page.navigate", { url: address }, session), loaded]);
      },
    };
  };

  return {
    send,
    heard,
    async appears(is) {
      for (;;) {
        const { targetInfos } = await send("Target.getTargets");
        const pages = targetInfos as readonly { readonly targetId: string; readonly url: string }[];
        const next = pages.find(({ targetId, url }) => !known.has(targetId) && is(url));
        if (next !== undefined) return joined(next.targetId);
        if (anyCrashed) throw new Error("a page crashed");
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
    },
    async tab(address) {
      const { targetId } = await send("Target.createTarget", { url: "about:blank" });
      const tab = await joined(targetId as string);
      await tab.go(address);
      return tab;
    },
    sites,
    async close() {
      await send("Browser.close").catch(() => {});
      await ended;
      server.closeAllConnections();
      server.close();
      rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}
