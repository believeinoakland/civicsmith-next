import { type Adapter, byCommand, byLines, pageIn, together } from "../adapter.mts";

/** The part of the provider's that answers a person who is not at its own screen. It runs on this machine; what it runs
 *  on the provider's, it is not asked for. */
export const adapter: Adapter = {
  version: ["oz", "--version"],
  // Without a place for secrets on the machine it keeps its sign-in in a file of its state folder.
  keeps: [{ folder: ".local/state/warp-terminal", names: /-User$/ }],
  env: { WARP_OUTPUT_FORMAT: "ndjson" },
  keyName: "WARP_API_KEY",

  signIn: (run) =>
    byCommand(run, { argv: ["oz", "login", "--output-format=text"] }, (text) => {
      const page = pageIn(text);
      return page === null ? null : { page, codeToType: null };
    }),

  async *answer(run, ask) {
    const argv = [
      "oz",
      "agent",
      "run",
      "--no-computer-use",
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
      `--prompt=${together(ask)}`,
    ];
    let hasSaid = false;
    yield* byLines(
      run,
      { argv },
      "",
      ({ type, text }) => {
        if (/^tool_/.test(String(type))) return [{ kind: "tool" }];
        if (type !== "agent" || typeof text !== "string") return [];
        hasSaid = true;
        return [{ kind: "text", text }];
      },
      () => hasSaid,
    );
  },

  signOut: ["oz", "logout"],
};
