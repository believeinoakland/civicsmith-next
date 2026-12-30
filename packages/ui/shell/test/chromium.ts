// A real Chromium for these tests, driven by its own debugging protocol over a pipe, against a server on this machine.

import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Readable, Writable } from "node:stream";

const PROGRAM = [process.env.CHROMIUM, "/opt/pw-browsers/chromium", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(
  (path) => path !== undefined && existsSync(path),
);

/** What Chromium answers a question that was under way as its page was left for another, or loaded anew. */
const LOADED_ANEW = /^(?:Inspected target navigated or closed|Execution context was destroyed\.?)$/;

type Answer = { readonly [key: string]: unknown };
type Event = { readonly method: string; readonly params: Answer; readonly sessionId?: string };

export type Tab = {
  /** Evaluates an expression in the page and answers its value. */
  readonly run: <T>(expression: string) => Promise<T>;
  /** Waits until an expression is true, and fails by its text when it is not within ten seconds. */
  readonly until: (expression: string) => Promise<void>;
  readonly go: (address: string) => Promise<void>;
  readonly send: (method: string, params?: object) => Promise<Answer>;
  /** What the page threw and nobody caught. */
  readonly threw: string[];
  readonly close: () => Promise<void>;
};
export type Chromium = { readonly tab: () => Promise<Tab>; readonly close: () => Promise<void> };

export async function chromium(): Promise<Chromium> {
  if (PROGRAM === undefined) throw new Error("these tests need Chromium: name its program in CHROMIUM");
  const profile = mkdtempSync(join(tmpdir(), "ui-shell-profile-"));
  const child: ChildProcess = spawn(
    PROGRAM,
    [
      "--headless=new",
      "--remote-debugging-pipe",
      `--user-data-dir=${profile}`,
      "--no-proxy-server",
      "--no-first-run",
      "--disable-background-networking",
      "--disable-component-update",
      "--window-size=1200,900",
      ...(process.getuid?.() === 0 ? ["--no-sandbox"] : []),
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] },
  );
  const [toChild, fromChild] = [child.stdio[3] as Writable, child.stdio[4] as Readable];
  const ended = new Promise<void>((resolve) => child.once("exit", () => resolve()));
  let last = 0;
  type Wait = { resolve: (value: Answer) => void; reject: (error: Error) => void; session?: string | undefined };
  const waiting = new Map<number, Wait>();
  const listeners = new Set<(event: Event) => void>();
  let held: Buffer[] = [];
  fromChild.on("data", (chunk: Buffer) => {
    let from = 0;
    for (let at = chunk.indexOf(0); at !== -1; at = chunk.indexOf(0, from)) {
      const told = JSON.parse(Buffer.concat([...held, chunk.subarray(from, at)]).toString());
      held = [];
      from = at + 1;
      if (told.id === undefined) for (const listener of listeners) listener(told);
      else if (told.error === undefined) waiting.get(told.id)?.resolve(told.result);
      else waiting.get(told.id)?.reject(new Error(told.error.message));
      waiting.delete(told.id);
    }
    held.push(chunk.subarray(from));
  });
  // Neither a browser that has ended nor a page whose process has crashed answers any more: what waits for one fails.
  let hasEnded = false;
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
  const send = (method: string, params: object = {}, session?: string): Promise<Answer> => {
    last += 1;
    if (silent(session) === null)
      toChild.write(`${JSON.stringify({ id: last, method, params, ...(session && { sessionId: session }) })}\0`);
    return answered(last, session);
  };

  return {
    async tab() {
      // Each tab is a browser of its own, so that no test finds what another kept.
      const { browserContextId } = await send("Target.createBrowserContext");
      const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
      const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
      const session = sessionId as string;
      const threw: string[] = [];
      listeners.add((event) => {
        if (event.sessionId !== session || event.method !== "Runtime.exceptionThrown") return;
        threw.push(JSON.stringify((event.params as { exceptionDetails: unknown }).exceptionDetails));
      });
      await send("Inspector.enable", {}, session);
      await send("Page.enable", {}, session);
      await send("Runtime.enable", {}, session);
      const run = async <T>(expression: string): Promise<T> => {
        const got = await send(
          "Runtime.evaluate",
          { expression, userGesture: true, awaitPromise: true, returnByValue: true },
          session,
        );
        if (got.exceptionDetails !== undefined) throw new Error(JSON.stringify(got.exceptionDetails));
        return (got.result as Answer).value as T;
      };
      return {
        run,
        threw,
        async until(expression) {
          const from = Date.now();
          // A page that loads anew, by itself, while it is asked answers nothing: it isn't so yet.
          const isSo = (): Promise<boolean> =>
            run<boolean>(`Boolean(${expression})`).catch((error: unknown) => {
              if (error instanceof Error && LOADED_ANEW.test(error.message)) return false;
              throw error;
            });
          while (!(await isSo())) {
            if (Date.now() - from > 10_000)
              throw new Error(`never: ${expression}\n${threw.join("\n")}\n${await run("document.body.innerText")}`);
            await new Promise((resolve) => setTimeout(resolve, 15));
          }
        },
        async go(address) {
          last += 1;
          const id = last;
          const loaded = answered(id, session);
          const listener = (event: Event): void => {
            if (event.sessionId !== session || event.method !== "Page.loadEventFired") return;
            listeners.delete(listener);
            waiting.get(id)?.resolve({});
            waiting.delete(id);
          };
          listeners.add(listener);
          await Promise.all([send("Page.navigate", { url: address }, session), loaded]);
        },
        send: (method, params) => send(method, params, session),
        async close() {
          await send("Target.disposeBrowserContext", { browserContextId });
        },
      };
    },
    async close() {
      await send("Browser.close").catch(() => {});
      await ended;
      rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}
