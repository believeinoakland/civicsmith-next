// What an AI may write that its provider would refuse in the next request, in which its own turn goes back. Each row is
// given to each of the three forms, and the request that follows is held to what providers are known to refuse (`RULES`).

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Message } from "@civicsmith/found-ai-gate";
import { ADAPTERS, type Answered, type Asking, type Tool, type Turn } from "../contract.ts";

const FORMS = ["openai-chat", "openai-responses", "anthropic-messages"] as const;
type Form = (typeof FORMS)[number];
type Loose = { readonly [field: string]: any };

/** Where a rule is known from. The packages were read as published on 29 December 2026. */
const FROM = {
  anthropic: "@anthropic-ai/sdk 1.25.0, `resources/messages/messages.d.ts`",
  google: "@google/genai 3.12.0, on `FunctionDeclaration.name`: a letter or an underscore first",
  litellm:
    "litellm 1.115.1: `prompt_templates/factory.py`, `llms/anthropic/common_utils.py` and `.../chat/transformation.py`",
  openai: "openai 7.82.1, `chat/completions/completions.d.ts`: the names of functions, and what a message must hold",
  pydantic:
    "pydantic-ai-slim 2.85.0: `profiles/__init__.py` (`rejects_unpaired_tool_calls`) and `models/openai/_settings.py`, on reasoning",
  /** The words of the refusal are from no source that could be read. */
  memory: "memory alone",
} as const;

/** A request as every form states it: whose turn each thing is of, and what it is. */
type Part =
  | { readonly by: "us" | "ai"; readonly is: "text"; readonly text: string }
  | { readonly by: "ai"; readonly is: "thought" }
  | { readonly by: "ai"; readonly is: "call"; readonly id: unknown; readonly name: unknown; readonly takes: unknown }
  | { readonly by: "us"; readonly is: "result"; readonly id: unknown };

const list = (given: unknown): readonly Loose[] => (Array.isArray(given) ? given : []);
const partsIn: { readonly [F in Form]: (body: Loose) => readonly (readonly Part[])[] } = {
  "openai-chat": ({ messages }) =>
    list(messages)
      .filter(({ role }) => role !== "system")
      .map((one): readonly Part[] => {
        if (one.role === "tool") return [{ by: "us", is: "result", id: one.tool_call_id }];
        const by = one.role === "user" ? "us" : "ai";
        const said: readonly Part[] = typeof one.content === "string" ? [{ by, is: "text", text: one.content }] : [];
        return [
          ...said,
          ...list(one.tool_calls).map(
            ({ id, function: { name, arguments: takes } }): Part => ({ by: "ai", is: "call", id, name, takes }),
          ),
        ];
      }),
  "openai-responses": ({ input }) =>
    list(input).map((one): readonly Part[] => {
      if (one.type === "reasoning") return [{ by: "ai", is: "thought" }];
      if (one.type === "function_call")
        return [{ by: "ai", is: "call", id: one.call_id, name: one.name, takes: one.arguments }];
      if (one.type === "function_call_output") return [{ by: "us", is: "result", id: one.call_id }];
      const by = one.role === "user" ? "us" : "ai";
      return list(one.content).map(({ text }): Part => ({ by, is: "text", text }));
    }),
  "anthropic-messages": ({ messages }) =>
    list(messages).map(({ role, content }) =>
      list(content).map((one): Part => {
        if (one.type === "thinking") return { by: "ai", is: "thought" };
        if (one.type === "tool_use") return { by: "ai", is: "call", id: one.id, name: one.name, takes: one.input };
        if (one.type === "tool_result") return { by: "us", is: "result", id: one.tool_use_id };
        return { by: role === "user" ? "us" : "ai", is: "text", text: one.text };
      }),
    ),
};
const isObject = (value: unknown): boolean => typeof value === "object" && value !== null && !Array.isArray(value);
const objectIn = (value: unknown): boolean => {
  try {
    return typeof value === "string" && isObject(JSON.parse(value));
  } catch {
    return false;
  }
};
const callsIn = (parts: readonly Part[]) => parts.filter((one) => one.is === "call");

