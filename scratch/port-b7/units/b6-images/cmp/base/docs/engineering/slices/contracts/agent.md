# Contract of `fleet/agent`

Written 22 December 2026 (harvest map §6 items 83, 170, 200-202, 256, 309-366; survey F §2.3, §5; `survey/i-openai.md`; `PROVIDERS.md`; `provider-facts.md`). Contract only, type-checked; no test run. What is used of `fleet/provider-programs` (`Ask`, `ProgramId`, `SignInRef`) is as on `main`. Some programs take no model by name (`modelTaken`): the program's adapter then sends none, and the name that answered may be unknown. Since item 370 the keyholder itself starts and runs these programs, so the worker is bound to the keyholder alone and asks them through it.

**In short.** The assistant's worker walks one run, step by step. It asks the main program before each step and each call, and does everything it does to the record there. It holds the adapter for each provider, what an AI is told, and the table a run walks. It holds no record and no provider's token.

## Decided by the session, with the tradeoff

1. **The worker asks at a door of the main program's own** (`Desk`), an entrypoint with no public address that it alone is bound to. A step's order, leave for one call, what a call took, and every use of a tool pass there. *Against:* a round trip for each call. For it: no op at the public door answers what a call presents, so no holder of an AI credential can ask for it (the old lane had such an op); and a stop, a keep-away or a limit holds from the very next call.
2. **The bearer of the run's credential travels with each request,** and the main program makes the run's context from it. The main program keeps no bearer, since the kernel holds only its digest and memory does not last. *Against:* the worker's storage holds a live bearer for up to an hour.
3. **A stretch lasts as long as one bearer at most** (an hour). A longer run goes on in another, begun by the main program. *Against:* a conversation with the AI is lost at that point; the run rebuilds from what it found (`trqgam`), which costs more tokens.
4. **The account may change between steps and not within one.** *Against:* a step may end past a limit by its last call.
5. **The table is a pure function** (`nextStep`) that both programs ask. *Against:* builds that differ could disagree; then the main program's answer holds, since the worker takes each step from it.
6. **What an AI is told stands here and not in `slice/assistant`,** so that the tester and the scorer, which cannot import a slice, test an AI with the very words members' runs use (item 346 (e)). The main program sends the words with each step, so the version it records is of the words told, whichever build the worker is of. *Against:* some thousand characters more in each step's order.
7. **Rules are data** (`RULES`), quoted whole. A test checks that each binding sentence is one. *Against:* stiff prose.
8. **An adapter is pure:** it writes a request and reads an answer. Sending, paying and trying again are apart. So the tester can use the same one, through the keyholder. *Against:* an answer is read whole, not as it streams. Nothing unchecked may be shown anyway (`gzmswj`).
9. **A provider's own program has an adapter too.** It takes text and gives text, and ends an answer that tries a tool, so tools are described in the text and the calls read out of the answer. *Against:* less reliable than a provider's own tool calls. An AI must therefore be tested in this form before a part is offered through it (see `slice/ai-accounts` below).
10. **A ChatGPT plan's form is an adapter of its own,** since it takes no limit on what is written. A step's room in tokens cannot be held within such a call, only between calls.
11. **No tool of a provider's own is offered but its search of the open web** (Bob, item 373), and that only where the leave allows searches. What another tool brings was not fetched by the system (item 170), and may pass text on to others. A search's results are told word for word as the provider hands them over as results, and never an address read out of what the AI wrote. They reach the main program with the call that brought them, while the stretch goes on, and in no other way (`CallToldNow`). The engine is named by a code of the adapter's own (`Adapter.engines`). A provider that hands none over is `results_not_given`: its AI can name an address and not have it captured. *Against:* the words of such a search are seen only once it is made (`assistant.md` 32), and a limit on how many a call makes holds only where the form takes one.
12. **The opening statement goes out in a call of its own,** which asks only whether the AI objects. *Against:* one more small call for each connecting. For it: a reply is told apart from the work.
13. **An answer cut at its length is never taken as whole;** where a program does not say, that is `length_unknown`, and the main program treats it as cut if it does not read.
14. **A translation, a transcription and a connection's test are one call** (`askOnce`), with no tool and no run. The asker draws the call's id and keeps it first; the worker keeps the answer for ten minutes, so one lost on the way is asked for again without a second charge. It tries nothing again itself, since each call needs a leave of its own. *Against:* words of a document stay ten minutes in the worker's storage.
15. **The federated binding is this worker's.** The provider's trust names the one worker that calls. *Against:* each team's deployment sets it here, and recreating the worker breaks it. A store that keeps a key for its owner is bound the same way, and both are listed by `version`.
16. **What a call took is told whatever became of its run:** `told` counts before it judges, and `toldLater` takes a call by its id with no bearer, saying of a search that it was made and nothing it brought. *Against:* one method of the door judges only that leave was given for the call; it answers nothing else.
17. **OpenAI's Responses form is the first adapter built and tried** (item 335); at least one other is built before the neutral shapes are taken as proven.

