#!/usr/bin/env node
// The command the `cursor` adapter runs, inside the program's own process: it calls Cursor's library, unmodified, and
// prints what comes of it, one JSON value to a line. The key the library keeps is never printed.

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";

const print = (value) => process.stdout.write(`${JSON.stringify(value)}\n`);
const [act] = process.argv.slice(2);

/** Every built-in tool the library names; both lists are given, and what is taken away wins. */
const TOOLS = ["shell", "read", "edit", "grep", "glob", "ls", "task", "mcp", "webSearch", "delete", "readLints"].concat(
  ["webFetch", "semSearch", "updateTodos", "readTodos", "askQuestion", "await", "generateImage", "applyAgentDiff"],
);

if (act === "version") {
  const entry = createRequire(import.meta.url).resolve("@cursor/sdk");
  const folder = entry.slice(0, entry.lastIndexOf("/dist/"));
  print(JSON.parse(readFileSync(join(folder, "package.json"), "utf8")).version);
} else {
  const { Agent, Cursor, emptyFs, FileCredentialStore } = await import("@cursor/sdk");
  const store = new FileCredentialStore(join(homedir(), ".cursor/sdk/auth.json"));
  try {
    if (act === "sign-in") {
      await Cursor.auth.login({ openBrowser: false, onLoginUrl: (page) => print({ page }), store });
    } else {
      const { instructions, prompt, model } = JSON.parse(readFileSync(0, "utf8"));
      const kept = await store.load();
      if (kept === undefined) throw new Error("not signed in");
      const agent = await Agent.create({
        apiKey: kept.apiKey,
        model: { id: model },
        tools: [],
        disallowedTools: TOOLS,
        ...(instructions === "" ? {} : { systemPrompt: instructions }),
        local: { cwd: process.cwd(), settingSources: [], fs: emptyFs() },
      });
      const run = await agent.send(prompt);
      for await (const said of run.stream()) {
        if (said.type === "tool_call") print({ type: "tool" });
        else if (said.type === "assistant") {
          for (const block of said.message.content) print(block.type === "text" ? block : { type: "tool" });
        }
      }
      const { status, usage, error } = await run.wait();
      if (usage !== undefined) print({ type: "usage", usage });
      print(
        status === "finished" ? { type: "done", whole: true } : { type: "failed", error: error?.message ?? status },
      );
    }
  } catch (e) {
    print({ type: "failed", error: e instanceof Error ? e.message : "failed" });
    process.exitCode = 1;
  }
}
