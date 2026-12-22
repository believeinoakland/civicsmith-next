import { type Adapter, byCommand, pageIn } from "../adapter.mts";
import { byChat, serving } from "../chat.mts";

export const adapter: Adapter = {
  version: ["hermes", "--version"],
  keeps: [".hermes/auth.json"],

  signIn: (run) =>
    byCommand(run, { argv: ["hermes", "auth", "add", "nous", "--type", "oauth", "--no-browser"] }, (text) => {
      const page = pageIn(text.split("To continue:")[1] ?? "");
      const code = text.match(/enter code:\s*(\S+)/)?.[1];
      return page === null || code === undefined ? null : { page, codeToType: code };
    }),

  // Its proxy sends a request on to the provider with the sign-in added, and is no agent: it has no tools.
  async *answer(run, ask) {
    const base = await serving(run, (port) => ({
      argv: ["hermes", "proxy", "start", "--provider", "nous", "--host", "127.0.0.1", "--port", String(port)],
    }));
    if (base === null) yield { kind: "failed", code: "program-failed" };
    else yield* byChat(base, ask);
  },

  signOut: ["hermes", "logout", "--provider", "nous"],
};
