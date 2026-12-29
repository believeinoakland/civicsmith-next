// The program started in a case's own object, and its entry over it, with the settings an installation would give.
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { type Installed, mainProgram, PATHS, type Release, type StoreObject, type Told } from "../../contract.ts";

export const HOME = "https://team.example.org";
export const CLAIM = "harbor-lantern-pickle-orbit-47-violet";
export const OPERATOR = "operator-token-of-these-cases-alone-0123456789";
export const PASSWORD = "a long password nobody published 7391";

export const RELEASE: Release = {
  build: "cases",
  checker: {
    version: "civicsmith-checker/1",
    sha256: "0".repeat(64) as Release["checker"]["sha256"],
    size: 1,
    name: "check-case.mjs",
    runs: { runtime: "node", from: "22" },
    releasedAt: "https://civicsmith.example.org/releases/cases/checker",
  },
  checkerAt: "/release/check-case.mjs",
  interfaceBuildAt: "/release/build.txt",
  list: { text: "", signature: "" },
  listKeys: [],
  feedWords: null,
};

export const { Store, worker, AssistantDesk } = mainProgram(RELEASE);

/** A namespace of one object, which is the one given. */
export const holding = (object: Pick<StoreObject, "fetch">): Installed["STORE"] => ({
  idFromName: (name: string) => name,
  get: () => object,
});

export const settings = (env: CasesEnv, more: Partial<Installed> = {}): Installed => ({
  STORE: null,
  STORE_NAME: "cases",
  CAPTURES: env.FILES,
  PUBLISHED: env.FILES,
  ADDRESS: HOME,
  SEAL_KEY: "a key secrets are sealed under, of these cases",
  SOURCE_KEY: "a key callers are digested under, of these cases",
  KNOCK_KEY: "a key knockers are digested under, of these cases",
  LINK_KEY: "a key removed links are marked under, of these cases",
  OPERATOR_TOKEN: OPERATOR,
  ...more,
});

/** Starts the program in the case's object, and returns what asks it as the platform would. The platform holds every
 *  event back until an object has started, and a case runs in one already, so the start is waited for here. `storage`
 *  stands in for the object's own. */
export async function started(
  state: DurableObjectState,
  env: CasesEnv,
  more: Partial<Installed> = {},
  storage: DurableObjectStorage = state.storage,
) {
  let starting: Promise<unknown> = Promise.resolve();
  const platform = {
    storage,
    waitUntil: (goingOn: Promise<unknown>) => state.waitUntil(goingOn),
    blockConcurrencyWhile: (first: () => Promise<unknown>) => {
      starting = first();
      return starting;
    },
  };
  const store = new Store(platform as never, settings(env, more));
  await starting;
  const installed = settings(env, { ...more, STORE: holding(store) });
  const ask = (path: string, init: RequestInit = {}) => worker.fetch(new Request(`${HOME}${path}`, init), installed);
  const post = (body: unknown, headers: Readonly<Record<string, string>> = {}, path: string = PATHS.ask) =>
    ask(path, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });
  return { store, ask, post, installed };
}

export const told = async (answer: Response): Promise<Told> => (await answer.json()) as Told;
/** The status and code a request is refused with. */
export const refusal = async (answer: Response): Promise<readonly [number, string]> => {
  const said = await told(answer);
  return [answer.status, said.ok ? "accepted" : said.code];
};
