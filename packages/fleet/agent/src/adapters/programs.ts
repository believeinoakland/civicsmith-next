// A provider's own program, asked through the keyholder that runs it. It takes words and gives words, so the
// conversation is written out in its prompt, its tools are described in what it is told, and its calls are read out of
// what it says. There is one form for each program, since each adds words of its own to what an AI is told.

import { type ProgramFacts, programCatalog } from "@civicsmith/fleet-provider-programs";
import type { JsonValue, Message } from "@civicsmith/found-ai-gate";
import type { Adapter, Answered, Asking, Turn } from "../../contract.ts";
import { SAID } from "../instructions.ts";
import { onlyJsonIn } from "../json-in.ts";
import { fieldsIn, isFields, isText, text } from "../values.ts";
import { BROKEN } from "./refusals.ts";
import { readsSettings } from "./settings.ts";
import { silent, takesOf, toldWithForm } from "./shared.ts";

/** Each turn is a line of JSON, so that nothing in a tool's answer can pass for a line of another's. */
const lineOf = (message: Message): readonly JsonValue[] => {
  if (message.kind === "words") return [{ from: "us", says: message.text }];
  return message.kind === "result" ? [{ from: "tool", call: message.call, says: message.text }] : [];
};
const linesOf = (turns: readonly Turn[]): readonly string[] =>
  turns
    .flatMap((turn) => (turn.from === "us" ? turn.messages.flatMap(lineOf) : turn.kept))
    .map((line) => JSON.stringify(line));

function toldTo({ told, tools, answer }: Asking): string {
  const offered = tools.map(({ name, purpose, takes }) => JSON.stringify({ tool: name, purpose, takes }));
  const parts = [toldWithForm(told, answer), ...(tools.length === 0 ? [] : [`${SAID.tools}\n${offered.join("\n")}`])];
  return parts.filter((part) => part !== "").join("\n\n");
}

/** The calls that a program's words are, or none where they are an answer. Calls within other words are none: they may
 *  be quoted from what it was shown. */
// canon:247219 — A rule the assistant is told is an instruction; a rule the system refuses is a fence
function callsIn(said: string): Answered["calls"] {
  const value = onlyJsonIn(said);
  if (!isFields(value) || Object.keys(value).length !== 1 || !Array.isArray(value.calls)) return [];
  return fieldsIn(value.calls)
    .filter(({ tool }) => isText(tool))
    .map(({ tool, takes }, at) => ({ id: `call-${at + 1}`, tool: text(tool), takes: takesOf(takes) }));
}

const adapterOf = ({ program, modelTaken }: ProgramFacts): Adapter => ({
  name: `program-${program}`,
  version: 1,
  by: "program",
  pictures: false,
  settings: readsSettings({ own: {}, fields: [] }),
  // What a program is asked has no word by which it may search, and one that tries a tool of its own is ended.
  search: () => "none",
  engines: [],
  write: (asking) => ({
    by: "program",
    ask: {
      instructions: toldTo(asking),
      prompt: [SAID.talk, ...linesOf(asking.turns)].join("\n"),
      model: modelTaken ? asking.model : null,
    },
  }),
  read(came) {
    if (came.by !== "program") return BROKEN;
    const { text: said, whole } = came;
    const calls = whole === false ? [] : callsIn(said);
    const ended = whole === false ? "length" : whole === null ? "length_unknown" : "finished";
    return {
      ...silent(calls.length > 0 ? "calls" : ended),
      text: said,
      calls,
      kept: said === "" ? [] : [{ from: "you", says: said }],
    };
  },
});

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const programs: readonly Adapter[] = programCatalog.map(adapterOf);
