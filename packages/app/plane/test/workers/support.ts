// The program started in a case's own object, and its entry over it, with the settings an installation would give.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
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
  lawyersPageAt: "/release/lawyers-page.txt",
  list: { text: "", signature: "" },
  listKeys: [],
  feedWords: null,
  fileRefusedWords: null,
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

// ---- a team with its founder ----

/** What stands in for the fleet's scanner, which finds nothing in any file. */
export async function findingNothing(given: RequestInfo, init?: RequestInit): Promise<Response> {
  const request = new Request(given, init);
  if (new URL(request.url).pathname !== "/scan")
    return Response.json({ ok: false, code: "route-unknown", build: null });
  const { targets } = (await request.json()) as { readonly targets: readonly { readonly digest: string }[] };
  const now = new Date().toISOString();
  const verdicts = targets.map(({ digest }) => ({
    result: "clean",
    digest,
    tool: "clamav",
    engine: "clamav",
    engineFamily: ["clamav"],
    engineVersion: "1.0",
    signatures: { main: 1, daily: 2, bytecode: 3, published: now },
    definitionsAt: null,
    scannedAt: now,
    latencyMs: 5,
    reference: null,
  }));
  return Response.json({ ok: true, verdicts });
}

export const FRAMED = { "content-type": "application/x-civicsmith-ask" };
/** Starts the program for a team's founder, with a scanner that finds nothing, and answers what does an op as a member,
 *  the founder unless another's cookie is given, and what brings the team a file of text. */
export async function member(state: DurableObjectState, env: Parameters<typeof started>[1]) {
  const { post, store } = await started(state, env, {
    CLAIM,
    PROFILES: '["oakland-alameda"]',
    FILE_SCANNER: { fetch: findingNothing } as never,
  });
  const claim = { oneTime: CLAIM, handle: "fay", password: PASSWORD };
  assert.ok((await told(await post({ op: "claim", args: claim }))).ok);
  const enter = async (handle: string): Promise<string> => {
    const entered = await post({ op: "sign_in", args: { handle, password: PASSWORD } });
    return entered.headers.getSetCookie()[0]?.split(";")[0] ?? "";
  };
  const fay = await enter("fay");
  const does = async <T>(op: string, args: object, file: string | null = null, cookie = fay): Promise<T> => {
    const line = JSON.stringify({ op, args, password: PASSWORD, ...(file === null ? {} : { bytesAt: ["bytes"] }) });
    const said = await told(
      file === null ? await post(line, { cookie }) : await post(`${line}\n${file}`, { ...FRAMED, cookie }),
    );
    assert.ok(said.ok, `${op}: ${JSON.stringify(said)}`);
    const value = said.value as { readonly written?: unknown };
    return (value.written ?? value) as T;
  };
  const bring = async (name: string, bytes: string) => {
    const { upload } = await does<{ upload: string }>("begin_upload", {
      sha256: createHash("sha256").update(bytes).digest("hex"),
      bytes: bytes.length,
      name,
      mediaType: null,
      arrival: { came: "given", from: "a clerk at the counter", where: null },
      evidence: "document",
      letter: "B",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo: null,
    });
    await does("put_upload_part", { upload, index: 0 }, bytes);
    const { document } = await does<{ document: string }>("finish_upload", { upload });
    const isRead = async () => {
      const { state } = await does<{ state: { text: string; complete?: string } }>("text_of", { document });
      return state.text === "read" && state.complete === "whole";
    };
    return { document, isRead };
  };
  return { post, store, fay, enter, does, bring };
}
