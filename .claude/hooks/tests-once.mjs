// Refuses a command that would run tests past the record of passes (tools/build-cache), and says which to use instead.
// It reads the command as the shell would divide it, and runs none of it. It lets through whatever it doesn't know, and
// where it breaks itself it warns and lets the command go on. It doesn't see a command put together from variables, one
// that another program starts (node -e, python, a package's script), or a script that isn't there yet.

import { readFileSync, statSync } from "node:fs";
import { basename, resolve } from "node:path";

const AGAIN = "A test runs only if something it rests on has changed since it last passed.";
const ONCE = "pnpm once <file> [arguments]   (in a package's folder: pnpm -w once test/x.test.ts)";
/** The variable by which a command says that Bob asked for it: BOB_ASKED_FOR=walk pnpm walk */
const ASKED = "BOB_ASKED_FOR";

const KEYWORDS = new Set(["do", "then", "else", "elif", "if", "while", "until", "!", "{", "time"]);
/** Programs that run the command that follows their own options. */
const WRAPPERS = /^(xargs|timeout|nohup|nice|ionice|env|sudo|stdbuf|command|exec|setsid|find|watch|flock|parallel)$/;
const SHELLS = /^(ba|z|da)?sh$/;
const TEST_FILE = /\.test\.[cm]?[jt]s$/;
const CHECKS = /^(checks|store-checks|model-checks|guard-checks)\.ts$/;

/** Divides a command into its simple commands, each a list of words without their quotes, with what `$(...)` and
 *  backticks hold and what is given to a shell as a here-document as commands of their own. */
