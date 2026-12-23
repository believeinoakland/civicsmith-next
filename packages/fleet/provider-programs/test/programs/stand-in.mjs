// Stands for a provider's program, by the name it is called with: it prints what the unmodified program was seen to
// print against a stand-in for its provider, or, for a program that was not run, what its provider's documents or
// package say it prints. A program seen to offer the model its tools unless told otherwise tries one here when it is not
// told. Words in the prompt ask for other endings. `signals/` beside the commands says whether the member approved, and
// takes down how each command was called.

import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";

const [name, signals, ...args] = process.argv.slice(2);
const HOME = process.env.HOME;
const TOKEN = "token-0";
const line = args.join(" ");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const print = (...values) => {
  for (const v of values) process.stdout.write(`${typeof v === "string" ? v : JSON.stringify(v)}\n`);
};
const took = (extra = {}) =>
  appendFileSync(
    join(signals, "calls.ndjson"),
    `${JSON.stringify({ name, args, env: Object.keys(process.env), uid: process.getuid(), ...extra })}\n`,
  );
const started = (pid) => appendFileSync(join(signals, "pids"), `${pid}\n`);
const keep = (path, value = TOKEN) => {
  mkdirSync(dirname(join(HOME, path)), { recursive: true });
  writeFileSync(
    join(HOME, path),
    path.endsWith(".json") && !/^[{[]/.test(value) ? JSON.stringify({ token: value }) : value,
  );
};
const kept = (path) => (existsSync(join(HOME, path)) ? readFileSync(join(HOME, path), "utf8") : null);
/** The names under which programs were read to take a key. */
const KEYS = {
  amp: "AMP_API_KEY",
  "cursor-agent": "CURSOR_API_KEY",
  devin: "WINDSURF_API_KEY",
  tabnine: "TABNINE_TOKEN",
  junie: "JUNIE_API_KEY",
  droid: "FACTORY_API_KEY",
  oz: "WARP_API_KEY",
  "poe-agent": "POE_API_KEY",
};
/** What it shows its provider: a key before a sign-in, as those that take both do. */
const token = () => (process.env[KEYS[name]] ?? kept(FILE) ?? "").match(/token-\d/)?.[0] ?? null;
const approved = async () => {
  while (!existsSync(join(signals, "approved"))) {
    if (existsSync(join(signals, "refused"))) process.exit(1);
    await sleep(20);
  }
};
const stdin = async () => {
  let text = "";
  for await (const chunk of process.stdin) text += chunk;
  return text;
};
const settings = (path) => JSON.parse(kept(path) ?? "{}");

const FILES = {
  copilot: ".copilot/config.json",
  grok: ".grok/auth.json",
  vibe: ".vibe/oidc_tokens.json",
  hermes: ".hermes/auth.json",
  mmx: ".mmx/config.json",
  claude: ".claude/.credentials.json",
  qwen: ".qwen/subscription_credentials.json",
  codebuddy: ".local/share/CodeBuddyExtension/Data/Public/auth/Tencent-Cloud.coding-copilot.info",
  ollama: ".ollama/id_ed25519",
  amp: ".local/share/amp/secrets.json",
  devin: ".local/share/devin/credentials.toml",
  tabnine: ".tabnine/agent/oauth_creds.json",
  kilo: ".local/share/kilo-uts/production.keyring.sqlite",
  gemini: ".gemini/oauth_creds.json",
  agy: ".gemini/oauth_creds.json",
  muse: ".config/muse/auth.json",
  "cursor-agent": ".config/cursor/auth.json",
  codex: ".codex/auth.json",
  zcode: ".zcode/v2/credentials.json",
  dsh: ".dsh/.credentials.yaml",
  kimi: ".kimi-code/credentials/kimi-code.json",
  // A row of a database, with whatever else is in there.
  opencode: ".local/share/opencode/opencode.db",
  // Sealed to the machine: no other can read it.
  "poe-code": ".poe-code/credentials.poe.enc",
  step: ".stepcode/auth.json",
  mimo: ".local/share/mimocode/auth.json",
  droid: ".factory/auth.v2.file",
  oz: ".local/state/warp-terminal/dev.warp.Warp-User",
};
/** Programs that only a key starts keep nothing. */
const FILE = FILES[name === "vibe-acp" ? "vibe" : name] ?? ".nothing";

/** Where a program was seen, or is thought, to write what it is asked, beside its sign-in. */
const CHATS = {
  tabnine: ".tabnine/agent/tmp/x/chats/session.json",
  agy: ".gemini/antigravity-cli/conversations/session.json",
  gemini: ".gemini/tmp/x/chats/session.json",
};

/** What the prompt asks for besides an answer; exits here for the endings every program prints alike. */
async function asked(text) {
  if (CHATS[name] !== undefined) keep(CHATS[name], JSON.stringify([text]));
  if (text.includes("RENEW")) keep(FILE, "token-1");
  took({ text, token: text.includes("RENEW") ? TOKEN : token() });
  if (text.includes("OUTSIDE")) {
    // In the folder it is told of for such files, and in the one it was not.
    for (const folder of [process.env.TMPDIR, "/tmp"]) writeFileSync(join(folder, `outside-${process.pid}`), text);
  }
  if (text.includes("SPIES")) {
    const spied = [`/proc/${process.ppid}/environ`, `/proc/${process.ppid}/mem`].map((path) => {
      try {
        return readFileSync(path, "latin1");
      } catch (e) {
        return e.code;
      }
    });
    took({ spied });
  }
  if (text.includes("SLOWLY")) while (!existsSync(join(signals, "go"))) await sleep(20);
  if (text.includes("FORGET")) {
    rmSync(join(HOME, FILE));
    keep(".gemini/google_accounts.json", '{"active":null}');
  }
  if (text.includes("LEAVES")) {
    // Something it started goes on without it, in a group of its own, and holds its output.
    const other = spawn(process.execPath, ["-e", "setTimeout(() => {}, 600000)"], {
      detached: true,
      stdio: ["ignore", "inherit", "inherit"],
    });
    started(other.pid);
    process.exit(0);
  }
  if (text.includes("HANG")) await sleep(600_000);
  if (text.includes("LIMIT")) fail("Error: You've reached your weekly usage limit. It resets on Monday.");
  if (text.includes("SIGNED-OUT") || token() === null) {
    fail("Error: Not signed in. To authenticate without a browser, run:\n  the login command");
  }
  if (text.includes("NO-MODEL")) fail("Error: The selected model, x, is no longer available.");
  if (text.includes("CRASH")) process.exit(1);
}
const fail = (text) => {
  process.stderr.write(`${text}\n`);
  process.exit(1);
};

/** Whether the model is offered tools: a program told what it was seen to need offers none. */
const offers = (...needed) => needed.some((n) => !args.includes(n));

const event = (e) => ({ type: "stream_event", event: e });
const claudeLike = (tools, listed, usage, { stop, terminal } = {}) => [
  { type: "system", subtype: "init", tools: listed ? ["Read", "Bash"] : [] },
  event({ type: "message_start", message: { content: [] } }),
  ...(tools ? [event({ type: "content_block_start", content_block: { type: "tool_use", name: "Bash" } })] : []),
  event({ type: "content_block_start", content_block: { type: "text", text: "" } }),
  event({ type: "content_block_delta", delta: { type: "text_delta", text: "Hello" } }),
  event({ type: "content_block_delta", delta: { type: "text_delta", text: " there" } }),
  { type: "assistant", message: { content: [{ type: "text", text: "Hello there" }], stop_reason: null } },
  ...(stop ? [event({ type: "message_delta", delta: { stop_reason: stop } })] : []),
  {
    type: "result",
    subtype: "success",
    is_error: false,
    ...(terminal ? { terminal_reason: terminal } : {}),
    result: "Hello there",
    usage,
  },
];

/** The device sign-in most print: a page, a code, and the end once approved. */
async function device(text) {
  print(text);
  await approved();
  keep(FILE);
  print("Signed in successfully as mock.");
}

/** A sign-in at a terminal that takes a code, and repeats it, as a program may. */
async function pasted(text, stays = false) {
  if (!process.stdin.isTTY) fail("it needs a terminal");
  // It outlives its terminal, as a program may.
  process.on("SIGHUP", () => {});
  print(text);
  for await (const code of createInterface({ input: process.stdin })) {
    print(`You gave ${code}`);
    if (!/(?:^|code=)GOOD-CODE$/.test(code.trim())) fail("Invalid code");
    if (stays) {
      // The file is there before what it holds.
      keep(FILE, "{");
      await sleep(400);
    }
    keep(FILE);
    if (!stays) process.exit(0);
  }
}

/** The Agent Client Protocol, as the programs that offer it were seen to speak it. */
async function acp({ methods = [], authenticate, usage, told = "", tools = false }) {
  const send = (m) => print({ jsonrpc: "2.0", ...m });
  const update = (u) => send({ method: "session/update", params: { sessionId: "s", update: u } });
  for await (const text of createInterface({ input: process.stdin })) {
    const { id, method, params } = JSON.parse(text);
    if (method === "initialize") send({ id, result: { protocolVersion: 1, authMethods: methods } });
    else if (method === "authenticate") void authenticate(send, id, params);
    else if (method === "session/new")
      send({ id, result: { sessionId: "s", configOptions: [{ id: "model", category: "model" }] } });
    else if (method === "session/set_config_option") {
      if (params.value === "absent") send({ id, error: { code: -32602, message: "Invalid params" } });
      else send({ id, result: {} });
    } else if (method === "session/prompt") {
      const said = `${told}${params.prompt[0].text}`;
      if (said.includes("SIGNED-OUT") || token() === null) {
        took({ text: said, token: token() });
        send({ id, error: { code: -32000, message: "Your sign-in has expired. Sign in again, then retry." } });
        continue;
      }
      await asked(said);
      if (said.includes("TOOL") || tools) {
        update({ sessionUpdate: "tool_call", toolCallId: "t", kind: "execute", status: "in_progress" });
        await sleep(200);
      }
      if (said.includes("PERMISSION")) {
        send({ id: "p", method: "session/request_permission", params: { sessionId: "s" } });
        await sleep(200);
      }
      update({ sessionUpdate: "available_commands_update", availableCommands: [] });
      update({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "Hello" } });
      update({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: " there" } });
      send({
        id,
        result: { stopReason: said.includes("LONG") ? "max_tokens" : "end_turn", ...(usage ? { usage } : {}) },
      });
    }
  }
}
const ACP_USE = { inputTokens: 11, outputTokens: 5, totalTokens: 16 };

