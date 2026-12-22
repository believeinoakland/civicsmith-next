// The Worker's entry, on Civicsmith's own account. The list is served straight from the file store, touching nothing
// that could be down with the rest; every other path goes to the one storage object that keeps the service's tables.
import { DurableObject } from "cloudflare:workers";
import { PASS_MARKS } from "@civicsmith/found-ai-gate";
import { AI_LIST_KEYS } from "@civicsmith/found-signatures";
import { LIST_FILE } from "./issue.ts";
import { refuse } from "./outcome.ts";
import { AI_LIST_ROUTES } from "./routes.ts";
import { AiListService, answered } from "./service.ts";
import { listKeyOf } from "./sign.ts";
import { toldWords } from "./words.ts";

/** What the service is deployed with. */
export interface Env {
  readonly FILES: R2Bucket;
  readonly SERVICE: DurableObjectNamespace<AiListObject>;
  /** The list key's file, a secret; nothing is signed without it. */
  // canon:t1np75 — There are four kinds of key: the release key, the recovery key, the ratify key and the list key
  readonly LIST_KEY?: string;
  /** The SHA-256 digests, in lowercase hexadecimal, of Bob's credential and the keeper's, each drawn at random. */
  readonly BOB_CREDENTIAL_SHA256?: string;
  readonly KEEPER_CREDENTIAL_SHA256?: string;
  /** Where Bob is written to, from which address, and the platform's own mail. */
  readonly BOB_ADDRESS?: string;
  readonly FROM_ADDRESS?: string;
  readonly MAIL?: SendEmail;
}

/** How long a list may be kept on its way: a mark reaches every copy that asks after that. */
const LIST_AGE = "public, max-age=300";

export class AiListObject extends DurableObject<Env> {
  #made: Promise<AiListService> | null = null;

  #service(): Promise<AiListService> {
    this.#made ??= this.#open();
    return this.#made;
  }
  async #open(): Promise<AiListService> {
    const { FILES, LIST_KEY, BOB_CREDENTIAL_SHA256, KEEPER_CREDENTIAL_SHA256 } = this.env;
    return new AiListService({
      storage: this.ctx.storage,
      files: FILES,
      // What needs no key goes on without one, and the act `state` says what is wrong.
      key: LIST_KEY === undefined ? "list_key_absent" : ((await listKeyOf(LIST_KEY)) ?? "list_key_malformed"),
      shippedKeys: AI_LIST_KEYS,
      marks: PASS_MARKS,
      tellBob: async (told) => {
        const { MAIL, BOB_ADDRESS, FROM_ADDRESS } = this.env;
        if (MAIL === undefined || BOB_ADDRESS === undefined || FROM_ADDRESS === undefined) return false;
        await MAIL.send({ to: BOB_ADDRESS, from: FROM_ADDRESS, ...toldWords(told) });
        return true;
      },
      credentials: { bob: BOB_CREDENTIAL_SHA256 ?? null, keeper: KEEPER_CREDENTIAL_SHA256 ?? null },
      clock: { now: () => Date.now() },
      randomness: { fill: (bytes) => void crypto.getRandomValues(bytes) },
    });
  }

  override async fetch(request: Request): Promise<Response> {
    return (await this.#service()).answer(request);
  }
  async upkeep(): Promise<void> {
    await (await this.#service()).upkeep();
  }
}

const one = (env: Env) => env.SERVICE.get(env.SERVICE.idFromName("ai-list"));

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);
    // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
    if (pathname === AI_LIST_ROUTES.list && request.method === "GET") {
      const file = await env.FILES.get(LIST_FILE).catch(() => null);
      if (file === null) return answered(refuse("files_unavailable"));
      return new Response(file.body, { headers: { "content-type": "application/json", "cache-control": LIST_AGE } });
    }
    // The service is handed the body and the credential, and nothing else that came with the request.
    const credential = request.headers.get("authorization");
    return one(env).fetch(`https://ai-list${pathname}`, {
      method: request.method,
      ...(credential === null ? {} : { headers: { authorization: credential } }),
      ...(request.body === null ? {} : { body: request.body }),
    });
  },
  async scheduled(_event, env): Promise<void> {
    await one(env).upkeep();
  },
} satisfies ExportedHandler<Env>;
