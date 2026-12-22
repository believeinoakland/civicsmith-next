// The container of one of the Worker's objects: started when it is first needed, spoken to over plain connections, and
// ended once nobody has used it for a while.

import { browserLimitsImpl as limits } from "./limits.ts";
import { type Line, streamLine } from "./line.ts";
import { type Job, PORT } from "./wire.ts";

/** The platform's container, as far as it is used. */
export type Platform = Pick<
  Container,
  "running" | "images" | "start" | "monitor" | "destroy" | "getTcpPort" | "setInactivityTimeout"
>;

/** What an object works with, all of it handed in. */
export type MachineDeps = {
  readonly platform: Platform | undefined;
  readonly size: "basic" | "standard-1";
  readonly now: () => number;
  readonly wait: (ms: number) => Promise<void>;
  readonly later: (work: Promise<unknown>) => void;
};

/** How long to wait before a container that does not answer yet is asked again. */
const AGAIN_MS = 200;

export class Machine {
  readonly #deps: MachineDeps;
  #starting: Promise<boolean> | null = null;
  #halting: Promise<void> | null = null;

  constructor(deps: MachineDeps) {
    this.#deps = deps;
  }

  get running(): boolean {
    return this.#deps.platform?.running === true;
  }

  /** Has the container up and answering, waiting for it no longer than it has to start. */
  up(): Promise<boolean> {
    this.#starting ??= this.#start().finally(() => {
      this.#starting = null;
    });
    return this.#starting;
  }

  async #start(): Promise<boolean> {
    const { platform, size, now, later } = this.#deps;
    if (platform === undefined) return false;
    const until = now() + limits.startMs;
    // One that is being ended is no longer there to be asked: the next is started once it has gone.
    await this.#halting;
    // One found running may be ending by itself.
    const found = platform.running;
    try {
      if (!platform.running) {
        const [image] = Object.values(platform.images);
        if (image === undefined) return false;
        // Its requests go straight to the internet: the platform's interception would send them on through a program
        // that names the team.
        // canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
        platform.start({ image, instance: size, enableInternet: true });
        // Watched so that its end is not an unhandled rejection; every line finds out for itself.
        later(platform.monitor().catch(() => {}));
        await platform.setInactivityTimeout(limits.idleMs + limits.awayMs);
      }
    } catch {
      return false;
    }
    while (now() < until) {
      const line = await this.#line({ t: "health" }, null);
      const said = await line?.next();
      line?.close();
      if (said?.head.t === "healthy") return true;
      if (!platform.running) return found && now() < until ? this.#start() : false;
      await this.#deps.wait(AGAIN_MS);
    }
    await this.halt();
    return false;
  }

  /** Asks one thing of the container, which must be up; answers the line it is done over, or `null` where the container
   *  is no longer there. */
  line(job: Job, bytes: Uint8Array | null): Promise<Line | null> {
    return this.#line(job, bytes);
  }

  async #line(job: Job, bytes: Uint8Array | null): Promise<Line | null> {
    try {
      const socket = this.#deps.platform?.getTcpPort(PORT).connect(`10.0.0.1:${PORT}`);
      if (socket === undefined) return null;
      socket.closed.catch(() => {});
      await socket.opened;
      const line = streamLine(socket);
      await line.send(job, bytes);
      return line;
    } catch {
      return null;
    }
  }

  async halt(): Promise<void> {
    if (!this.running) return;
    this.#halting ??= (this.#deps.platform?.destroy() ?? Promise.resolve())
      .catch(() => {})
      .finally(() => {
        this.#halting = null;
      });
    await this.#halting;
  }
}