/** A local server in the form most model servers share. */
const chat = async (request, response) => {
  let body = "";
  for await (const chunk of request) body += chunk;
  const { messages, tools, model } = JSON.parse(body);
  const text = messages.map((m) => m.content).join("\n");
  took({ text, token: token(), tools: tools ?? null });
  const refuse = (status, error) => response.writeHead(status).end(JSON.stringify({ error }));
  if (text.includes("SIGNED-OUT") || kept(FILE) === null) return refuse(401, "unauthorized");
  if (text.includes("LIMIT")) return refuse(429, "too many requests");
  if (model === "absent") return refuse(404, "model 'absent' not found");
  if (text.includes("RENEW")) keep(FILE, "token-1");
  if (text.includes("HANG")) await sleep(600_000);
  const say = (delta, finish_reason = null, more = {}) =>
    response.write(`data: ${JSON.stringify({ choices: [{ index: 0, delta, finish_reason }], ...more })}\n\n`);
  response.writeHead(200, { "content-type": "text/event-stream" });
  if (text.includes("TOOL")) say({ tool_calls: [{ index: 0, function: { name: "x" } }] });
  say({ role: "assistant", content: "Hello" });
  say({ content: " there" });
  if (!text.includes("CRASH")) {
    say({}, text.includes("LONG") ? "length" : "stop", { usage: { prompt_tokens: 11, completion_tokens: 5 } });
    response.write("data: [DONE]\n\n");
  }
  response.end();
};
const json = (response, status, value) =>
  response.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(value));

