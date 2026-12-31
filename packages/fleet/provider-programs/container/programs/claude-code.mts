import { type Adapter, byLines, byPasting } from "../adapter.mts";
import { messages } from "../messages.mts";

export const adapter: Adapter = {
  version: ["claude", "--version"],
  keeps: [".claude/.credentials.json", ".claude.json"],
  // By `-p` a key in its environment is always used, before any sign-in, and what is used is then charged to the key's
  // account. So it is there only where the member gave a key in place of a sign-in, and never beside one.
  // https://code.claude.com/docs/en/authentication, "Authentication precedence"
  keyName: "ANTHROPIC_API_KEY",
  env: { CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1", DISABLE_AUTOUPDATER: "1" },

  signIn: (run) => byPasting(run, { argv: ["claude", "auth", "login"] }, null),

  async *answer(run, ask) {
    const argv = [
      "claude",
      "-p",
      "--output-format=stream-json",
      "--verbose",
      "--include-partial-messages",
      "--no-session-persistence",
      "--max-turns=1",
      "--tools=",
      "--strict-mcp-config",
      "--setting-sources=",
      "--disable-slash-commands",
      ...(ask.instructions === ""
        ? []
        : [`--system-prompt-file=${await run.write("work/instructions.txt", ask.instructions)}`]),
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
    ];
    yield* byLines(run, { argv }, ask.prompt, messages({ listsOffered: true, inPieces: true, statesEnd: true }));
  },

  signOut: ["claude", "auth", "logout"],
};
