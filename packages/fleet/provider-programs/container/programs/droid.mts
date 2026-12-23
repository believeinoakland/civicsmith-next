import { Acp } from "../acp.mts";
import { type Adapter, byLines, fields, orMoment, PAGE_MS, pageIn, reasonOf, useApart } from "../adapter.mts";

const SETTINGS = JSON.stringify({ cloudSessionSync: false });
/** A tool it has for a kind of run this is not, and so offers to no model here. Its command takes no empty list. */
const NO_TOOL = "EndFeatureRun";
/** The page the program had opened, as the image's own command to open one writes it. */
const OPENED = "work/opened";

export const adapter: Adapter = {
  version: ["droid", "--version"],
  keeps: [".factory/auth.v2.file", ".factory/auth.v2.key"],
  files: { ".factory/settings.json": SETTINGS },
  env: { FACTORY_DROID_AUTO_UPDATE_ENABLED: "false" },
  keyName: "FACTORY_API_KEY",

  // Its command signs in only on a screen of its own. By the protocol it has a browser opened on the page, with the code
  // to compare in its address, and says nothing more until the member has approved.
  async signIn(run) {
    const acp = new Acp(run, { argv: ["droid", "exec", "--output-format=acp"] });
    let stands: "done" | "waiting" | "refused" = "waiting";
    const ended = acp
      .initialize()
      .then(() => acp.call("authenticate", { methodId: "device-pairing" }))
      .then(
        () => {
          stands = "done";
        },
        () => {
          stands = "refused";
        },
      );
    for (const over = Date.now() + PAGE_MS; stands === "waiting" && Date.now() < over; ) {
      const page = pageIn((await run.read(OPENED)) ?? "");
      if (page !== null) {
        return {
          page,
          codeToType: new URL(page).searchParams.get("user_code"),
          async finish() {
            await orMoment(ended);
            return stands;
          },
        };
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return null;
  },

  // Not by the protocol, over which it heeds no word about its tools.
  async *answer(run, ask) {
    const argv = [
      "droid",
      "exec",
      "--output-format=stream-json",
      `--only-tools=${NO_TOOL}`,
      ...(ask.instructions === ""
        ? []
        : [`--append-system-prompt-file=${await run.write("work/instructions.md", ask.instructions)}`]),
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
    ];
    yield* byLines(run, { argv }, ask.prompt, ({ type, role, text, usage, message, completion_reason }) => {
      switch (type) {
        case "tool_call":
          return [{ kind: "tool" }];
        case "message":
          return role === "assistant" && typeof text === "string" ? [{ kind: "text", text }] : [];
        case "error":
          return [{ kind: "failed", code: reasonOf(String(message)) }];
        case "completion": {
          const { input_tokens, cache_read_input_tokens, cache_creation_input_tokens, output_tokens } = fields(usage);
          const use = useApart(input_tokens, cache_read_input_tokens, cache_creation_input_tokens, output_tokens);
          // Its pages name no reason for an answer cut at its length.
          return [use, { kind: "done", whole: completion_reason === "completed" ? true : null }];
        }
        default:
          return [];
      }
    });
  },
  signOut: null,
};
