import { byAcpLogout } from "../acp.mts";
import { type Adapter, byLines, endOf, fields, type Heard, PAGE_MS, soon, useApart } from "../adapter.mts";

/** Every tool it lists. The model is offered some, and among them one that finds the others: only with all of them taken
 *  away is it offered none. */
const TOOLS =
  "Read LS Execute Edit ApplyPatch Grep SearchSessions ReadSession Glob Create ExitSpecMode SpawnAgent CreateTask ReadTask ListTasks UpdateTask DeleteTask InterruptAgent RenameAgent ArchiveAgent ListAgents SendMessage RequestAttention MessageUser ListSessions ListOrganizationSessions ViewSession ViewOrganizationSession StartSession StartWorkstream MessageSession AnswerPrompt Watch Unwatch SetPrAutofix SetWorkstreamPrAutofix AskUser WithdrawAskUser WebSearch TodoWrite FetchUrl SlackPostFile SlackPostMessage SlackCreateOrUpdateCodeChannel SlackArchiveCodeChannel SlackListChannels DecisionModel GenerateDroid UpgradeSessionModel ListSettings StageSettingsChanges Script WaitForScript TaskOutput TaskStop ToolSearch Skill ProposeMission StartMissionRun EndFeatureRun DismissHandoffItems Task ConnectApp GenerateImage evals_runs_list evals_runs_read evals_runs_create evals_runs_cancel evals_datasets_list evals_datasets_read evals_datasets_checkout evals_datasets_review evals_datasets_import evals_datasets_publish evals_presets_list evals_presets_save computer_list computer_service_accounts_list computer_environment_setup work_item_link loop_create loop_list loop_pause loop_resume loop_cancel session_model analytics_effectiveness_usage analytics_effectiveness_render analytics_readiness_store ListAutomationTemplates CreateAutomation ListAutomations ReadAutomation EditAutomation DeleteAutomation RunAutomation ReadAutomationFiles EditAutomationFiles SetAutomationRunOutcome SendInboxMessage".split(
    " ",
  );

/** It writes the sign-in sealed, and what opens it beside it. */
const SIGN_IN = [".factory/auth.v2.file", ".factory/auth.v2.key"] as const;

export const adapter: Adapter = {
  version: ["droid", "--version"],
  keeps: SIGN_IN,
  keyName: "FACTORY_API_KEY",
  env: { FACTORY_DROID_AUTO_UPDATE_ENABLED: "false" },

  // It signs in from its own screen alone, which asks first, and stays up.
  async signIn(run) {
    const program = run.start({ argv: ["droid"], terminal: true }).listen();
    if ((await program.until((text) => (text.includes("Please login") ? true : null), PAGE_MS)) === null) return null;
    program.write("\r");
    const found = await program.until(
      (text) => text.match(/visit\s+(https:\/\/\S+)\s+and\s+enter\s+code\s+([A-Z0-9-]+)/),
      PAGE_MS,
    );
    if (found === null) return null;
    const [, page = "", code = ""] = found;
    return {
      page,
      codeToType: code,
      finish: () =>
        soon(async () => {
          if ((await Promise.all(SIGN_IN.map((path) => run.settled(path)))).every(Boolean)) return "done";
          return program.text.includes("Authentication failed") ? "refused" : "waiting";
        }),
    };
  },

  async *answer(run, ask) {
    const argv = [
      "droid",
      "exec",
      "--output-format=stream-json",
      // The provider keeps what a session holds unless it is told not to.
      "--no-cloud-sync",
      "--no-telemetry",
      "--disable-builtin-skills",
      `--remove-tools=${TOOLS.join(",")}`,
      ...(ask.instructions === ""
        ? []
        : [`--append-system-prompt-file=${await run.write("work/instructions.txt", ask.instructions)}`]),
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
    ];
    let pieces = 0;
    yield* byLines(run, { argv }, ask.prompt, ({ type, role, text, message, usage }): readonly Heard[] => {
      if (type === "tool_call" || type === "tool_result") return [{ kind: "tool" }];
      if (type === "message" && role === "assistant" && typeof text === "string") {
        // It has the model take up an answer cut at a length again, without end, each time as a message more.
        return ++pieces > 1 ? [{ kind: "done", whole: false }] : [{ kind: "text", text }];
      }
      if (type === "error") return [endOf(String(message))];
      if (type !== "completion") return [];
      const { input_tokens, cache_read_input_tokens, cache_creation_input_tokens, output_tokens } = fields(usage);
      return [
        useApart(input_tokens, cache_read_input_tokens, cache_creation_input_tokens, output_tokens),
        { kind: "done", whole: true },
      ];
    });
  },

  signOut: (run) => byAcpLogout(run, { argv: ["droid", "acp"] }),
};
