// The Worker's entry. The main program reaches its default export through a service binding, and it hosts the class that
// runs one container for each test. No other file imports this one.

import { type TestCallsBinding, testCalls } from "@civicsmith/fleet-keyholder";
import { Container, ContainerProxy, type OutboundHandlerContext } from "@cloudflare/containers";
import { answerFor, handle } from "./handler.ts";
import { Holder, type WayOut } from "./holder.ts";
import { sentWithKey } from "./keyed.ts";

// The platform finds it by name beside the class that needs it.
export { ContainerProxy };

/** The name of the way out by the keyholder. */
const WITH_KEY = "withKey";

/** What the tester is installed with. */
export interface Env {
  readonly TESTS?: DurableObjectNamespace<AiTest>;
  /** The keyholder's door for a tester (its `workerConfiguration.testerEntrypoint`). */
  readonly KEYHOLDER?: TestCallsBinding;
  /** The address of Civicsmith's service. */
  readonly SERVICE_ADDRESS?: string;
  /** The public half of the key results are sealed to. */
  readonly RESULTS_KEY?: string;
  /** The build, as it was installed. */
  readonly VERSION?: string;
}

/** A test and its container, which has no way out but to the hosts it was allowed. The platform ends the container's
 *  TLS here, so each request passes in the clear: it is sent on as it came, by the keyholder where the AI asks for a key,
 *  and nothing of it is read, kept or logged. */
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
      allow: (way) => this.#allow(way),
      ask: (path, init) => this.containerFetch(`http://container${path}`, init),
      destroy: () => this.#end(),
    },
    keys: testCalls(this.env.KEYHOLDER),
    now: () => Date.now(),
    limit: (ms) => AbortSignal.timeout(ms),
    tendIn: async (seconds) => {
      await this.schedule(seconds, "tend");
    },
  });

  async #allow(way: WayOut): Promise<void> {
    const { ai, service } = way?.hosts ?? { ai: null, service: null };
    const byKeyholder = ai !== null && way !== null && way.key !== null;
    // Set before the host is allowed, so that no call to it goes past the keyholder.
    await this.setOutboundByHosts(byKeyholder ? { [ai]: { method: WITH_KEY, params: { test: way.key } } } : {});
    await this.setAllowedHosts([ai, service].filter((host) => host !== null));
  }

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

  /** Called when `tendIn` has it so. */
  tend(): Promise<void> {
    return this.#holder.tend();
  }
}
// A redirect goes back to the container, whose next request is judged as this one was.
// Both are assigned here, since a static field would hide the accessor it is to go through.
AiTest.outbound = (request: Request) => fetch(request, { redirect: "manual" });
AiTest.outboundHandlers = {
  [WITH_KEY]: (request: Request, env: Env, { params }: OutboundHandlerContext<{ readonly test: string }>) =>
    sentWithKey(testCalls(env.KEYHOLDER), params.test, request),
};

export default {
  fetch: (request, env) => {
    const { TESTS } = env;
    return handle(
      {
        test: TESTS === undefined ? null : (id) => TESTS.get(TESTS.idFromName(id)),
        hasKeyholder: env.KEYHOLDER !== undefined,
        service: env.SERVICE_ADDRESS,
        resultsKey: env.RESULTS_KEY,
        build: env.VERSION,
      },
      request,
    );
  },
} satisfies ExportedHandler<Env>;