type Rule = readonly [
  refuses: string,
  from: readonly (keyof typeof FROM)[],
  forms: readonly Form[],
  is: (turns: readonly (readonly Part[])[], body: string) => boolean,
];
const RULES: readonly Rule[] = [
  [
    "a call by a name of other signs than letters, digits, _ and -, or over 64",
    ["openai", "google", "litellm"],
    FORMS,
    (turns) => callsIn(turns.flat()).some(({ name }) => !/^[a-zA-Z_][a-zA-Z0-9_-]{0,63}$/.test(String(name))),
  ],
  [
    "a call with no id, or two of one id",
    ["litellm", "pydantic"],
    FORMS,
    (turns) => {
      const ids = callsIn(turns.flat()).map(({ id }) => id);
      return ids.some((id) => typeof id !== "string" || id === "") || new Set(ids).size < ids.length;
    },
  ],
  [
    "a call without its result, or a result without its call",
    ["pydantic"],
    FORMS,
    (turns) => {
      const all = turns.flat();
      const results = all.flatMap((one) => (one.is === "result" ? [one.id] : []));
      return JSON.stringify(callsIn(all).map(({ id }) => id)) !== JSON.stringify(results);
    },
  ],
  [
    "arguments that are no text of an object",
    ["litellm"],
    ["openai-chat", "openai-responses"],
    (turns) => callsIn(turns.flat()).some(({ takes }) => !objectIn(takes)),
  ],
  [
    "arguments that are no object",
    ["anthropic"],
    ["anthropic-messages"],
    (turns) => callsIn(turns.flat()).some(({ takes }) => !isObject(takes)),
  ],
  [
    "a turn, or a text in it, that says nothing",
    ["litellm"],
    ["anthropic-messages"],
    (turns) =>
      turns.some((parts) => parts.length === 0 || parts.some((one) => one.is === "text" && one.text.trim() === "")),
  ],
  [
    "a turn of the AI's that says nothing",
    ["openai"],
    ["openai-chat"],
    (turns) => turns.some((parts) => parts.every((one) => one.is === "text" && one.text.trim() === "")),
  ],
  [
    "thinking that nothing follows",
    ["pydantic"],
    ["openai-responses", "anthropic-messages"],
    (turns) => turns.flat().some((one, at, all) => one.is === "thought" && all[at + 1]?.by !== "ai"),
  ],
  // Anthropic's own takes them as one turn (its SDK, on `messages`), and OpenAI's items have no turns.
  [
    "two turns of a user's in a row, as the templates of many open models",
    ["litellm"],
    ["openai-chat"],
    (turns) => {
      const isUsers = (at: number) => turns[at]?.some((one) => one.by === "us" && one.is === "text") === true;
      return turns.some((_, at) => isUsers(at) && isUsers(at + 1));
    },
  ],
  [
    "half of a pair of surrogates, in the request or in the arguments it holds as text",
    ["memory"],
    FORMS,
    (turns, body) =>
      [
        body,
        ...callsIn(turns.flat()).map(({ takes }) => JSON.stringify(objectIn(takes) ? parsed(String(takes)) : takes)),
      ].some((text) => /(^|[^\\])(\\\\)*\\ud[89a-f]/.test(text)),
  ],
];

type Wrote = {
  readonly text?: string;
  readonly thought?: true;
  /** A call's id, name and arguments, as text. */
  readonly calls?: readonly (readonly [id: string, name: string, takes: string])[];
};
const parsed = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};
/** What an AI wrote, as each form's provider hands it over. */
const AS: { readonly [F in Form]: (wrote: Wrote) => object } = {
  "openai-chat": ({ text = null, thought, calls = [] }) => ({
    choices: [
      {
        finish_reason: calls.length > 0 ? "tool_calls" : "stop",
        message: {
          role: "assistant",
          content: text,
          ...(thought ? { reasoning_content: "Hm." } : {}),
          tool_calls: calls.map(([id, name, takes]) => ({
            id,
            type: "function",
            function: { name, arguments: takes },
          })),
        },
      },
    ],
  }),
  "openai-responses": ({ text, thought, calls = [] }) => ({
    status: "completed",
    output: [
      ...(thought ? [{ type: "reasoning", id: "rs_1", summary: [], encrypted_content: "sealed" }] : []),
      ...(text === undefined
        ? []
        : [{ type: "message", role: "assistant", id: "msg_1", content: [{ type: "output_text", text }] }]),
      ...calls.map(([call_id, name, takes]) => ({ type: "function_call", call_id, name, arguments: takes })),
    ],
  }),
  "anthropic-messages": ({ text, thought, calls = [] }) => ({
    stop_reason: calls.length > 0 ? "tool_use" : "end_turn",
    content: [
      ...(thought ? [{ type: "thinking", thinking: "Hm.", signature: "s" }] : []),
      ...(text === undefined ? [] : [{ type: "text", text }]),
      ...calls.map(([id, name, takes]) => ({
        type: "tool_use",
        id,
        name,
        input: takes.trim() === "" ? {} : parsed(takes),
      })),
    ],
  }),
};

