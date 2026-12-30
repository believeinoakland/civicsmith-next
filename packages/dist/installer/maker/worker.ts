// The maker's Worker: a throwaway program in the team's account, there while one image is made. It has one container,
// started from an image of Cloudflare's own that has Node in it, puts the program into it, and hands on what is asked. It
// answers nobody but whoever has its key, which this work drew.
import { type Asked, PORT, type Told } from "./wire.ts";

/** The platform's container, as far as it is used. */
type Container = {
  readonly running: boolean;
  start(options: { readonly entrypoint: readonly string[]; readonly enableInternet: boolean }): void;
  monitor(): Promise<void>;
  destroy(): Promise<void>;
  setInactivityTimeout(ms: number): Promise<void>;
  getTcpPort(port: number): { fetch(address: string, how: RequestInit): Promise<Response> };
};
type Context = { readonly container?: Container; waitUntil(work: Promise<unknown>): void };
type Env = {
  readonly KEY: string;
  readonly MAKER: { idFromName(name: string): object; get(id: object): { fetch(request: Request): Promise<Response> } };
};

/** What the container starts with: it takes the program, and lets that answer from then on. */
const BOOT = `const s=require("node:http").createServer((q,r)=>{const p=[];q.on("data",(d)=>p.push(d));q.on("end",async()=>{if(q.url!=="/program"){r.statusCode=404;return r.end()}require("node:fs").writeFileSync("/tmp/maker.mjs",Buffer.concat(p));const{handler}=await import("/tmp/maker.mjs");s.removeAllListeners("request");s.on("request",handler);r.end()})});s.listen(${PORT},"0.0.0.0")`;

/** How long the container goes on with nobody asking, in milliseconds; and how long and how often one that starts is
 *  asked whether it is up. */
const IDLE = 15 * 60_000;
const [STARTS, AGAIN] = [40, 500];

const IDLE_TOLD: Told = { is: "idle" };

export class Maker {
  readonly #context: Context;
  #starting: Promise<boolean> | null = null;

  constructor(context: Context) {
    this.#context = context;
  }

  async fetch(request: Request): Promise<Response> {
    const { container } = this.#context;
    const asked = (await request.json()) as Asked;
    if (container === undefined) return Response.json(IDLE_TOLD);
    if (asked.do === "make" && !container.running) {
      this.#starting ??= this.#start(container, asked.program).finally(() => {
        this.#starting = null;
      });
      this.#context.waitUntil(this.#starting);
    }
    if (this.#starting !== null && !(await this.#starting)) return Response.json(IDLE_TOLD);
    if (!container.running) return Response.json(IDLE_TOLD);
    const { program: _, ...rest } = { program: null, ...asked };
    const told = await this.#ask(container, "/", JSON.stringify(rest));
    return told?.ok === true ? new Response(told.body, { headers: HEADERS }) : Response.json(IDLE_TOLD);
  }

  async #start(container: Container, program: string): Promise<boolean> {
    container.start({ entrypoint: ["node", "-e", BOOT], enableInternet: true });
    // Watched so that its end is no unhandled rejection; whoever asks next finds it gone.
    this.#context.waitUntil(container.monitor().catch(() => {}));
    await container.setInactivityTimeout(IDLE).catch(() => {});
    for (let tried = 0; tried < STARTS; tried += 1) {
      const answer = await this.#ask(container, "/program", program);
      if (answer !== null) return answer.ok;
      if (!container.running) return false;
      await new Promise((resolve) => setTimeout(resolve, AGAIN));
    }
    // One without the program would never do anything: the next to ask starts another.
    await container.destroy().catch(() => {});
    return false;
  }

  async #ask(container: Container, path: string, body: string): Promise<Response | null> {
    try {
      return await container.getTcpPort(PORT).fetch(`http://maker${path}`, { method: "POST", body });
    } catch {
      return null;
    }
  }
}

const HEADERS = { "content-type": "application/json", "cache-control": "no-store" };

/** Whether two texts are the same, in a time that doesn't tell where they part. */
async function isSame(one: string, other: string): Promise<boolean> {
  const digests = await Promise.all(
    [one, other].map(
      async (text) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))),
    ),
  );
  const [first = new Uint8Array(), second = new Uint8Array()] = digests;
  return first.reduce((differs, byte, at) => differs | (byte ^ (second[at] ?? 0)), 0) === 0;
}

// canon:c08514 — No credential travels in a URL
export default {
  async fetch(request: Request, { KEY, MAKER }: Env): Promise<Response> {
    const brought = (request.headers.get("authorization") ?? "").replace(/^Bearer /, "");
    if (request.method !== "POST" || KEY === "" || !(await isSame(brought, KEY)))
      return new Response(null, { status: 404 });
    return MAKER.get(MAKER.idFromName("maker")).fetch(
      new Request("https://maker/", { method: "POST", body: request.body, duplex: "half" } as RequestInit),
    );
  },
};
