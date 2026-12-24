import { byAcpLogout, plain } from "../acp.mts";
import {
  type Adapter,
  byCommand,
  byLines,
  byShell,
  type Heard,
  list,
  pageIn,
  type Run,
  reasonOf,
} from "../adapter.mts";

const CREDENTIALS = ".kimi-code/credentials/kimi-code.json";

/** Of a request its provider refused, it prints that the turn failed, and why in the session's log alone: the kind of
 *  failure, the provider's words and the status. The home folder has one session, that of this answer. */
const WHY =
  'sed -n "s/.* llm request failed .* errorName=//p" "$HOME"/.kimi-code/sessions/*/*/logs/kimi-code.log | tail -n 1 > "$HOME/work/why.txt"';

/** The longest wait it is left to: its provider may ask for hours, which it waits out in silence. */
const WAIT_MS = 60_000;

const why = async (run: Run): Promise<Heard> => {
  await byShell(run, WHY);
  return { kind: "failed", code: reasonOf((await run.read("work/why.txt")) ?? "") };
};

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
    for await (const heard of byLines(run, { argv }, "", ({ role, type, content, tool_calls, ...step }) => {
      if (role === "tool" || list(tool_calls).length > 0) return [{ kind: "tool" }];
      if (role === "assistant" && typeof content === "string") return [{ kind: "text", text: content }];
      if (type === "turn.step.retrying" && Number(step.delay_ms) > WAIT_MS) {
        return [{ kind: "failed", code: reasonOf(`${step.error_name} ${step.status_code} ${step.error_message}`) }];
      }
      // The last line of an answer. Of one cut at a length it says nothing.
      return type === "session.resume_hint" ? [{ kind: "done", whole: null }] : [];
    })) {
      if (heard.kind !== "failed") yield heard;
      // Of a sign-in it can no longer renew it takes what was in the file out of it.
      else if (await run.holds(CREDENTIALS, '"refresh_token": ""')) yield { kind: "failed", code: "signed-out" };
      else yield heard.code === "program-failed" ? await why(run) : heard;
    }
  },

  signOut: (run) => byAcpLogout(run, { argv: ["kimi", "acp"] }),
};
