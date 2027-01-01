// The version of all that an AI is told: a digest, worked out as the module loads, so that no change of a word, or of the
// form a tool is told in, can leave the version as it was.

import type { Asking, Turn } from "../contract.ts";
import { ADAPTERS } from "./adapters/index.ts";
import { exchangeTold, instructionsFor, PUT_TOGETHER, SAID } from "./instructions.ts";
import { RULES } from "./rules.ts";
import { type Fields, isFields, parsed } from "./values.ts";

const us = (...messages: Extract<Turn, { readonly from: "us" }>["messages"]): Turn => ({ from: "us", messages });

/** One asking with a tool in it, told by each adapter in its own form. */
const SAMPLE: Omit<Asking, "turns"> = {
  model: "",
  settings: {},
  told: "",
  tools: [{ name: "name", purpose: "purpose", takes: {}, whole: true }],
  answer: null,
  endUser: null,
  mostWritten: 1,
  mostSearches: 0,
};

/** How each adapter tells of a tool; and all a program is told, since its form is in words. */
function formsTold(): readonly string[] {
  const forms = ADAPTERS.map(({ write, read }) => {
    const said = read({ by: "program", text: "said", whole: true });
    const kept = "kept" in said ? said.kept : [];
    const turns = [us({ kind: "words", text: "asked" }), { from: "ai", kept } as const];
    const out = write({ ...SAMPLE, turns: [...turns, us({ kind: "result", call: "call", text: "found" })] });
    if (out.by === "program") return [out.ask.instructions, out.ask.prompt];
    const body = parsed(out.body);
    return isFields(body) ? (body satisfies Fields).tools : null;
  });
  return [...new Set(forms.map((form) => JSON.stringify(form)))];
}

/** Every word an AI is told, and the form of every tool. */
export const TOLD: string = JSON.stringify([
  RULES,
  PUT_TOGETHER,
  // How they are put together.
  instructionsFor("ask", "look"),
  exchangeTold("investigate", "another_account"),
  SAID,
  formsTold(),
]);

/** It guards nothing, so it need not be one that nobody could forge. */
function digest(words: string): string {
  let hash = 0xcbf29ce484222325n;
  for (let at = 0; at < words.length; at++)
    hash = BigInt.asUintN(64, (hash ^ BigInt(words.charCodeAt(at))) * 0x100000001b3n);
  return hash.toString(16).padStart(16, "0");
}

// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
export const INSTRUCTIONS_VERSION: string = `1-${digest(TOLD)}`;
