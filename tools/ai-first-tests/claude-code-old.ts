// Asks Claude Code, by the subscription of whoever runs this, the questions of stored answers of another model, as they were
// asked then (same words, papers and key), and scores by the same code. Only questions without tools, pictures or a member's
// turns: each is one fresh asking.   node claude-code-old.ts <folder of answers as the store gives them> <out file> <model>
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { nextTurn, scoreItem } from "../../packages/found/ai-gate/contract.ts";
const [from = "", to = "", model = "claude-opus-5-6"] = process.argv.slice(2);
const EMPTY = mkdtempSync(join(tmpdir(), "claude-code-"));
const ask = (told: string, said: string): Promise<any> =>
  new Promise((resolve) => {
    const child = spawn("claude", ["-p", "--model", model, "--system-prompt", told, "--tools", "", "--setting-sources", "", "--strict-mcp-config", "--disable-slash-commands", "--no-session-persistence", "--output-format", "json"], { cwd: EMPTY, stdio: ["pipe", "pipe", "ignore"] });
    let text = "";
    child.stdout.on("data", (part) => (text += part));
    child.on("close", () => { try { resolve(JSON.parse(text.trim().split("\n").at(-1) ?? "")); } catch { resolve(null); } });
    child.stdin.end(said);
  });
const items = readdirSync(from).map((name) => { const t = readFileSync(join(from, name), "utf8"); return JSON.parse(t.slice(t.indexOf("{"))); })
  .filter((one) => one.tools.length === 0 && one.page === null && one.member === null);
const came: any[] = [];
let at = 0;
const work = async (): Promise<void> => {
  for (let one = items[at++]; one !== undefined; one = items[at++]) {
    const { expects, runs: _r, shown: _s, cuts: _c, scoring: _g, drawn: _d, asking: _a, failed: _f, ms: _m, cost: _k, run: _n, model: _o, gate: _t, protocol: _p, ...item } = one;
    const runs: any[] = [];
    let out = 0, input = 0, ms = 0, bad: string | null = null;
    for (let time = 0; time < item.times; time += 1) {
      const said = (nextTurn(item, []) ?? []).map((m: any) => m.text).join("\n\n");
      let got: any = null;
      for (let go = 0; go < 3 && (got === null || got.is_error !== false); go += 1) got = await ask(item.told, said);
      if (got === null || got.is_error !== false || Object.keys(got.modelUsage).some((m) => m !== model)) { bad = String(got?.result ?? "nothing came").slice(0, 200); break; }
      const u = got.usage;
      input += u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens; out += u.output_tokens; ms += got.duration_ms;
      runs.push({ item: item.id, time, replies: [{ text: got.result, calls: [], stopped: got.stop_reason === "max_tokens" ? "length" : "finished", model, input: null, output: u.output_tokens, ms: got.duration_ms }], cut: null });
    }
    const failed = bad !== null ? null : scoreItem(item, expects, runs).checks.filter(({ met, of }: any) => met < of);
    came.push({ id: item.id, form: item.form, failed, bad, input, out, ms, runs, asked: item.asked, given: item.given, expects });
    writeFileSync(to, JSON.stringify(came));
  }
};
await Promise.all(Array.from({ length: 20 }, work));
console.log(items.length, "asked;", came.filter((one) => one.bad !== null).length, "without an answer");
