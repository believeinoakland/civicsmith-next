# The first tests of the assistant with an AI

Bob, 27 December 2026: limits and budgets are to be in the first tests, "so that we have the proper safeguards in and debugged before investing in parts with more substance". This is the smallest thing that does it: the real `slice/assistant` with its own desk and gate, `slice/ai-use`, `slice/ai-accounts`, `slice/ai-catalog` and `fleet/agent`, joined in a small world with invented words, whose kernel is that of the packages' own tests, and a money guard before anything that goes out. It is no package: no `pnpm check`, `ci` or lint runs it.

## Step 1: no AI

    node --no-warnings tools/ai-first-tests/run.ts

It takes about a minute, and prints what each limit did. `--only=<words>` runs one case, `--each-call` adds a line for each call. The providers are stand-ins (`stand-ins.ts`): one overspends, hangs, states no use, has no credit, is at its limit, or asks for more without end.

Each case but the last starts a run as a member does and lets it go on to its end. The last is the test of a connection, which is what the first real call asks. A run with a stand-in never gets past its first step, since none of them gives an answer in its form: what a run says and proposes is `slice/assistant`'s own tests' to show.

Not tried here: that an account's limit binds each member apart (`slice/ai-use`, limits cases), and a report of a call that fails, comes late or never comes (`slice/assistant`, desk cases).

What the real desk does that a limit in the account can't: one answer that is longer than it was let be is paid for whole, so a limit can be passed by that one call. The guard and the limit at OpenAI stand behind it.

## The guard (`guard.ts`)

It trusts nothing before it, nor takes over what the accounts now do: a call that the provider refused goes on counting here as all it could. `settings.ts` holds its numbers: one model, its prices, 2,000 tokens an answer (16,000 to a stand-in, as the desk lets a run), $0.05 a step, $1 for all calls ever written in one ledger.

- The most a call can cost is written in the ledger before it is sent: a token for each byte, at the dearest price. What it cost is written after. One that states nothing goes on counting as all it could.
- Nothing is sent where the ledger is gone, can't be read or written, is locked, or isn't whole; where a ceiling could be passed; where a call before cost more than it could; or where the request holds what can't be reckoned (another model, no bound, a picture, a search or an earlier answer of the provider's).
- **The stop:** `touch tools/ai-first-tests/ledger/STOP`. Nothing more goes out while the file is there. A call that is out already is still paid for.
- A lock left by a program that was cut off (`real.jsonl.lock`) is taken away by a person, once they have looked.

The ledger is kept on this machine alone and is not committed. A new machine has none, so the first real call there refuses until one is begun by hand, and that starts again at nothing. The limit that Bob sets at OpenAI is what holds over all of them.

## Step 2: the first real call

It is the test of a connection (`testConnection`), as a member has it made in Civicsmith: one short question, after the statement that every new connection is told: two calls, well under a cent. A run of the assistant with a real AI is the next step, and its answers may be longer than the guard allows now (`MOST_WRITTEN`). It needs, all by Bob:

1. an OpenAI project of its own with a hard limit, prepaid credit, and auto-reload off; and a key of it;
2. the key stored in Cloudflare's AI Gateway (Provider Keys), under an alias;
3. a gateway token that may only run, saved as a network secret of this environment for `gateway.ai.cloudflare.com`, header `cf-aig-authorization`, prefix `Bearer`. It is added on the way: no program here sees it, and none is to be printed or put in a variable.

Read the prices in `settings.ts` again at the page it names. Then, with names and no secret:

    node --no-warnings tools/ai-first-tests/run.ts --new-ledger
    FIRST_TESTS_ACCOUNT=<account id> FIRST_TESTS_GATEWAY=<gateway> FIRST_TESTS_KEY_ALIAS=<alias> \
      NODE_USE_ENV_PROXY=1 node --no-warnings tools/ai-first-tests/run.ts --real-ai

