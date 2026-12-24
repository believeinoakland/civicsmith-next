import { byAcpLogout, plain } from "../acp.mts";
import { type Adapter, byCommand, byLines, list, pageIn } from "../adapter.mts";

const CREDENTIALS = ".kimi-code/credentials/kimi-code.json";

export const adapter: Adapter = {
  version: ["kimi", "--version"],
  // Its settings name the plan's models and where the sign-in is, without which it knows of neither.
  keeps: [CREDENTIALS, ".kimi-code/config.toml", ".kimi-code/device_id"],
  env: {
    KIMI_DISABLE_TELEMETRY: "1",
    KIMI_CODE_NO_AUTO_UPDATE: "1",
    // At a limit of the plan's it else tries on for minutes.
    KIMI_LOOP_MAX_ATTEMPTS_PER_STEP: "2",
  },

  signIn: (run) =>
    byCommand(run, { argv: ["kimi", "login"] }, (text) => {
      const page = pageIn(text);
      const code = text.match(/enter code: (\S+)/)?.[1];
      return page === null || code === undefined ? null : { page, codeToType: code };
    }),

  // Its other way to be asked, a protocol, puts its own words on a failing provider into the answer.
  async *answer(run, ask) {
    // An agent of ours, whose words are all the model is told, and whose empty list offers it no tool.
    // It puts values of its own where `${` and a name stand, unless a sign of no width parts the two.
    const told = ask.instructions.trim().replaceAll("${", "$\u200b{") || "Answer what you are asked.";
    const agent = `---\nname: host\ndescription: host\ntools: []\n---\n${told}\n`;
    const argv = [
      "kimi",
      "--output-format=stream-json",
      `--agent-file=${await run.write("work/agent.md", agent)}`,
      ...(ask.model === null ? [] : [`--model=${ask.model.includes("/") ? "" : "kimi-code/"}${ask.model}`]),
      // It would work at a prompt that begins with `/goal` until it held the goal to be met.
      `--prompt=${plain(ask.prompt)}`,
    ];
    for await (const heard of byLines(run, { argv }, "", ({ role, type, content, tool_calls }) => {
      if (role === "tool" || list(tool_calls).length > 0) return [{ kind: "tool" }];
      if (role === "assistant" && typeof content === "string") return [{ kind: "text", text: content }];
      // The last line of an answer. Of one cut at a length it says nothing.
      return type === "session.resume_hint" ? [{ kind: "done", whole: null }] : [];
    })) {
      // Of a sign-in no longer honored it says only that it failed, and takes what was in the file out of it.
      const isOut = heard.kind === "failed" && (await run.holds(CREDENTIALS, '"refresh_token": ""'));
      yield isOut ? { kind: "failed", code: "signed-out" } : heard;
    }
  },

  signOut: (run) => byAcpLogout(run, { argv: ["kimi", "acp"] }),
};