export function commandsIn(text) {
  const commands = [];
  const waiting = [];
  let words = [];
  let word = null;
  const endWord = () => {
    if (word !== null) words.push(word);
    word = null;
  };
  const end = () => {
    endWord();
    if (words.length > 0) commands.push(words);
    words = [];
  };
  /** Where the bracket that opens before `at` closes. */
  const closing = (at) => {
    let quote = "";
    for (let depth = 1; at < text.length; at++) {
      const sign = text[at];
      if (sign === "\\" && quote !== "'") at++;
      else if (quote !== "") quote = sign === quote ? "" : quote;
      else if (sign === "'" || sign === '"') quote = sign;
      else if (sign === "(") depth++;
      else if (sign === ")" && --depth === 0) return at;
    }
    return at;
  };
  /** Takes in what is put in place of itself at `at`, and answers where it ends; or -1 where nothing is. */
  const inserted = (at) => {
    const isTick = text[at] === "`";
    if (!isTick && !(text[at] === "$" && text[at + 1] === "(")) return -1;
    const tick = text.indexOf("`", at + 1);
    const to = isTick ? (tick < 0 ? text.length : tick) : closing(at + 2);
    commands.push(...commandsIn(text.slice(at + (isTick ? 1 : 2), to)));
    word = `${word ?? ""}$`;
    return to;
  };
  for (let at = 0; at < text.length; at++) {
    const sign = text[at];
    const to = inserted(at);
    if (to >= 0) at = to;
    else if (sign === "\\") {
      at++;
      if (text[at] !== "\n") word = (word ?? "") + (text[at] ?? "");
    } else if (sign === "'") {
      const last = text.indexOf("'", at + 1);
      word = (word ?? "") + text.slice(at + 1, last < 0 ? text.length : last);
      at = last < 0 ? text.length : last;
    } else if (sign === '"') {
      word ??= "";
      for (at++; at < text.length && text[at] !== '"'; at++) {
        const within = inserted(at);
        if (within >= 0) at = within;
        else word += text[at] === "\\" ? text[++at] : text[at];
      }
    } else if (sign === "#" && word === null) {
      while (at + 1 < text.length && text[at + 1] !== "\n") at++;
    } else if (sign === "<" && text[at + 1] === "<" && text[at + 2] !== "<") {
      const [whole, name] = /^<<-?\s*["'\\]?([\w-]+)["']?/.exec(text.slice(at)) ?? ["<<"];
      if (name !== undefined) waiting.push(name);
      at += whole.length - 1;
    } else if (sign === "\n") {
      const first = [...words, ...(word === null ? [] : [word])];
      end();
      for (const name of waiting.splice(0)) {
        const rest = text.slice(at + 1);
        const [body] = rest.split(new RegExp(`^\\s*${name}\\s*$`, "m"), 1);
        if (SHELLS.test(basename(first[0] ?? ""))) commands.push(...commandsIn(body));
        at += body.length + (rest.slice(body.length).match(/^.*\n?/)?.[0].length ?? 0);
      }
    } else if (sign === "&" && (text[at + 1] === ">" || text[at - 1] === ">")) endWord();
    else if (/[;&|()]/.test(sign)) end();
    else if (/\s/.test(sign)) endWord();
    else word = (word ?? "") + sign;
  }
  end();
  return commands;
}

/** Why a command is refused, in one line, or null. `cwd` is where it is run, or null where that isn't known. */
export function refusal(text, cwd = process.cwd(), depth = 0, given = new Set()) {
  let at = cwd;
  const asked = new Set(given);
  for (const all of commandsIn(text)) {
    let words = [...all];
    while (words.length > 0 && (KEYWORDS.has(words[0]) || /^(export$|\w+=)/.test(words[0]))) {
      const [, name, value] = words.shift().match(/^(\w+)=(.*)$/s) ?? [];
      if (name === ASKED) asked.add(value);
    }
    while (WRAPPERS.test(basename(words[0] ?? ""))) {
      for (const each of words) if (each.startsWith(`${ASKED}=`)) asked.add(each.slice(ASKED.length + 1));
      const from = basename(words[0]) === "find" ? words.findIndex((each) => /^-(exec|execdir|ok)$/.test(each)) : 0;
      // Its own options with their values, as in xargs -I {} -P 4, timeout -s KILL 5m and env A=1.
      const to = from < 0 ? -1 : words.findIndex((each, n) => n > from && !/^(-.*|\w+=.*|\{\}|[\d.]+[smhd]?|[A-Z]+)$/s.test(each));
      words = to < 0 ? [] : words.slice(to);
    }
    const [first = "", ...rest] = words;
    if (first === "cd") {
      const to = rest.find((each) => !each.startsWith("-"));
      // A variable stays in the place by its name: what follows it still tells a folder.
      at = to === undefined || /\$[^/]*$/.test(to) || (at === null && !to.startsWith("/")) ? null : resolve(at ?? "/", to);
      continue;
    }
    const why = ofCommand(basename(first), first, rest, at, depth, asked);
    if (why !== null) return why;
  }
  return null;
}

function ofCommand(program, first, rest, cwd, depth, asked) {
  const again = (words) => ofCommand(basename(words[0] ?? ""), words[0] ?? "", words.slice(1), cwd, depth, asked);
  const plain = rest.filter((word) => !word.startsWith("-"));
  if (SHELLS.test(program) || /^(\.|source)$/.test(first) || /\.sh$/.test(first)) {
    const said = rest.findIndex((word) => /^-[a-z]*c$/.test(word));
    if (SHELLS.test(program) && said >= 0) return refusal(rest[said + 1] ?? "", cwd, depth, asked);
    const script = scriptAt(cwd, /\.sh$/.test(first) ? first : (plain[0] ?? ""));
    const why = script === null || depth > 2 ? null : refusal(script, cwd, depth + 1, asked);
    return why === null ? null : `${why} (it stands in the script ${plain[0] ?? first})`;
  }
  if (program === "turbo") return `turbo run by itself knows none of the record's rules. ${AGAIN} Use: pnpm check <folder>, or pnpm turbo ...`;
  if (program === "npx") return plain.length === 0 ? null : again(rest.slice(rest.indexOf(plain[0])));
  if (program === "pnpm" || program === "npm") return ofPackageManager(program, rest, cwd, again, asked);
  if (program !== "node") return null;
  const script = rest.findIndex((word) => /\.[cm]?[jt]s$/.test(word));
  const flags = script < 0 ? rest : rest.slice(0, script);
  // What follows -e is a program's text and not a file.
  if (flags.some((word) => /^(-e|-p|--eval|--print)$/.test(word))) return null;
  if (flags.includes("--test")) return `node --test goes past the record of passes. ${AGAIN} Use: ${ONCE}`;
  if (script < 0) return null;
  const file = rest[script];
  const args = rest.slice(script + 1);
  const place = cwd === null ? file : resolve(cwd, file);
  if (TEST_FILE.test(file)) return `a test file run by node goes past the record of passes. ${AGAIN} Use: ${ONCE}`;
  if (/build-cache\/src\/cli\.ts$/.test(place)) return ofVerb(args, asked);
  if (/build-cache\/src\/walking\.ts$/.test(place)) return ofVerb(["walk"], asked);
  if (/build-cache\/src\/suite\.ts$/.test(place) && args.some((word) => TEST_FILE.test(word))) return `a test file named to suite.ts goes past the record of passes. ${AGAIN} Use: ${ONCE}`;
  const isThere = /(^|\/)tools\/ai-first-tests\/[^/]+$/.test(place) || (cwd === null && !file.includes("/"));
  const name = basename(file);
  if (!isThere) return null;
  if (CHECKS.test(name)) return `${name} run by node goes past the record of passes. ${AGAIN} Use: pnpm once tools/ai-first-tests/${name === "guard-checks.ts" ? "run.ts" : name}`;
  if (args.includes("--real-ai") || args.includes("--new-ledger")) return null;
  if (name === "run.ts" && place.includes("/")) return `run.ts with stand-ins goes past the record of passes. ${AGAIN} Use: pnpm once tools/ai-first-tests/run.ts`;
  if (name === "trial.ts") return `trial.ts with a stand-in goes past the record of passes. ${AGAIN} Use: node tools/ai-first-tests/trials.ts --forms=<name> (or pnpm once with these arguments)`;
  return null;
}

/** What `pnpm turbo`, `pnpm test:all` and `pnpm walk` are to do. */
function ofVerb(words, asked) {
  const which = words[0] === "all" ? "test:all" : words[0] !== "check" && words[0] !== "once" && words.some((word) => /^([^-].*#)?walk$/.test(word)) ? "walk" : null;
  if (which === null || asked.has(which)) return null;
  return `pnpm ${which} runs only when Bob asks for it, or for a release. If he did: ${ASKED}=${which} pnpm ${which}. Otherwise: pnpm check <folder>`;
}

function ofPackageManager(program, rest, cwd, again, asked) {
  let place = cwd;
  let at = 0;
  for (; at < rest.length && (rest[at].startsWith("-") || rest[at] === "run"); at++) {
    if (/^(-C|--dir|--prefix)$/.test(rest[at])) place = place === null ? rest[at + 1] : resolve(place, rest[at + 1] ?? "");
    if (/^(-C|--dir|--prefix|--filter|-F)$/.test(rest[at])) at++;
  }
  const [verb = "", ...more] = rest.slice(at);
  if (verb === "exec" || verb === "dlx") return again(more.filter((word, n) => word !== "--" || n > 0));
  if (verb === "test:all" || verb === "walk") return ofVerb([verb === "walk" ? "walk" : "all"], asked);
  if (verb === "turbo") return ofVerb(more, asked);
  if (!/^(test|t|tst)(:|$)/.test(verb)) return null;
  if (more.some((word) => TEST_FILE.test(word))) return `${program} test with a file goes past the record of passes. ${AGAIN} Use: ${ONCE}`;
  if (/(^|\/)tools\/canon\/?$/.test(place ?? "")) return `the canon tool's own test script goes past the record of passes. ${AGAIN} Use: pnpm turbo canon, or pnpm once tools/canon/test/<file>`;
  return null;
}

function scriptAt(cwd, name) {
  if (name === "" || name.includes("$") || (cwd === null && !name.startsWith("/"))) return null;
  const path = resolve(cwd ?? "/", name);
  const state = statSync(path, { throwIfNoEntry: false });
  return state?.isFile() && state.size < 200_000 ? readFileSync(path, "utf8") : null;
}

if (import.meta.main ?? process.argv[1]?.endsWith("/tests-once.mjs"))
  try {
    const { tool_input: input, cwd } = JSON.parse(readFileSync(0, "utf8"));
    const why = typeof input?.command === "string" ? refusal(input.command, cwd) : null;
    if (why !== null)
      console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: why } }));
  } catch (failure) {
    console.log(JSON.stringify({ systemMessage: `.claude/hooks/tests-once.mjs broke, and this command wasn't looked at: ${failure.message}` }));
  }
