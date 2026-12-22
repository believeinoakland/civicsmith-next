import { programLimits } from "../../src/programs.ts";
import {
  type Adapter,
  byWhole,
  type Fields,
  fields,
  type Heard,
  list,
  PAGE_MS,
  pageIn,
  soon,
  useApart,
  written,
} from "../adapter.mts";

const CONFIG = ".mmx/config.json";

/** The provider's message, as it is printed. */
function hears({ content, stop_reason, usage }: Fields): readonly Heard[] | null {
  const blocks = list(content).map(fields);
  if (blocks.some(({ type }) => /tool_use/.test(String(type)))) return [{ kind: "tool" }];
  const text = blocks
    .map((block) => (block.type === "text" && typeof block.text === "string" ? block.text : ""))
    .join("");
  if (text === "") return null;
  const { input_tokens, cache_read_input_tokens, cache_creation_input_tokens, output_tokens } = fields(usage);
  return [
    { kind: "text", text },
    useApart(input_tokens, cache_read_input_tokens, cache_creation_input_tokens, output_tokens),
    { kind: "done", whole: typeof stop_reason === "string" ? stop_reason !== "max_tokens" : null },
  ];
}

export const adapter: Adapter = {
  version: ["mmx", "--version"],
  keeps: [CONFIG],

  // It signs in only at a terminal, though it asks nothing there.
  async signIn(run) {
    const argv = ["mmx", "auth", "login", "--recommend", "--region=global"];
    const program = run.start({ argv, terminal: true }).listen();
    const found = await program.until((text) => {
      const code = text.match(/Code:\s+(\S+)/)?.[1];
      const page = pageIn(text);
      return page === null || code === undefined ? null : { page, codeToType: code };
    }, PAGE_MS);
    if (found === null) return null;
    return {
      ...found,
      finish: () =>
        soon(async () => {
          const ended = program.child.exitCode !== null;
          if ((await written(run, CONFIG)) && (await run.read(CONFIG))?.includes('"oauth"') === true) return "done";
          return ended ? "refused" : "waiting";
        }),
    };
  },

  // A client of the provider's models and no agent: it has no tools. In pieces it prints the text alone, and an answer cut
  // at the length it must be given reads as a whole one; so the message is taken entire, which says why it ended.
  answer: (run, ask) =>
    byWhole(
      run,
      [
        "mmx",
        "text",
        "chat",
        "--messages-file=-",
        "--output=json",
        "--non-interactive",
        "--no-color",
        "--max-tokens=32000",
        `--timeout=${programLimits.answerMs / 1000}`,
        ...(ask.model === null ? [] : [`--model=${ask.model}`]),
      ],
      JSON.stringify([
        ...(ask.instructions === "" ? [] : [{ role: "system", content: ask.instructions }]),
        { role: "user", content: ask.prompt },
      ]),
      hears,
    ),

  signOut: ["mmx", "auth", "logout", "--yes", "--non-interactive"],
};
