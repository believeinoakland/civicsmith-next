import { type Adapter, byLines, PAGE_MS, type Run, soon } from "../adapter.mts";
import { asking, serving } from "../chat.mts";
import { messages } from "../messages.mts";

/** Every tool of its own. The list takes them away before the model is told of any; its modes named safe and bare pass
 *  this setting over and leave some in, so neither is used. */
const TOOLS =
  "advisor agent artifact ask_user_question ask_user_question_async autofix_pr create_sub_session cron_create cron_delete cron_list display_image edit enter_plan_mode enter_worktree exec exit_plan_mode exit_worktree get_goal glob grep_search image_gen list_agents list_directory list_sub_sessions loop_wakeup lsp manage_memory mcp_events monitor notebook_edit omni_caption_audio omni_caption_image omni_clip_audio omni_clip_image omni_clip_video omni_convert_image omni_downsample_audio omni_downsample_image omni_downscale_video omni_extract_audio omni_extract_keyframes omni_ocr_image omni_recall_media_memory omni_transcribe_audio omni_understand_video_segments propose_goal prune_tool_result read_file read_mcp_resource record_artifact record_source report_findings request_shutdown run_shell_command save_memory search_memory send_message skill structured_output subscribe_mcp_event task_create task_list task_stop task_update team_create team_delete team_plan_approval todo_write tool_call tool_search update_goal wait_for_user_input wait_sub_sessions web_fetch web_search workflow write_file zoom_image".split(
    " ",
  );

const SETTINGS = JSON.stringify({
  general: { enableAutoUpdate: false },
  privacy: { usageStatisticsEnabled: false },
  memory: { enableManagedAutoMemory: false },
  tools: { disabled: TOOLS },
});

/** Its own local server, which signs in to a subscription without a screen; its command does so on one alone. */
const serve = (run: Run) =>
  serving(
    run,
    (port) => ({ argv: ["qwen", "serve", `--port=${port}`, "--hostname=127.0.0.1", "--no-web"] }),
    "/auth/subscription",
  );

export const adapter: Adapter = {
  version: ["qwen", "--version"],
  keeps: [".qwen/subscription_credentials.json"],
  files: { ".qwen/settings.json": SETTINGS },

  async signIn(run) {
    const base = await serve(run);
    if (base === null) return null;
    const flows = `${base}/auth/subscription/flows`;
    const { id } = (await asking(flows, { method: "POST", body: {} })).said;
    if (typeof id !== "string") return null;
    const flow = async () => (await asking(`${flows}/${encodeURIComponent(id)}`, { method: "GET" })).said;
    for (const over = Date.now() + PAGE_MS; Date.now() < over; ) {
      const { authorizationUrl, status } = await flow();
      if (typeof authorizationUrl === "string") {
        return {
          page: authorizationUrl,
          codeToType: null,
          finish: () =>
            soon(async () => {
              const now = await flow();
              if (now.status === "waiting") return "waiting";
              if (now.status !== "ready") return "refused";
              // Has it fetch the plan's models, without which its command refuses every one of them.
              const chosen = await asking(`${base}/auth/subscription/model`, { method: "POST", body: {} });
              return chosen.status === 200 ? "done" : "refused";
            }),
        };
      }
      if (status !== "waiting") return null;
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    return null;
  },

  async *answer(run, ask) {
    const argv = [
      "qwen",
      "--auth-type=qwen-subscription",
      "--output-format=stream-json",
      "--include-partial-messages",
      "--chat-recording=false",
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
    ];
    yield* byLines(
      run,
      {
        argv,
        ...(ask.instructions === ""
          ? {}
          : { env: { QWEN_SYSTEM_MD: await run.write("work/instructions.md", ask.instructions) } }),
      },
      ask.prompt,
      messages({ listsOffered: true, inPieces: true, cachedWithin: true, statesEnd: true }),
    );
  },

  async signOut(run) {
    const base = await serve(run);
    return (
      base !== null && (await asking(`${base}/auth/subscription/revoke`, { method: "POST", body: {} })).status < 300
    );
  },
};