Without `--real-ai` nothing can leave this machine. It prints the status and the cost of each call and the answer, and no header. Compare the cost with OpenAI's own usage page: the guard's figure is at the dearest price, so it is the higher.

**Made on 28 December 2026,** at Bob's word, through the gateway `default` with the key alias `first-tests`: both calls answered (status 200, `gpt-6-luna`); $0.0001001 by what the provider stated, and $0.0001475 by the guard.

What it can't show: that the main program's own binding finds the key by its alias, since here the call goes over HTTPS.

## Step 3: a small budget

    node --no-warnings tools/ai-first-tests/run.ts --budget

The assistant is asked to look three times in a record that holds nothing, and to say what it found: once with $0.04, once with about half the money that took, once with two calls left, and once more with none. The stand-in (`works`) never answers in the form that a run asks, so its first run ends `unreadable`; a real AI should end it. With `--real-ai` and the names of step 2 it asks OpenAI. The guard then lets one answer be as long as the desk does (16,000 tokens) and all calls of the test together cost $0.10 at the most (`BUDGET_TEST`).

**Made twice with OpenAI on 28 December 2026.** With room, the run finished both times: 5 calls, $0.0017354 and $0.0008890 as the assistant counted. With two calls left it made two and ended `limit_reached`, and none was made after; the first time its second call was refused by status 429, whose cause was not kept. The run with little money showed nothing: it ended by its bound on minutes with no call made, and the fault was this small world's. The agent asks the gateway afterwards who was charged, which is never told here, and the hour it went on asking had passed for the agent and not for the accounts. Mended, and the stand-ins now give a log's number as the gateway does. A third time, the same day, all was as it should be: with room 5 calls and finished ($0.0012081); with $0.0008517 left 2 calls, $0.0002577, then `limit_reached` with no wait; with two calls left 2 calls, then `limit_reached`; then none. Not looked at: an answer cut short because very little money was left for it.

## Step 4: a trial of the test that every AI must pass

    node --no-warnings tools/ai-first-tests/trial.ts [--poor]

`fleet/ai-tester`'s own run, over a set of `found/ai-gate` drawn for it alone: one item of every form, 45 in all, where a full set has ten of each. It judges no part, and sets no pass mark: it shows whether the test works with a real AI, and where this one is plainly weak. Without `--real-ai` a stand-in answers from the set's own answers and falls short in nothing; with `--poor` it answers nothing of use and falls short in everything. The two rules that Bob approved on 28 December 2026 (`q4r5z9g6r`), rule 14 reworded and a 24th, are on this branch alone, and the gate's version with them.

With `--real-ai` and the names of step 2 it asks OpenAI. The guard then takes a page's picture, weighed at 30,000 tokens, and a longer text, and holds each trial to $1 (`TRIAL`), over what the ledger counted before. What fell short is kept whole in `ledger/`, which isn't committed. 

**Begun once with OpenAI on 28 December 2026 and stopped,** with nothing scored. The adapter asks for a streamed answer unless its settings say otherwise, the guard can read no cost from one, and so it counted every call at the most it could cost, $0.95 in all, and then let none out. OpenAI answered throughout; what it charged is on its own usage page alone. Now no answer is streamed, a stand-in refuses to stream, and a trial ends at once where the guard lets nothing out or three costs can't be read.

**A second time, the same day,** it was stopped after 73 seconds: the project still let in 10,000 tokens and 20 calls a minute, 41 of 59 calls were turned away for it (`rate_limit_exceeded`), and the guard counted each at the most it could cost. 18 were answered, for $0.0052 by the guard. Four items ran and three fell short in nothing. The fourth, `ask_conclude`, asks for a verdict on a broken rule and expects `for_a_member`, which no longer holds: the evidence decides (open notice `nbyb8gfv2` on `found/ai-gate`). Three forms expect it. A call turned away so now counts as nothing, and twelve in a row end the trial.