const FIND = "find_documents";
const LONG = "find_".repeat(20);
/** What an AI wrote, and the names its calls go back by. */
const ROWS: readonly (readonly [what: string, wrote: Wrote, back: readonly string[]])[] = [
  ["a call as it should be", { text: "I look.", thought: true, calls: [["c1", FIND, '{"words":"road"}']] }, [FIND]],
  [
    "OpenAI's slip of several calls in one",
    { calls: [["c1", "multi_tool_use.parallel", '{"tool_uses":[]}']] },
    ["unknown_multi_tool_use_parallel"],
  ],
  [
    "a tool that isn't there, by a name that could be",
    { calls: [["c1", "parallel_search", "{}"]] },
    ["parallel_search"],
  ],
  ["a tool's name but for a sign", { calls: [["c1", "find.documents", "{}"]] }, ["unknown_find_documents"]],
  ["a tool's name with more behind it", { calls: [["c1", `${FIND}\n`, "{}"]] }, [`unknown_${FIND}_`]],
  ["a name in signs that none takes", { calls: [["c1", "поиск 🔎", "{}"]] }, ["unknown________"]],
  ["a name that begins with a digit", { calls: [["c1", "1st", "{}"]] }, ["unknown_1st"]],
  ["a name too long", { calls: [["c1", LONG, "{}"]] }, [`unknown_${LONG}`.slice(0, 64)]],
  ["no name", { calls: [["c1", "", "{}"]] }, ["unknown_tool"]],
  [
    "two names that become one",
    {
      calls: [
        ["c1", "a.b", '{"n":1}'],
        ["c2", "a:b", '{"n":2}'],
      ],
    },
    ["unknown_a_b", "unknown_a_b"],
  ],
  [
    "calls with no id, beside one that has the id we would give",
    {
      calls: [
        ["", FIND, "{}"],
        ["call-2", FIND, "{}"],
        ["", FIND, "{}"],
      ],
    },
    [FIND, FIND, FIND],
  ],
  [
    "two calls of one id",
    {
      calls: [
        ["c1", FIND, '{"n":1}'],
        ["c1", FIND, '{"n":2}'],
      ],
    },
    [FIND, FIND],
  ],
  ["arguments of nothing", { calls: [["c1", FIND, ""]] }, [FIND]],
  ["arguments broken off", { calls: [["c1", FIND, '{"words": "ro']] }, [FIND]],
  ["arguments that are a list", { calls: [["c1", FIND, "[1]"]] }, [FIND]],
  ["a blank text beside a call", { text: "\n", calls: [["c1", FIND, "{}"]] }, [FIND]],
  ["nothing at all", {}, []],
  ["a blank text alone", { text: " \n" }, []],
  ["thinking alone", { thought: true }, []],
  ["half an emoji in a text", { text: "Look \ud83d" }, []],
  ["half an emoji in arguments", { calls: [["c1", FIND, '{"words":"\\ud83d","\\ud83d":1}']] }, [FIND]],
];

