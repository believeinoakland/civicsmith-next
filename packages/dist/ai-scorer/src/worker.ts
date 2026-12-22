// The Worker's entry, on Civicsmith's own account. Every request goes to the one storage object that keeps the scorer's
// tables.
import { DurableObject } from "cloudflare:workers";
import { listActs } from "@civicsmith/dist-ai-list";
import { aiTester } from "@civicsmith/fleet-ai-tester";
import { keyholder } from "@civicsmith/fleet-keyholder";
import { resultsKeyOf } from "./open.ts";
import { AiScorer } from "./service.ts";

/** What the scorer is deployed with. Each but the first is optional, and what is missing is told by the acts. */
export interface Env {
  readonly SCORER: DurableObjectNamespace<AiScorerObject>;
  /** The private half of the key results are sealed to, a secret: 32 bytes of X25519 as base64url. */
  readonly RESULTS_KEY_PRIVATE?: string;
  /** The service that keeps the list, and the keeper's credential for it, a secret. */
  readonly LIST?: Fetcher;
  readonly KEEPER_CREDENTIAL?: string;
  /** The tester on this account, and the keyholder it is bound to. */
  readonly TESTER?: Fetcher;
  readonly KEYHOLDER?: Fetcher;
  /** The SHA-256 digest, in lowercase hexadecimal, of the scorer's own credential, drawn at random. */
  readonly CREDENTIAL_SHA256?: string;
  /** The build, as it was deployed. */
  readonly VERSION?: string;
}

export class AiScorerObject extends DurableObject<Env> {
  #made: Promise<AiScorer> | null = null;

  #scorer(): Promise<AiScorer> {
    this.#made ??= this.#open();
    return this.#made;
  }
  async #open(): Promise<AiScorer> {
    const { RESULTS_KEY_PRIVATE, LIST, KEEPER_CREDENTIAL, TESTER, KEYHOLDER, CREDENTIAL_SHA256, VERSION } = this.env;
    const reach = {
      address: "https://ai-list",
      fetch: async (address: string, init: RequestInit) => {
        if (LIST === undefined) throw new Error("no list's service is bound");
        return LIST.fetch(address, init);
      },
    };
    return new AiScorer({
      storage: this.ctx.storage,
      list: listActs(reach, KEEPER_CREDENTIAL ?? ""),
      tester: aiTester(TESTER ?? null, KEYHOLDER === undefined ? null : keyholder(KEYHOLDER)),
      key: RESULTS_KEY_PRIVATE
        ? ((await resultsKeyOf(RESULTS_KEY_PRIVATE)) ?? "results_key_malformed")
        : "results_key_absent",
      build: VERSION ?? null,
      credential: CREDENTIAL_SHA256 ?? null,
      clock: { now: () => Date.now() },
      randomness: { fill: (bytes) => void crypto.getRandomValues(bytes) },
    });
  }

  override async fetch(request: Request): Promise<Response> {
    return (await this.#scorer()).answer(request);
  }
  async upkeep(): Promise<void> {
    await (await this.#scorer()).upkeep();
  }
}

const one = (env: Env) => env.SCORER.get(env.SCORER.idFromName("ai-scorer"));

export default {
  fetch: (request, env) => one(env).fetch(request),
  async scheduled(_event, env): Promise<void> {
    await one(env).upkeep();
  },
} satisfies ExportedHandler<Env>;
