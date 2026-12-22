import { type Adapter, type Run, soon } from "../adapter.mts";
import { asking, byChat, serving } from "../chat.mts";

const serve = (run: Run) =>
  serving(run, (port) => ({ argv: ["ollama", "serve"], env: { OLLAMA_HOST: `127.0.0.1:${port}` } }));

export const adapter: Adapter = {
  version: ["ollama", "--version"],
  // A key pair it makes when it first serves; the provider knows the member by the public half.
  keeps: [".ollama/id_ed25519", ".ollama/id_ed25519.pub"],

  async signIn(run) {
    const base = await serve(run);
    if (base === null) return null;
    const me = () => asking(`${base}/api/me`, { method: "POST" });
    const { signin_url } = (await me()).said;
    if (typeof signin_url !== "string") return null;
    return {
      page: signin_url,
      codeToType: null,
      finish: () => soon(async () => ((await me()).status === 200 ? "done" : "waiting")),
    };
  },

  // It serves models and is no agent: it has no tools, and the only models it can reach here are its provider's.
  async *answer(run, ask) {
    const base = await serve(run);
    if (base === null) yield { kind: "failed", code: "program-failed" };
    else yield* byChat(base, ask);
  },

  async signOut(run) {
    const base = await serve(run);
    return base !== null && (await asking(`${base}/api/signout`, { method: "POST" })).status === 200;
  },
};
