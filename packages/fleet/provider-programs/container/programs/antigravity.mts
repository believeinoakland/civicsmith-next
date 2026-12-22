import { type Adapter, byPasting, byWhole, geminiObject, together, written } from "../adapter.mts";

/** Where others report its token, and where it was before. */
const TOKENS = [".gemini/antigravity-cli/antigravity-oauth-token", ".gemini/oauth_creds.json"] as const;

export const adapter: Adapter = {
  version: ["agy", "--version"],
  keeps: TOKENS,
  // It prints the page, rather than open a browser, where it finds itself reached from another machine.
  env: { SSH_CONNECTION: "127.0.0.1 1 127.0.0.1 22", SSH_TTY: "/dev/pts/0", AGY_CLI_DISABLE_AUTO_UPDATE: "true" },
  signIn: (run) =>
    byPasting(run, { argv: ["agy"] }, async () =>
      (await Promise.all(TOKENS.map((path) => written(run, path)))).includes(true),
    ),
  answer(run, ask) {
    const text = together(ask);
    const argv = [
      "agy",
      "--output-format=json",
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
      "-p",
      // Begun on a line of its own, a text that begins as an option does is not taken for one.
      text.startsWith("-") ? `\n${text}` : text,
    ];
    return byWhole(run, argv, "", geminiObject);
  },
  signOut: null,
};
