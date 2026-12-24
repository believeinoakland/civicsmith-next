// Every adapter, by its program's name in the catalog.

import type { Adapter } from "./adapter.mts";
import { adapter as amp } from "./programs/amp.mts";
import { adapter as antigravity } from "./programs/antigravity.mts";
import { adapter as claudeCode } from "./programs/claude-code.mts";
import { adapter as codebuddy } from "./programs/codebuddy.mts";
import { adapter as codex } from "./programs/codex.mts";
import { adapter as copilot } from "./programs/copilot.mts";
import { adapter as cursor } from "./programs/cursor.mts";
import { adapter as deepseekHarness } from "./programs/deepseek-harness.mts";
import { adapter as devin } from "./programs/devin.mts";
import { adapter as droid } from "./programs/droid.mts";
import { adapter as gemini } from "./programs/gemini.mts";
import { adapter as grokBuild } from "./programs/grok-build.mts";
import { adapter as hermes } from "./programs/hermes.mts";
import { adapter as junie } from "./programs/junie.mts";
import { adapter as kilo } from "./programs/kilo.mts";
import { adapter as kimiCode } from "./programs/kimi-code.mts";
import { adapter as mimoCode } from "./programs/mimo-code.mts";
import { adapter as mmx } from "./programs/mmx.mts";
import { adapter as muse } from "./programs/muse.mts";
import { adapter as ollama } from "./programs/ollama.mts";
import { adapter as opencode } from "./programs/opencode.mts";
import { adapter as oz } from "./programs/oz.mts";
import { adapter as poeCode } from "./programs/poe-code.mts";
import { adapter as qwenCode } from "./programs/qwen-code.mts";
import { adapter as stepCode } from "./programs/step-code.mts";
import { adapter as tabnine } from "./programs/tabnine.mts";
import { adapter as vibe } from "./programs/vibe.mts";
import { adapter as zcode } from "./programs/zcode.mts";

export const adapters: Readonly<Record<string, Adapter>> = {
  codex,
  copilot,
  "grok-build": grokBuild,
  vibe,
  hermes,
  mmx,
  "claude-code": claudeCode,
  "qwen-code": qwenCode,
  codebuddy,
  ollama,
  cursor,
  amp,
  devin,
  tabnine,
  kilo,
  gemini,
  antigravity,
  muse,
  zcode,
  "deepseek-harness": deepseekHarness,
  "kimi-code": kimiCode,
  opencode,
  "poe-code": poeCode,
  droid,
  junie,
  "step-code": stepCode,
  "mimo-code": mimoCode,
  oz,
};
