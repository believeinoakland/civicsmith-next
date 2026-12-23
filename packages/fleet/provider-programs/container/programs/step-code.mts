import { type Adapter, byLines, fields, type Heard, list, PAGE_MS, reasonOf, soon, useApart } from "../adapter.mts";

/** The plan of its site outside mainland China is the second of its menu. */
const PLAN = "Step Plan Oversea";
const DOWN = "\x1b[B";

export const adapter: Adapter = {
  version: ["step", "--version"],
  keeps: [".stepcode/auth.json"],
  env: { STEP_CLI_DISABLE_TELEMETRY: "1", STEP_DISABLE_CRON: "1", STEP_DISABLE_WORKFLOW: "1" },

  // It signs in at a terminal alone, where a menu asks for the plan; then its page is all there is.
  async signIn(run) {
    const program = run.start({ argv: ["step", "login", "--no-browser"], terminal: true }).listen();
    if ((await program.until((text) => (text.includes(PLAN) ? true : null), PAGE_MS)) === null) return null;
    program.write(DOWN);
    // A key pressed at once with another is read with it as one it does not know.
    await new Promise((resolve) => setTimeout(resolve, 200));
    program.write("\r");
    const page = await program.until(
      (text) => text.match(/https:\/\/[^\s"]+\/cli-login-remote\?\S+/)?.[0] ?? null,
      PAGE_MS,
    );
    if (page === null) return null;
    return {
      page,
      codeToType: null,
      finish: () =>
        soon(async () => {
          const { exitCode } = program.child;
          return exitCode === null ? "waiting" : exitCode === 0 ? "done" : "refused";
        }),
    };
  },

  async *answer(run, ask) {
    const argv = [
      "step",
      "--mode",
      "json",
      "--no-tools",
      "--no-session",
      "--no-skills",
      "--no-prompt-templates",
      "--no-context-files",
      "--no-approve",
      "--no-update-check",
      ...(ask.instructions === ""
        ? []
        : ["--system-prompt", await run.write("work/instructions.md", ask.instructions)]),
      ...(ask.model === null ? [] : ["--model", ask.model]),
    ];
    let whole: boolean | null = null;
    let why: string | null = null;
    yield* byLines(run, { argv }, ask.prompt, ({ type, message, failure }): readonly Heard[] => {
      if (type === "tool_execution_start") return [{ kind: "tool" }];
      if (type === "message_end") {
        const { role, content, stopReason, errorMessage, usage } = fields(message);
        if (role !== "assistant") return [];
        if (stopReason === "toolUse") return [{ kind: "tool" }];
        // It may try again, so this ends the answer only where nothing comes after it.
        why = stopReason === "error" || stopReason === "aborted" ? String(errorMessage) : null;
        if (why !== null) return [];
        whole = stopReason === "stop" ? true : stopReason === "length" ? false : null;
        const { input, cacheRead, cacheWrite, output } = fields(usage);
        return [
          ...list(content)
            .map(fields)
            .flatMap((block): readonly Heard[] =>
              block.type === "text" && typeof block.text === "string" ? [{ kind: "text", text: block.text }] : [],
            ),
          useApart(input, cacheRead, cacheWrite, output),
        ];
      }
      if (type !== "agent_settled") return [];
      const reason = why ?? (failure === undefined ? null : JSON.stringify(failure));
      return [reason === null ? { kind: "done", whole } : { kind: "failed", code: reasonOf(reason) }];
    });
  },

  signOut: ["step", "logout"],
};