const TOOL: Tool = { name: FIND, purpose: "Finds.", takes: { type: "object" }, whole: false };
const words = (text: string): Message => ({ kind: "words", text });
const adapterOf = (form: Form) => {
  const found = ADAPTERS.find(({ name }) => name === form);
  assert.ok(found !== undefined);
  return found;
};
const FIRST: readonly Turn[] = [{ from: "us", messages: [words("ASKED")] }];
function answeredBy(form: Form, wrote: Wrote, turns: readonly Turn[]): Answered {
  const body = JSON.stringify(AS[form](wrote));
  const answered = adapterOf(form).read({ by: "request", status: 200, headers: {}, body }, turns);
  assert.ok("kept" in answered, form);
  return answered;
}
/** The turns with an answer, and with what we say to it. */
function withAnswer(turns: readonly Turn[], answered: Answered): readonly Turn[] {
  const results = answered.calls.map(({ id }, at): Message => ({ kind: "result", call: id, text: `RESULT ${at}` }));
  return [
    ...turns,
    ...(answered.kept.length === 0 ? [] : [{ from: "ai", kept: answered.kept } as const]),
    { from: "us", messages: results.length > 0 ? results : [words("AGAIN")] },
  ];
}
/** The turns as the next request holds them, once no rule refuses it. */
function next(form: Form, turns: readonly Turn[]): readonly (readonly Part[])[] {
  const asking: Asking = {
    ...{ model: "m", settings: {}, told: "TOLD", tools: [TOOL], answer: null, turns },
    ...{ endUser: null, mostWritten: 100, mostSearches: 0 },
  };
  const out = adapterOf(form).write(asking);
  assert.ok(out.by === "request");
  const sent = partsIn[form](JSON.parse(out.body));
  for (const [refuses, from, forms, is] of RULES)
    assert.ok(!forms.includes(form) || !is(sent, out.body), `${form} refuses ${refuses} (${from.join(", ")})`);
  return sent;
}

// canon:251ejq — One adapter per provider, with plans, prices and models held as data
for (const [what, wrote, back] of ROWS)
  test(`sent back so that no provider refuses it: ${what}`, () => {
    for (const form of FORMS) {
      const answered = answeredBy(form, wrote, FIRST);
      // Whoever reads the answer sees the names the AI wrote.
      const names = (wrote.calls ?? []).map(([, name]) => name);
      assert.deepEqual(
        answered.calls.map(({ tool }) => tool),
        names,
        form,
      );
      const turns = next(form, withAnswer(FIRST, answered));
      assert.deepEqual(
        callsIn(turns.flat()).map(({ name }) => name),
        back,
        form,
      );
      // Each call with the arguments it was written with, where they can be read, and in its own place.
      const takes = callsIn(turns.flat()).map((one) => (typeof one.takes === "string" ? parsed(one.takes) : one.takes));
      const meant = (wrote.calls ?? []).map(([, , given]) => (objectIn(given) ? parsed(given) : {}));
      if (!what.startsWith("half")) assert.deepEqual(takes, meant, form);
    }
  });

test("sent back so that no provider refuses it: calls of three answers with no id, or with one id", () => {
  for (const form of FORMS)
    for (const id of ["", "c1", "call-1"]) {
      let turns = FIRST;
      for (let n = 0; n < 3; n++) turns = withAnswer(turns, answeredBy(form, { calls: [[id, FIND, "{}"]] }, turns));
      assert.equal(callsIn(next(form, turns).flat()).length, 3);
    }
});

test("a signature that stands beside the calls goes back under the id its call goes back by", () => {
  const form = "openai-chat";
  const turns = withAnswer(FIRST, answeredBy(form, { calls: [["c1", FIND, "{}"]] }, FIRST));
  const call = (id: string) => ({ id, type: "function", function: { name: FIND, arguments: "{}" } });
  const signed = (data: string, id?: string) => ({
    type: "reasoning.encrypted",
    data,
    ...(id === undefined ? {} : { id }),
  });
  // Two calls of the id that an earlier one had, told apart by their order alone, and one of an id of its own.
  const message = {
    ...{ role: "assistant", content: null, tool_calls: [call("c1"), call("c1"), call("c2")] },
    reasoning_details: [signed("no call's"), signed("first", "c1"), signed("second", "c1"), signed("third", "c2")],
  };
  const body = JSON.stringify({ choices: [{ finish_reason: "tool_calls", message }] });
  const answered = adapterOf(form).read({ by: "request", status: 200, headers: {}, body }, turns);
  assert.ok("kept" in answered);
  const ids = answered.calls.map(({ id }) => id);
  assert.equal(new Set(["c1", ...ids]).size, 4);
  const [kept] = answered.kept as readonly Loose[];
  assert.deepEqual(kept?.reasoning_details, [
    signed("no call's"),
    ...["first", "second", "third"].map((data, at) => signed(data, ids[at])),
  ]);
});