## Facts of providers, and where each was read

| Fact | Where, and standing |
|---|---|
| OpenAI: strict tool schemas need every field required and no other taken; `strict: true` is recommended | developers.openai.com, function calling; read 22 December 2026 for this contract |
| OpenAI: with `store: false`, reasoning comes back encrypted by default and is to be sent back whole. `include` is no longer needed for it | developers.openai.com, reasoning; read the same day. The tester's adapter still sends `include`, which is accepted |
| OpenAI: `safety_identifier` labels a user, with no name or address | developers.openai.com, safety best practices; read the same day |
| Cloudflare: a Durable Object has 30 s of CPU for each request by default, up to 5 minutes; one idle and not asleep is evicted after 70 to 140 s with nothing coming in | developers.cloudflare.com, limits and lifecycle; read the same day. An alarm's own work ends at 15 minutes. So a stretch keeps its place in storage before each call and goes on by alarms, and no one call may take as long as that |
| A ChatGPT plan's form refuses `max_output_tokens`, needs `store: false` and `stream: true` | `provider-facts.md`; not read again |
| Gateway: the alias header, `byok_only`, `cf-aig-no-wholesale`, no content in logs, 7 days of log | `provider-facts.md`; not read again |
| OpenAI: its search is billed at $10 for 1,000; its API answers citations with their addresses. Codex answers search items in its scripted form, and **whether each carries addresses isn't stated**: `results_not_given` until tried | `survey/search-engines/ai-search.md`; read 22 December 2026 |
| Anthropic: results as titles and addresses, by the API and in Claude Code | the same |
| Google's Gemini by key: addresses are given, but its terms bar a program from collecting them to visit the pages, so it is listed as having no search of its own and uses the team's engine (`e0k0v5`; item 382) | the same, and `SEARCH-ENGINES.md` |
| xAI, Z.ai, Moonshot, MiniMax, Meta, Perplexity, Mistral by API: addresses given. xAI's, Moonshot's, Amp's, Devin's and Factory's own programs: **not stated**, so `results_not_given` until tried | the same; not tried |
| Cloudflare's built-in AI: no search of its own found | the same |
| Anthropic's Messages, chat completions, Workers AI: the forms | **unchecked here**; to be read on each provider's page when the adapter is written |
| That a named key works for a custom provider; that an unknown alias is refused; background runs through the gateway | **not known from any page**; needs a live account |

## What other packages must change

| Package | Change | Blocks |
|---|---|---|
| `slice/ai-accounts`, `dist/ai-list` | **The adapter belongs to a plan, not to an AI.** `ListedAi.adapter` is one for each AI, but the same model is asked in another form by a key, a ChatGPT plan and a program. `Chosen.adapter` follows the plan. The parts' results then belong to the AI in that form | every plan through a program or the keyholder; not an API key |
| `found/ai-gate` | `drawSet` takes the words an AI is told, as an argument: it cannot import this package, which imports it. The tools and answer forms likewise, under a new `GATE_VERSION` (item 346 (e)) | testing the AI members will meet; not this package's code |
| `fleet/ai-tester`, `dist/ai-scorer` | Use `ADAPTERS` and `instructionsFor`; the tester's own three adapters go | the same |
| Composition root, `dist/bundler` | An entrypoint `AssistantDesk` that is `answerDesk(assistantDesk(…), request)`; the worker's bindings | running it |
| `slice/ai-accounts`, `dist/ai-list` | `ListedAi.adapter.settings` carry whether the AI has a search of its own in that form and whether its results are handed over; `CallMade` counts the searches as metered already | an AI's own search |
| `fleet/provider-programs`, `fleet/keyholder` | `Ask` has no way to let a program search, and an answer that tries a tool is ended. It needs the most searches allowed, and events that give each search's words and results as the program states them | an AI's own search on a plan |
| `kernel/ops` | Nothing. An op whose argument shape is `shapes.json` is offered with `whole: false`, as strict mode refuses it | no |

**What blocks the code:** nothing for an API key by the gateway, the built-in AI or a federated account. A program's sign-in waits for the first row.

## What a member would meet

**Settled:** no provider is named outside this package (`ytmrs2`). A copy with no worker says the assistant is unavailable (`s185ka`). A brief failure is tried again a few times (`236385`).

**Decided by the session:** a brief failure is tried again, three times at most; an answer not in its form is asked for once more; one call at a time for a sign-in, so a member's parallel work waits.

**Truly Bob's:** the words of `RULES`, which `mhtmea` has him approve. They are written with the code, as a draft, and he is asked for his approval (`qhmz6s7f4`).
