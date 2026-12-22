import { Acp } from "../acp.mts";
import { type Adapter, byLines, orMoment, PAGE_MS } from "../adapter.mts";
import { messages } from "../messages.mts";

export const adapter: Adapter = {
  version: ["codebuddy", "--version"],
  keeps: [".local/share/CodeBuddyExtension/Data/Public/auth/"],
  env: { DISABLE_AUTOUPDATER: "1", DISABLE_TELEMETRY: "1" },

  async signIn(run) {
    const acp = new Acp(run, { argv: ["codebuddy", "--acp"] });
    const page = new Promise<string | null>((resolve) => {
      acp.onMessage((method, { authUrl }) => {
        if (method === "_codebuddy.ai/authUrl" && typeof authUrl === "string") resolve(authUrl);
      });
      setTimeout(() => resolve(null), PAGE_MS).unref();
      void acp.program.exited.then(() => resolve(null));
    });
    let stands: "done" | "waiting" | "refused" = "waiting";
    const ended = acp
      .initialize()
      .then(() => acp.call("authenticate", { methodId: "external" }))
      .then(
        () => {
          stands = "done";
        },
        () => {
          stands = "refused";
        },
      );
    const shown = await Promise.race([page, ended.then(() => null)]);
    if (shown === null) return null;
    return {
      page: shown,
      codeToType: null,
      async finish() {
        await orMoment(ended);
        return stands;
      },
    };
  },

  async *answer(run, ask) {
    const argv = [
      "codebuddy",
      "-p",
      "--output-format=stream-json",
      "--include-partial-messages",
      "--no-session-persistence",
      "--max-turns=1",
      "--tools=",
      "--strict-mcp-config",
      ...(ask.instructions === ""
        ? []
        : [`--system-prompt-file=${await run.write("work/instructions.txt", ask.instructions)}`]),
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
    ];
    // Its first line lists every tool it has, also when it offers none; and it says `end_turn` of an answer cut short.
    yield* byLines(run, { argv }, ask.prompt, messages({ listsOffered: false, inPieces: true, statesEnd: false }));
  },

  signOut: null,
};
