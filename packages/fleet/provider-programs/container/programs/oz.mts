import { parsed } from "../../src/wire.ts";
import { type Adapter, byCommand, fields, pageIn, reasonOf, together } from "../adapter.mts";

/** Written by its published source: the program's own host gives it to nobody here. */
export const adapter: Adapter = {
  version: ["oz", "--version"],
  // Without a place for secrets on the machine, a file for each, named by what it holds.
  keeps: [{ folder: ".local/state/warp-terminal/", names: /-User$/ }],
  keyName: "WARP_API_KEY",

  signIn: (run) =>
    byCommand(run, { argv: ["oz", "login"] }, (text) => {
      const page = pageIn(text);
      return page === null ? null : { page, codeToType: text.match(/enter this code: (\S+)/)?.[1] ?? null };
    }),

  async *answer(run, ask) {
    const argv = [
      "oz",
      "agent",
      "run",
      "--output-format=ndjson",
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
      `--prompt=${together(ask)}`,
    ];
    const program = run.start({ argv });
    program.feed("");
    let besides = "";
    for await (const line of program.lines()) {
      const { type, text } = fields(parsed(line));
      if (type === "agent" && typeof text === "string") yield { kind: "text", text };
      else if (typeof type === "string" && type.startsWith("tool_")) yield { kind: "tool" };
      else if (type === undefined) besides = `${besides}${line}\n`.slice(-16_384);
    }
    // It says that an answer ended by its own end alone.
    yield (await program.exited) === 0
      ? { kind: "done", whole: null }
      : { kind: "failed", code: reasonOf(besides + program.text) };
  },

  signOut: ["oz", "logout"],
};
