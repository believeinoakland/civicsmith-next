import { type Adapter, type Run, soon } from "../adapter.mts";
import { asking, byChat, serving } from "../chat.mts";

const BASE = "http://127.0.0.1:11434";

const serve = (run: Run) => serving(run, { argv: ["ollama", "serve"] }, BASE);

export const adapter: Adapter = {
  version: ["ollama", "--version"],
  // A key pair it makes when it first serves; the provider knows the member by the public half.
  keeps: [".ollama/id_ed25519", ".ollama/id_ed25519.pub"],

  async signIn(run) {
    if ((await serve(run)) === null) return null;
    const me = () => asking(`${BASE}/api/me`, { method: "POST" });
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
    if ((await serve(run)) === null) yield { kind: "failed", code: "program-failed" };
    else yield* byChat(BASE, ask);
  },

  async signOut(run) {
    return (await serve(run)) !== null && (await asking(`${BASE}/api/signout`, { method: "POST" })).status === 200;
  },
};