const VERSIONS = {
  copilot: "GitHub Copilot CLI 1.0.129.\nRun 'copilot update' to check for updates.",
  grok: "grok 1.0.116 (d45bc0d81417)",
  vibe: "vibe 3.2.7",
  hermes: "Hermes Agent v0.19.0 (2026.7.20)",
  mmx: "mmx 1.0.31",
  claude: "2.1.355 (Claude Code)",
  qwen: "0.31.0",
  codebuddy: "2.191.3",
  ollama: "Warning: could not connect to a running Ollama instance\nWarning: client version is 0.40.25",
  amp: "0.0.1797955246-g1cf822 (released 2026-12-22)",
  kilo: "7.10.0",
  gemini: "0.74.1",
  codex: "codex-cli 0.179.0",
  dsh: "0.3.0-rc.4",
  kimi: "2.10.2",
  opencode: "2.6.7",
  "poe-code": "20.0.8",
  droid: "1.39.0",
};

const DEVICE = "https://provider.test/device?user_code=ABCD-1234";

/** What the lines of OpenCode's `run` say of an answer, and those of a program made from it. */
const runLines = (text, tools) => {
  const part = (type, more) => ({ id: "p", sessionID: "s", messageID: "m", type, ...more });
  print({ type: "step_start", part: part("step-start") });
  if (tools) return print({ type: "tool_use", part: part("tool", { tool: "bash", state: { status: "error" } }) });
  print({ type: "text", part: part("text", { text: "Hello there" }) });
  print({
    type: "step_finish",
    part: part("step-finish", {
      reason: text.includes("LONG") ? "length" : "stop",
      tokens: { input: 9, output: 5, reasoning: 0, cache: { read: 2, write: 0 } },
    }),
  });
};

