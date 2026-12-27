# The first tests of the assistant with an AI

Bob, 27 December 2026: limits and budgets are to be in the first tests, "so that we have the proper safeguards in and debugged before investing in parts with more substance". This is the smallest thing that does it: the real `slice/ai-use`, `slice/ai-accounts` and `fleet/agent`, joined in a small world with invented words, and a money guard before anything that goes out. It is no package: no `pnpm check`, `ci` or lint runs it.

## Step 1: no AI

    node --no-warnings tools/ai-first-tests/run.ts

It takes about a minute, and prints what each limit did. `--only=<words>` runs one case, `--each-call` adds a line for each call. The providers are stand-ins (`stand-ins.ts`): one overspends, hangs, states no use, has no credit, is at its limit, or asks for more without end.

Not tried here, since other tests show it: a run's own bounds (`slice/assistant`, desk cases), and that an account's limit binds each member apart (`slice/ai-use`, limits cases). The desk here is a few lines that ask the accounts as `slice/assistant`'s does; it is not that desk. A ledger that can be read and not written isn't tried where the tests run as root.

## The guard (`guard.ts`)

It trusts nothing before it. `settings.ts` holds its numbers: one model, its prices, 2,000 tokens an answer, $0.05 a step, $1 for all calls ever written in one ledger.

- The most a call can cost is written in the ledger before it is sent: a token for each byte, at the dearest price. What it cost is written after. One that states nothing goes on counting as all it could.
- Nothing is sent where the ledger is gone, can't be read or written, is locked, or isn't whole; where a ceiling could be passed; where a call before cost more than it could; or where the request holds what can't be reckoned (another model, no bound, a picture, a search or an earlier answer of the provider's).
- **The stop:** `touch tools/ai-first-tests/ledger/STOP`. Nothing more goes out while the file is there. A call that is out already is still paid for.
- A lock left by a program that was cut off (`real.jsonl.lock`) is taken away by a person, once they have looked.

The ledger is kept on this machine alone and is not committed. A new machine has none, so the first real call there refuses until one is begun by hand, and that starts again at nothing. The limit that Bob sets at OpenAI is what holds over all of them.

## Step 2: the first real call

It asks one short question, after the statement that every new connection is told: two calls, well under a cent. It needs, all by Bob:

1. an OpenAI project of its own with a hard limit, prepaid credit, and auto-reload off; and a key of it;
2. the key stored in Cloudflare's AI Gateway (Provider Keys), under an alias;
3. a gateway token that may only run, saved as a network secret of this environment for `gateway.ai.cloudflare.com`, header `cf-aig-authorization`, prefix `Bearer`. It is added on the way: no program here sees it, and none is to be printed or put in a variable.

Read the prices in `settings.ts` again at the page it names. Then, with names and no secret:

    node --no-warnings tools/ai-first-tests/run.ts --new-ledger
    FIRST_TESTS_ACCOUNT=<account id> FIRST_TESTS_GATEWAY=<gateway> FIRST_TESTS_KEY_ALIAS=<alias> \
      NODE_USE_ENV_PROXY=1 node --no-warnings tools/ai-first-tests/run.ts --real-ai

Without `--real-ai` nothing can leave this machine. It prints the status and the cost of each call and the answer, and no header. Compare the cost with OpenAI's own usage page: the guard's figure is at the dearest price, so it is the higher.

What it can't show: that the main program's own binding finds the key by its alias, since here the call goes over HTTPS.
