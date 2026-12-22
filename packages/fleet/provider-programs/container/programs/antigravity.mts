import { type Adapter, byPasting, byWhole, together } from "../adapter.mts";

export const adapter: Adapter = {
  version: ["agy", "--version"],
  keeps: [".gemini/antigravity-cli/", ".gemini/oauth_creds.json"],
  // It prints the page, rather than open a browser, where it finds itself reached from another machine.
  env: { SSH_CONNECTION: "127.0.0.1 1 127.0.0.1 22", SSH_TTY: "/dev/pts/0", AGY_CLI_DISABLE_AUTO_UPDATE: "true" },
  signIn: (run) =>
    byPasting(
      run,
      { argv: ["agy"] },
      async () =>
        (await run.read(".gemini/oauth_creds.json")) !== null ||
        (await run.read(".gemini/antigravity-cli/antigravity-oauth-token")) !== null,
    ),
  answer: (run, ask) =>
    byWhole(
      run,
      ["agy", "--output-format=json", ...(ask.model === null ? [] : [`--model=${ask.model}`]), "-p", together(ask)],
      "",
    ),
  signOut: null,
};
