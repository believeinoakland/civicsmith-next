// The Worker's entry. The main program reaches its default export through a service binding, and it hosts the class that
// runs one container for each test. No other file imports this one.

import { Container, ContainerProxy } from "@cloudflare/containers";
import { answerFor, handle } from "./handler.ts";
import { Holder } from "./holder.ts";

// The platform finds it by name beside the class that needs it.
export { ContainerProxy };

/** What the tester is installed with. */
export interface Env {
  readonly TESTS?: DurableObjectNamespace<AiTest>;
  /** The address of Civicsmith's service. */
  readonly SERVICE_ADDRESS?: string;
  /** The public half of the key results are sealed to. */
  readonly RESULTS_KEY?: string;
  /** The build, as it was installed. */
  readonly VERSION?: string;
}

/** A test and its container, which has no way out but to the hosts it was allowed. The platform ends the container's
 *  TLS here, so each request passes in the clear with the key in it: it is sent on as it came, and nothing of it is read,
 *  kept or logged. */
// canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
export class AiTest extends Container<Env> {
  override defaultPort = 8080;
  /** How often a test is looked at with nobody asking. */
  override sleepAfter = "1m";
  override enableInternet = false;
  override interceptHttps = true;

  readonly #holder = new Holder({
    storage: this.ctx.storage,
    machine: {
      running: () => this.ctx.container?.running === true,
      allow: (hosts) => this.setAllowedHosts([...hosts]),
      ask: (path, init) => this.containerFetch(`http://container${path}`, init),
      destroy: () => this.#end(),
    },
    now: () => Date.now(),
    forgetIn: async (seconds) => {
      await this.schedule(seconds, "forget");
    },
  });

  async #end(): Promise<void> {
    if (this.ctx.container?.running === true) await this.destroy();
  }

  override fetch(request: Request): Promise<Response> {
    return answerFor(this.#holder, request);
  }

  /** Called each time a minute passes with no request, while the container runs. */
  override async onActivityExpired(): Promise<void> {
    if (!(await this.#holder.look())) await this.#end();
  }

  forget(): Promise<void> {
    return this.#holder.forget();
  }
}
// A redirect goes back to the container, whose next request is judged as this one was: none carries the key elsewhere.
// Assigned here, since a static field would hide the accessor it is to go through.
AiTest.outbound = (request: Request) => fetch(request, { redirect: "manual" });

export default {
  fetch: (request, env) => {
    const { TESTS } = env;
    return handle(
      {
        test: TESTS === undefined ? null : (id) => TESTS.get(TESTS.idFromName(id)),
        service: env.SERVICE_ADDRESS,
        resultsKey: env.RESULTS_KEY,
        build: env.VERSION,
      },
      request,
    );
  },
} satisfies ExportedHandler<Env>;