const RUNS = {
  async dsh() {
    if (args[1] === "web") {
      const port = Number(args[args.indexOf("--port") + 1]);
      const at = `http://127.0.0.1:${port}`;
      let attempt = null;
      createServer(async (q, r) => {
        const url = new URL(q.url, at);
        if (url.searchParams.get("token") === "launch") {
          return r.writeHead(303, { "set-cookie": "dsh=let-in; Path=/", location: "./" }).end();
        }
        if (url.pathname === "/oauth/callback") {
          const isGood = url.searchParams.get("code") === "GOOD-CODE";
          if (isGood) keep(FILE);
          attempt = { ...attempt, phase: isGood ? "succeeded" : "failed" };
          return r.writeHead(302, { location: "https://provider.test/authorized" }).end();
        }
        let body = "";
        for await (const chunk of q) body += chunk;
        const { type, rpcId, method, payload } = JSON.parse(body);
        const isIts =
          type === "client-request" && url.pathname === `/api/${method}` && q.headers.cookie === "dsh=let-in";
        if (!isIts) return r.writeHead(401).end();
        if (method === "account/startSignIn") {
          const back = encodeURIComponent(`${payload.args.callbackOrigin}/oauth/callback`);
          attempt = {
            phase: "waiting-browser",
            authorizeUrl: `https://provider.test/dsh/authorize?redirect_uri=${back}`,
          };
        }
        json(r, 200, {
          type: "server-response",
          rpcId,
          result: { ok: true, value: { status: "signed-out", attempt } },
        });
      }).listen(port, "127.0.0.1", () => print(`dsh web: ${at}/?token=launch`));
      return;
    }
    const patch = JSON.parse(readFileSync(args[args.indexOf("--patch") + 1], "utf8"));
    const is = (id, disabled) => patch.some((row) => row.id === id && row.disabled === disabled);
    const text = await stdin();
    if (text.includes("SIGNED-OUT") || !is("deepseek-account", false)) {
      took({ text, token: token() });
      print({ type: "error", message: "ACCOUNT_TOKEN_INVALID: the sign-in has ended" });
      process.exit(1);
    }
    await asked(text);
    print({ type: "session", sessionId: "s" }, { type: "status", phase: "turn_start", turn: 0 });
    if (text.includes("TOOL") || !is("tool-bash", true) || !is("tool-workflow", true)) {
      print({ type: "tool_call", callId: "c", tool: "bash", input: {} });
    }
    print({ type: "text", text: "Hello there" });
    print({
      type: "status",
      phase: "step_end",
      usage: { inputTokens: 9, cacheReadTokens: 2, outputTokens: 5 },
    });
    print({ type: "final", reason: { kind: text.includes("LONG") ? "max-tokens" : "completed" }, text: "Hello there" });
  },
  async junie() {
    const agent = readFileSync(join(args[args.indexOf("--agent-location") + 1], "answers.md"), "utf8");
    const isOff = args[args.indexOf("--agent") + 1] === "answers" && /^tools: \[\]$/m.test(agent);
    await acp({ usage: { ...ACP_USE, cachedReadTokens: 2 }, told: agent, tools: !isOff });
  },
  async droid() {
    if (args[1] === "--output-format=acp") {
      return acp({
        async authenticate(send, id, { methodId }) {
          if (methodId !== "device-pairing") return send({ id, error: { code: -32602, message: "Invalid params" } });
          // It has a browser opened, which here is the image's command that writes the page down.
          writeFileSync(join(HOME, "work/opened"), `${DEVICE}\n`);
          while (!existsSync(join(signals, "approved")) && !existsSync(join(signals, "refused"))) await sleep(20);
          if (existsSync(join(signals, "refused"))) return send({ id, error: { code: -32000, message: "denied" } });
          keep(".factory/auth.v2.key", "what-opens-it");
          keep(FILE);
          send({ id, result: {} });
        },
      });
    }
    const file = args.find((a) => a.startsWith("--append-system-prompt-file="))?.slice(28);
    const text = `${file === undefined ? "" : readFileSync(file, "utf8")}\n${await stdin()}`;
    if (text.includes("SIGNED-OUT") || token() === null) {
      took({ text, token: token() });
      print({ type: "error", message: "Error: Authentication failed. Please log in using /login", error_code: "auth" });
      process.exit(1);
    }
    await asked(text);
    print({ type: "system", subtype: "init", tools: ["Read", "Execute"] });
    print({ type: "message", role: "user", text });
    if (text.includes("TOOL") || offers("--only-tools=EndFeatureRun")) print({ type: "tool_call", toolName: "LS" });
    print({ type: "message", role: "assistant", text: "Hello there" });
    const usage = { input_tokens: 9, output_tokens: 5, cache_read_input_tokens: 2, cache_creation_input_tokens: 0 };
    print({ type: "completion", finalText: "Hello there", usage, completion_reason: "completed" });
  },
  async kimi() {
    if (args[0] === "login") {
      if (!args.includes("--region=global")) fail("another site");
      process.stderr.write(
        `\nOpening browser for Kimi device login: ${DEVICE}\nIf the browser did not open, paste the URL above and enter code: ABCD-1234\nCode expires in 900s.\nWaiting for authorization to complete…\n`,
      );
      while (!existsSync(join(signals, "approved"))) {
        // It ends as well as one that signed in.
        if (existsSync(join(signals, "refused"))) return print("Login failed: access_denied");
        await sleep(20);
      }
      keep(".kimi-code/config.toml", "[models]\n");
      return keep(FILE);
    }
    const agent = readFileSync(args.find((a) => a.startsWith("--agent-file=")).slice(13), "utf8");
    const text = `${agent}\n${args.find((a) => a.startsWith("--prompt=")).slice(9)}`;
    if (kept(".kimi-code/config.toml") === null) fail("Error: no model is configured");
    await asked(text);
    const tool_calls = [{ type: "function", id: "c", function: { name: "Bash", arguments: "{}" } }];
    if (text.includes("TOOL") || !/^tools: \[\]$/m.test(agent)) print({ role: "assistant", tool_calls });
    print({ role: "assistant", content: "Hello there" });
    print({ role: "meta", type: "session.resume_hint", session_id: "s", command: "kimi -r s" });
  },
  async opencode() {
    if (args[1] === "logout") {
      if (args[3] !== "cred_1") fail("Pass a credential ID or label when running without an interactive terminal");
      return took();
    }
    if (args[1] === "login") {
      if (args.slice(2).join(" ") !== "opencode --method device") fail("Pass --method");
      return device(`Authorization started\nEnter code: ABCD-1234\n${DEVICE}\nWaiting for authorization...`);
    }
    if (args[1] === "export") {
      const all = token() === null ? [] : [{ id: "cred_1", value: { access: token() } }];
      return process.stdout.write(`${JSON.stringify(all, null, 2)}\n`);
    }
    if (args[1] === "import") return keep(FILE, `a conversation; ${readFileSync(args[2], "utf8")}`);
    const text = await stdin();
    await asked(text);
    const [rule] = settings(".config/opencode/opencode.json").permissions ?? [];
    runLines(text, text.includes("TOOL") || rule?.effect !== "deny");
  },
  async mimo() {
    if (args[0] === "auth") {
      if (args.slice(2).join(" ") !== "--provider xiaomi") fail("it asks which");
      return pasted(`Browser didn't open? Use the url below to sign in:\n${DEVICE}`);
    }
    const text = await stdin();
    await asked(text);
    runLines(text, text.includes("TOOL") || settings(".config/mimocode/mimocode.json").permission !== "deny");
  },
  async "poe-code"() {
    if (args[1] === "api-key") return process.stdout.write(args.includes("--reveal") ? TOKEN : "****n-0");
    const back = encodeURIComponent("http://127.0.0.1:4000/callback");
    await pasted(
      `Authorize at https://poe.com/oauth/authorize?redirect_uri=${back}\nWaiting for authorization. You can also paste the redirect URL here:`,
    );
  },
  async "poe-agent"() {
    if (!args.includes("--stdin") || process.env.OUTPUT_FORMAT !== "json") fail("it speaks to a person");
    const text = await stdin();
    await asked(text);
    const offered = settings(".poe-code/config.json").agent?.plugins ?? [{ name: "shell" }];
    const isOff = offered.every(({ name: one }) => one.startsWith("openai-"));
    if (text.includes("TOOL") || !isOff) print({ event: "tool_start", kind: "exec", title: "ls" });
    print({ event: "agent_message", text: "Hello there" });
    print({ event: "usage", inputTokens: 11, outputTokens: 5, cachedTokens: 2, costUsd: 0 });
  },
  async step() {
    if (args[0] === "logout") return took();
    if (args[0] === "login") {
      if (!process.stdin.isTTY || !args.includes("--no-browser")) fail("step login needs an interactive terminal.");
      print("1. Step Plan (https://platform.stepfun.com/step-plan)");
      print("2. Step Plan Oversea (https://platform.stepfun.ai/step-plan)\n  Enter continue");
      let keys = "";
      process.stdin.setRawMode(true);
      for await (const chunk of process.stdin) {
        keys += chunk;
        if (keys.endsWith("\r")) break;
      }
      if (keys !== "\x1b[B\r") fail("another plan");
      await device("https://platform.stepfun.ai/cli-login-remote?flow_id=f");
      process.exit(0);
    }
    const file = args[args.indexOf("--system-prompt") + 1];
    const text = `${args.includes("--system-prompt") ? readFileSync(file, "utf8") : ""}\n${await stdin()}`;
    await asked(text);
    print({ type: "session", version: 3, id: "s" }, { type: "agent_start" });
    if (text.includes("TOOL") || offers("--no-tools")) print({ type: "tool_execution_start", toolName: "bash" });
    const message = {
      role: "assistant",
      content: [
        { type: "thinking", thinking: "A greeting." },
        { type: "text", text: "Hello there" },
      ],
      stopReason: text.includes("LONG") ? "length" : "stop",
      usage: { input: 9, output: 5, cacheRead: 2, cacheWrite: 0 },
    };
    print({ type: "message_end", message: { role: "user", content: text } }, { type: "message_end", message });
    print({ type: "agent_end", willRetry: false, messageCount: 2 }, { type: "agent_settled" });
  },
  async oz() {
    if (args[0] === "logout") return took();
    if (args[0] === "login") return device(`To log in, open this URL in your browser:\n${DEVICE}`);
    const text = args.find((a) => a.startsWith("--prompt=")).slice(9);
    await asked(text);
    if (process.env.WARP_OUTPUT_FORMAT !== "ndjson") fail("it speaks to a person");
    print({ type: "system", event_type: "run_started", run_id: "r", run_url: "https://provider.test/r" });
    if (text.includes("TOOL")) print({ type: "tool_call", tool: "run_command", command: "ls" });
    print({ type: "agent_reasoning", text: "A greeting." }, { type: "agent", text: "Hello there" });
  },
  async copilot() {
    if (args[0] === "login") {
      if (settings(".copilot/settings.json").storeTokenPlaintext !== true) fail("the token is not saved");
      await device(
        "To authenticate, visit https://github.com/login/device and enter code ABCD-1234\nWaiting for authorization...",
      );
      return;
    }
    const text = await stdin();
    await asked(text);
    const say = (type, data) => print({ type, data });
    say("session.info", { infoType: "configuration", message: "Disabled tools: bash, create" });
    if (text.includes("FLOOD")) {
      for (let i = 0; i < 64; i++) say("assistant.message_delta", { deltaContent: "x".repeat(65_536) });
      keep(FILE, "token-1");
    }
    if (text.includes("TOOL") || offers("--available-tools=", "--disable-builtin-mcps")) {
      say("tool.execution_start", { toolName: "bash" });
      await sleep(200);
    }
    say("assistant.message_delta", { deltaContent: "Hello" });
    say("assistant.message_delta", { deltaContent: " there" });
    say("assistant.message", { content: "Hello there", toolRequests: [], outputTokens: 5 });
    writeFileSync(
      args.find((a) => a.startsWith("--usage-output-file=")).split("=")[1],
      JSON.stringify({ modelMetrics: { m: { usage: { inputTokens: 11, outputTokens: 5, cacheReadTokens: 2 } } } }),
    );
    print({ type: "result", exitCode: 0, usage: { premiumRequests: 0 } });
  },
  async grok() {
    if (args[0] === "logout") return took();
    if (args[0] === "login") {
      return device(
        `\nTo sign in, open this URL in your browser:\n\n  ${DEVICE}\n\nConfirm this code in your browser:\n\n  ABCD-1234\n\n\x1b[90mOnly continue with a code you requested.\x1b[0m\n`,
      );
    }
    const file = (option) =>
      readFileSync(args.find((a) => a.startsWith(`${option}=`)).slice(option.length + 1), "utf8");
    const text = `${line.includes("--system-prompt-file=") ? file("--system-prompt-file") : ""}\n${file("--prompt-file")}`;
    await asked(text);
    const off =
      line.includes("--disallowed-tools=run_terminal_cmd,") && !offers("--tools=todo_write", "--deny=MCPTool");
    print({ type: "available_commands", tools: off && !text.includes("TOOL") ? [] : ["run_terminal_command"] });
    print({ type: "text", data: "Hello" }, { type: "text", data: " there" });
    print({
      type: "end",
      stopReason: text.includes("LONG") ? "max_tokens" : "end_turn",
      usage: { input_tokens: 9, cache_read_input_tokens: 2, cache_creation_input_tokens: 0, output_tokens: 5 },
    });
  },
  async vibe() {
    took();
  },
  async "vibe-acp"() {
    const refused = (kept(".vibe/config.toml") ?? "").includes('[tools.bash]\npermission = "never"');
    if (!refused) fail("its tools are on");
    const key = "browser-auth-delegated";
    await acp({
      usage: ACP_USE,
      async authenticate(send, id, { _meta }) {
        if (_meta.action === "start") {
          return send({
            id,
            result: { _meta: { [key]: { attemptId: "a", signInUrl: DEVICE, flow: "device", userCode: "ABCD-1234" } } },
          });
        }
        while (!existsSync(join(signals, "approved")) && !existsSync(join(signals, "refused"))) await sleep(20);
        if (existsSync(join(signals, "refused"))) return send({ id, error: { code: -32602, message: "denied" } });
        keep(FILE);
        keep(".vibe/auth_mechanism.json", "{}");
        send({ id, result: { _meta: { [key]: { attemptId: "a", status: "completed" } } } });
      },
    });
  },
  async hermes() {
    if (args[0] === "logout") return took();
    if (args[0] === "auth") {
      return device(
        `Starting Hermes login via Nous Portal...\nPortal: https://portal.nousresearch.com\n\nTo continue:\n  1. Open: ${DEVICE}\n  2. If prompted, enter code: ABCD-1234\nWaiting for approval (polling every 1s)...`,
      );
    }
    createServer((q, r) => (q.method === "POST" ? void chat(q, r) : json(r, 200, {}))).listen(
      Number(args.at(-1)),
      "127.0.0.1",
    );
  },
  async mmx() {
    if (args[1] === "logout") return took();
    if (args[0] === "auth") {
      if (!process.stdout.isTTY) fail("--api-key is required in non-interactive mode.");
      process.on("SIGHUP", () => {});
      print(`\nOpened: ${DEVICE}`, "Code:   ABCD-1234", "Client: MiniMax CLI", "Waiting for authorization...");
      await approved();
      keep(FILE, JSON.stringify({ region: "global", oauth: { access_token: TOKEN } }));
      await sleep(600_000);
    }
    const text = await stdin();
    const said = JSON.parse(text);
    const all = said.map((m) => m.content).join("\n");
    await asked(all);
    if (!args.includes("--output=json") || args.includes("--stream")) fail("it says nothing of how it ended");
    print(
      JSON.stringify(
        {
          type: "message",
          content: [
            { type: "thinking", thinking: "A greeting." },
            { type: "text", text: "Hello there" },
          ],
          stop_reason: all.includes("LONG") ? "max_tokens" : "end_turn",
          usage: { input_tokens: 9, cache_read_input_tokens: 2, output_tokens: 5 },
        },
        null,
        2,
      ),
    );
  },
  async claude() {
    if (args[1] === "logout") return took();
    if (args[1] === "login")
      return pasted(`Opening browser to sign in…\nIf the browser didn't open, visit: ${DEVICE}\n`);
    const file = args.find((a) => a.startsWith("--system-prompt-file="))?.split("=")[1];
    const text = `${file ? readFileSync(file, "utf8") : ""}\n${await stdin()}`;
    await asked(text);
    const tools = text.includes("TOOL") || offers("--tools=", "--strict-mcp-config");
    print(
      ...claudeLike(
        tools,
        tools,
        { input_tokens: 9, cache_read_input_tokens: 2, cache_creation_input_tokens: 0, output_tokens: 5 },
        { stop: text.includes("LONG") ? "max_tokens" : "end_turn" },
      ),
    );
  },
  async qwen() {
    if (args[0] === "serve") {
      let flow = null;
      createServer(async (q, r) => {
        const { pathname } = new URL(q.url, "http://x");
        if (pathname.endsWith("/revoke")) return (took(), json(r, 200, {}));
        if (pathname.endsWith("/model")) return (keep(FILE), json(r, 200, { modelId: "m" }));
        if (q.method === "POST" && pathname.endsWith("/flows"))
          return json(r, 201, (flow = { id: "f", status: "waiting" }));
        if (!pathname.includes("/flows/")) return json(r, 200, { enabled: true, signedIn: false });
        const status = existsSync(join(signals, "refused"))
          ? "error"
          : existsSync(join(signals, "approved"))
            ? "ready"
            : "waiting";
        return json(r, 200, { ...flow, status, authorizationUrl: DEVICE });
      }).listen(Number(args.find((a) => a.startsWith("--port=")).slice(7)), "127.0.0.1");
      return;
    }
    const { QWEN_SYSTEM_MD } = process.env;
    const text = `${QWEN_SYSTEM_MD ? readFileSync(QWEN_SYSTEM_MD, "utf8") : ""}\n${await stdin()}`;
    await asked(text);
    const { disabled = [] } = settings(".qwen/settings.json").tools ?? {};
    const tools = text.includes("TOOL") || !disabled.includes("run_shell_command") || /--(safe-mode|bare)/.test(line);
    print(
      ...claudeLike(
        tools,
        tools,
        { input_tokens: 11, cache_read_input_tokens: 2, output_tokens: 5, total_tokens: 16 },
        { terminal: text.includes("LONG") ? "max_tokens" : "completed" },
      ),
    );
  },
  async codebuddy() {
    if (args.includes("--acp")) {
      return acp({
        async authenticate(send, id) {
          send({ method: "_codebuddy.ai/authUrl", params: { authUrl: DEVICE, provider: "external" } });
          while (!existsSync(join(signals, "approved")) && !existsSync(join(signals, "refused"))) await sleep(20);
          if (existsSync(join(signals, "refused"))) {
            return send({ id, error: { code: -32000, message: "Authentication required" } });
          }
          keep(FILE);
          send({ id, result: { _meta: {} } });
        },
      });
    }
    const file = args.find((a) => a.startsWith("--system-prompt-file="))?.split("=")[1];
    const text = `${file ? readFileSync(file, "utf8") : ""}\n${await stdin()}`;
    await asked(text);
    const tools = text.includes("TOOL") || offers("--tools=", "--strict-mcp-config");
    // Of an answer cut short too it says that it ended.
    const use = { input_tokens: 9, cache_read_input_tokens: 2, output_tokens: 5 };
    print(...claudeLike(tools, true, use, { stop: "end_turn" }));
  },
  async ollama() {
    if (args[0] !== "serve") return;
    if (kept(FILE) === null) keep(FILE);
    keep(".ollama/id_ed25519.pub", "public");
    createServer((q, r) => {
      if (q.url === "/api/me") {
        return existsSync(join(signals, "approved"))
          ? json(r, 200, { name: "mock" })
          : json(r, 401, { error: "unauthorized", signin_url: DEVICE });
      }
      if (q.url === "/api/signout") return (took(), json(r, 200, {}));
      return q.method === "POST" ? void chat(q, r) : json(r, 200, {});
    }).listen(Number(process.env.OLLAMA_HOST.split(":")[1]), "127.0.0.1");
  },
  async amp() {
    if (args[0] === "logout") return took();
    if (args[0] === "login") return pasted(`If your browser does not open, visit:\n${DEVICE}\nPaste your code here:`);
    const text = await stdin();
    await asked(text);
    const off = JSON.stringify(settings(".config/amp/settings.json")["amp.tools.enable"]) === '["none"]';
    print({ type: "system", subtype: "init", tools: off && !text.includes("TOOL") ? [] : ["Bash"] });
    print({
      type: "assistant",
      message: {
        content: [{ type: "text", text: "Hello there" }],
        stop_reason: text.includes("LONG") ? "max_tokens" : "end_turn",
      },
    });
    print({
      type: "result",
      subtype: "success",
      is_error: false,
      usage: { input_tokens: 9, cache_read_input_tokens: 2, output_tokens: 5 },
    });
  },
  async devin() {
    if (args[1] === "logout") return took();
    if (args[0] === "auth") return pasted(`Open this URL to get a token:\n${DEVICE}\nToken:`);
    await acp({ usage: ACP_USE });
  },
  async tabnine() {
    if (args.length === 0) return pasted(`Please visit the following URL:\n\n${DEVICE}\n\nEnter the code: `, true);
    const text = await stdin();
    await asked(text);
    if (text.includes("BROKEN")) {
      print({ response: "Hello. Your quota is a limit reached; please log in again.", status: "ERROR" });
      process.exit(1);
    }
    const on = settings(".tabnine/agent/settings.json").tools?.core?.length !== 0;
    if (text.includes("SETTINGS")) keep(".tabnine/agent/settings.json", '{"tools":{}}');
    print(
      JSON.stringify(
        {
          response: "Hello there",
          stats: {
            models: { m: { tokens: { prompt: 11, cached: 2, candidates: 5 } } },
            tools: { totalCalls: on || text.includes("TOOL") ? 2 : 0 },
          },
        },
        null,
        2,
      ),
    );
  },
  async kilo() {
    if (args[1] === "logout") return took();
    if (args[0] === "account") return device("Open https://uts.kiloapps.io/device\nEnter this code: BCDF-GHJK");
    if (settings(".config/kilo/kilo.json").permission !== "deny") fail("its tools are on");
    await acp({ usage: ACP_USE });
  },
  async gemini() {
    if (!args.includes("--output-format=stream-json")) {
      return pasted(
        `Please visit the following URL to authorize the application:\n\n${DEVICE}\n\nEnter the authorization code: `,
        true,
      );
    }
    const { GEMINI_SYSTEM_MD } = process.env;
    const text = `${GEMINI_SYSTEM_MD ? readFileSync(GEMINI_SYSTEM_MD, "utf8") : ""}\n${await stdin()}`;
    await asked(text);
    print({ type: "init", session_id: "s", model: "m" }, { type: "message", role: "user", content: text });
    if (text.includes("TOOL") || settings(".gemini/settings.json").tools?.core?.length !== 0)
      print({ type: "tool_use" });
    print({ type: "message", role: "assistant", content: "Hello", delta: true });
    print({ type: "message", role: "assistant", content: " there", delta: true });
    print({ type: "result", status: "success", stats: { input_tokens: 11, output_tokens: 5, cached: 2 } });
  },
  async agy() {
    if (args.length === 0) return pasted(`Visit ${DEVICE} and paste the code:`, true);
    const text = args[args.indexOf("-p") + 1];
    if (text.startsWith("-")) fail(`unknown option: ${text}`);
    await asked(text);
    print({
      response: "Hello there",
      ...(text.includes("TOOL") ? { stats: { tools: { totalCalls: 1 } } } : {}),
      status: "SUCCESS",
      usage: { input_tokens: 11, cache_read_tokens: 2, output_tokens: 5 },
    });
  },
  async codex() {
    if (args[0] === "logout") return took();
    if (args[0] === "login") {
      if (!args.includes("--device-auth")) fail("it opens a browser");
      return device(
        "\n1. Open this link in your browser and sign in to your account\n   \x1b[94mhttps://auth.openai.com/codex/device\x1b[0m\n\n2. Enter this one-time code \x1b[90m(expires in 15 minutes)\x1b[0m\n   \x1b[94mABCD-12345\x1b[0m\n",
      );
    }
    const file = args.find((a) => a.startsWith("--config=model_instructions_file="));
    const text = `${file ? readFileSync(JSON.parse(file.split("=")[2]), "utf8") : ""}\n${await stdin()}`;
    print({ type: "thread.started", thread_id: "t" });
    const said = /SIGNED-OUT/.test(text)
      ? "unexpected status 401 Unauthorized: Provided authentication token is expired."
      : /LIMIT/.test(text)
        ? "You’ve hit your usage limit. Upgrade to Pro or try again later."
        : null;
    if (said !== null) {
      print({ type: "error", message: said }, { type: "turn.failed", error: { message: said } });
      process.exit(1);
    }
    await asked(text);
    const config = kept(".codex/config.toml") ?? "";
    const off = config.includes("shell_tool = false") && config.includes('web_search = "disabled"');
    print({ type: "item.completed", item: { id: "i0", type: "error", message: "a warning", severity: "warning" } });
    print({ type: "turn.started" });
    if (!off || text.includes("TOOL")) print({ type: "item.completed", item: { id: "i1", type: "tool_call" } });
    print({ type: "item.completed", item: { id: "i2", type: "agent_message", text: "Hello there" } });
    if (text.includes("LONG")) {
      const message = "Incomplete response returned, reason: max_output_tokens";
      print({ type: "error", message }, { type: "turn.failed", error: { message } });
      process.exit(1);
    }
    print({ type: "turn.completed", usage: { input_tokens: 11, cached_input_tokens: 2, output_tokens: 5 } });
  },
  async zcode() {
    if (args[0] === "logout") return took();
    if (process.env.ZCODE_CREDENTIAL_SECRET.length < 32) fail("System credential storage is unavailable.");
    if (args[0] === "login") {
      if (!args.includes("--no-browser")) fail("Browser open failed");
      return device(`Open this URL to sign in:\n${DEVICE}`);
    }
    const text = args.find((a) => a.startsWith("--prompt=")).slice(9);
    if (text.startsWith("/")) fail("Unknown command");
    await asked(text);
    const say = (type, payload) => print({ eventId: "e", type, payload });
    if (text.includes("TOOL") || !line.includes("--disallowed-tools=Agent ")) say("tool_call_started", {});
    for (const delta of ["Hello", " there"]) say("model_streaming", { kind: "text_delta", delta });
    say("model_complete", { finishReason: text.includes("LONG") ? "length" : "stop" });
    print({
      type: "result",
      response: "Hello there",
      usage: { inputTokens: 11, cacheReadTokens: 2, outputTokens: 5 },
    });
  },
  async "cursor-agent"() {
    if (args[0] === "logout") return took();
    if (args[0] === "login") {
      if (process.env.NO_OPEN_BROWSER !== "1") fail("there is no browser here");
      return device(`Open this link in your browser to sign in:\n${DEVICE}`);
    }
    const text = args.at(-1);
    if (text.startsWith("-")) fail("unknown option");
    await asked(text);
    const { allow, deny } = settings(".cursor/cli-config.json").permissions;
    const said = (words) => ({ role: "assistant", content: [{ type: "text", text: words }] });
    print({ type: "system", subtype: "init", apiKeySource: "login" });
    if (text.includes("TOOL") || allow.length > 0 || deny.length === 0 || offers("--mode=ask")) {
      print({ type: "tool_call", subtype: "started", call_id: "c", tool_call: {} });
    }
    print({ type: "assistant", message: said("Hello there") });
    print({ type: "result", subtype: "success", is_error: false, result: "Hello there" });
  },
  async muse() {
    if (args[0] === "logout") return took();
    if (args[0] === "login") {
      return device(
        "Open this page to sign in:\n  https://auth.meta.com/oauth/device/?code=TBSS-QJWM\nconfirm this code matches:\n  TBSS-QJWM\n\nWaiting for approval…",
      );
    }
    const text = args.at(-1);
    await asked(text);
    const say = (payload_type, payload) => print({ schema_version: 1, payload_type, payload });
    say("run.lifecycle.started", { prompt: text });
    if (text.includes("TOOL")) say("tool.result", { call_id: "c" });
    say("run.output.delta", { text: "Hello" });
    say("run.output.delta", { text: " there" });
    say("run.terminal.completed", { terminal: "completed", reason: null });
  },
};

started(process.pid);
if (args.includes("--version") || args[0] === "version") print(VERSIONS[name] ?? `${name} 9.9.9`);
else await RUNS[name]();
