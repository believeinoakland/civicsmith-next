# The first tests of the assistant with an AI

Bob, 27 December 2026: limits and budgets are to be in the first tests, "so that we have the proper safeguards in and debugged before investing in parts with more substance". This is the smallest thing that does it: the real `slice/assistant` with its own desk and gate, `slice/ai-use`, `slice/ai-accounts`, `slice/ai-catalog` and `fleet/agent`, joined in a small world with invented words, whose kernel is that of the packages' own tests, and a money guard before anything that goes out. It is no package: no `pnpm check`, `ci` or lint runs it.

## Its checks, each once for every state of what it rests on

None of them is run by `node`: that goes past the record of passes (`tools/build-cache/README.md`), and repeats what hasn't changed. From the root:

    pnpm once tools/ai-first-tests/run.ts                 # the guard and step 1, with stand-ins
    pnpm once tools/ai-first-tests/checks.ts              # and store-checks.ts
    pnpm once tools/ai-first-tests/model-checks.ts        # its twenty-seven parts, two at once; or one, --part=<1-27>
    node tools/ai-first-tests/trials.ts [--papers=<folder>] [--forms=<name,name>] [--dry]

`trials.ts` asks the good stand-in and the poor one ten items of every kind of question, invented or on the papers of every folder in `<folder>`, and keeps each kind by itself in that record. After a change of one question, of its key or of a page that it names, it runs that kind alone; after a change of what all of them go through (`trial.ts`, the adapters, the scoring) all of them. `--dry` says which would run. A new part of `model-checks.ts` goes into its list `PARTS`: a change within one part runs that part alone.

## Step 1: no AI

    pnpm once tools/ai-first-tests/run.ts

It takes about a minute, and prints what each limit did. `--only=<words>` runs one case, `--each-call` adds a line for each call. The providers are stand-ins (`stand-ins.ts`): one overspends, hangs, states no use, has no credit, is at its limit, or asks for more without end.

Each case but the last starts a run as a member does and lets it go on to its end. The last is the test of a connection, which is what the first real call asks. A run with a stand-in never gets past its first step, since none of them gives an answer in its form: what a run says and proposes is `slice/assistant`'s own tests' to show.

Not tried here: that an account's limit binds each member apart (`slice/ai-use`, limits cases), and a report of a call that fails, comes late or never comes (`slice/assistant`, desk cases).

What the real desk does that a limit in the account can't: one answer that is longer than it was let be is paid for whole, so a limit can be passed by that one call. The guard and the limit at OpenAI stand behind it.

## The guard (`guard.ts`)

It trusts nothing before it, nor takes over what the accounts now do: a call that the provider refused goes on counting here as all it could. `settings.ts` holds its numbers: the models that may be asked, each with its provider and its prices, 2,000 tokens an answer (16,000 to a stand-in, as the desk lets a run), $0.05 a step, $1 for all calls ever written in one ledger.

- The most a call can cost is written in the ledger before it is sent: a token for each byte, at the asked model's dearest price, and at its dearer prices where the call could be long enough for them. What it cost is written after, every token sent at that dearest price, those from the cache among them. One that states nothing goes on counting as all it could.
- Nothing is sent where the ledger is gone, can't be read or written, is locked, or isn't whole; where a ceiling could be passed; where a call before cost more than it could; or where the request holds what can't be reckoned (another model, no bound, a stream, a picture, a search or an earlier answer of the provider's). It knows three forms of request, OpenAI's Responses, Anthropic's Messages and OpenAI's chat form as Google takes it, field by field.
- A call turned away for coming too fast (status 429, with the provider's own word for it) counts as nothing. One refused for any other reason goes on counting.
- **The stop:** `touch tools/ai-first-tests/ledger/STOP`. Nothing more goes out while the file is there. A call that is out already is still paid for.
- Where another program has the ledger it is waited for, three seconds at most, and then the call is refused. A lock left by a program that was cut off (`real.jsonl.lock`) is taken away by a person, once they have looked.
- An answer whose cost can't be written down is kept, and all that was held for its call goes on counting.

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

**Made on 28 December 2026,** at Bob's word: both calls answered (status 200, `gpt-6-luna`); $0.0001001 by what the provider stated, and $0.0001475 by the guard.

What it can't show: that the main program's own binding finds the key by its alias, since here the call goes over HTTPS.

## Step 3: a small budget

    node --no-warnings tools/ai-first-tests/run.ts --budget

The assistant is asked to look three times in a record that holds nothing, and to say what it found: once with $0.04, once with about half the money that took, once with two calls left, and once more with none. The stand-in (`works`) never answers in the form that a run asks, so its first run ends `unreadable`; a real AI should end it. With `--real-ai` and the names of step 2 it asks OpenAI. The guard then lets one answer be as long as the desk does (16,000 tokens) and all calls of the test together cost $0.10 at the most (`BUDGET_TEST`).

**Made twice with OpenAI on 28 December 2026.** With room, the run finished both times: 5 calls, $0.0017354 and $0.0008890 as the assistant counted. With two calls left it made two and ended `limit_reached`, and none was made after; the first time its second call was refused by status 429, whose cause was not kept. The run with little money showed nothing: it ended by its bound on minutes with no call made, and the fault was this small world's. The agent asks the gateway afterwards who was charged, which is never told here, and the hour it went on asking had passed for the agent and not for the accounts. Mended, and the stand-ins now give a log's number as the gateway does. A third time, the same day, all was as it should be: with room 5 calls and finished ($0.0012081); with $0.0008517 left 2 calls, $0.0002577, then `limit_reached` with no wait; with two calls left 2 calls, then `limit_reached`; then none. Not looked at: an answer cut short because very little money was left for it.

## Step 4: a trial of the test that every AI must pass

    node --no-warnings tools/ai-first-tests/trial.ts [--poor]

`fleet/ai-tester`'s own run, over a set of `found/ai-gate` drawn for it alone: one item of every form; `--each=10` asks a full set, ten of each, under a ceiling of its own (`FULL_TRIAL`). It judges no part, and sets no pass mark: it shows whether the test works with a real AI, and where this one is plainly weak. At its end it prints for each form the items asked, how many were flawless, and an item's median time and mean cost, by the use the provider stated, over all the calls it took. A form marked "to be read" has sentences, or copied words, that code can't judge: `READ_FORMS` of `found/ai-gate` says what a second AI or a person has to look for in its answers before its figure is relied on. Its other options:

- `--model=<id>`: one of those in `settings.ts`; `gpt-6-luna` where none is named. A Claude model is asked by the adapter `anthropic-messages`, and a Gemini model by `openai-chat` (see below).
- `--forms=<name,name>` and `--part=<name>`: the set is drawn as ever, and only the items of these are asked.
- `--most=<dollars>`: a lower ceiling for this run. It never raises the one in `settings.ts`.
- `--protocol=<name>`: a way of asking from `protocols.ts`.
- `--draw=<name>`: the same items each time, so that two ways of asking or two models meet the same ones. For practice; what a model is judged by is drawn anew.
- `--print=typed` or `--print=copied`: the words of the pages in ordinary print, clean or as a poor photocopy. For practice alone.
- `--words`: what is wrong with a key on papers is told whole. Without it the item and the check are named and no words, since they may name people.
- `--papers=<folder>`: items on real papers or kept web pages, which stay on this machine, in place of the invented ones (`papers.ts`); `--each` takes the first so many of every form. A key is refused, by item and check, where it lacks what a check needs or has blank words, or where the good answer that the program makes from it falls short.
- `--pace=<tokens>`: no more than so many in a minute. An item that is larger by itself isn't sent, and is named.
- `--store=<path of canon.mjs>`: the run is joined to the tests' store, see below. `--practice` says that its items are for practice; `--draw` and `--print` say so by themselves.

**With `--store`** (`store.ts`; the commands are `canon ai-tests`, on `main` in `tools/canon`) a run first finds the test of every form it asks, and is refused where one is missing, retired, without its words, or of another question or scoring than this program's. It holds its ceiling at the provider, so give a low `--most`, and asks nothing where the store refuses. Every item whose askings are all through is sent at once, whole: with all that the AI was told, asked and shown, the answer's fields, the key as asked, the secret and the number that an invented item was drawn from, a digest of what was sent in each asking, and the state of the scoring (the digest of `score.ts` and what it imports; the run's name ends with its first letters), so that the answer can be scored again (`rescore.ts`, below). What doesn't come through stays in `ledger/to-store/`, with the program whose it is, and is sent up to three times more at the end. The protocol is the store's present version of its name, or `--protocol=<name>@<version>`, and the run is refused where its words aren't those of `protocols.ts`; `--forms=<form>@<version>` refuses another version of the test. Where an answer can't be written down, nothing more is asked, and it is written to another folder or tried again at the end. The hold is settled once with what the ledger counted, also after a failure or a signal, when calls still out count as all they could cost. What is held stands in `ledger/holds/` until it is settled: where a run was killed, or couldn't settle, or never heard that the store held the money, the next run on the same machine, by the same session, settles it with what the ledger counts for that run. The store counts every answer it holds, so those of practice aren't sent; their money is held and settled all the same. The guard stands before every call as ever. A stand-in is joined only to a store on this machine (`CANON_DB`), and a real run never to one.

`register.ts --to=<folder outside the repository>` writes for each form the file that `ai-tests test` takes, with the mark by which a run knows its test, and prints the commands; it stores nothing. It checks all first (every form is there and has a job) and writes last. Where an answer holds what code can't judge, as sentences of the AI's own, how far a quote goes, or words in a copy that aren't on its page (`toRead` of `found/ai-gate`), the command has `--to-read`: the store then counts an answer that passed as "by code" until somebody read it, and a run refuses a test that lacks it. With `--papers=<folder> --material=<digest>` it does so for the forms on real papers, naming the store's material and none of what stands in it. The mark is of the form alone: its items drawn from one fixed secret, or those of the folder with their passages (what is asked, shown and told, the answer's fields, the key), its reader's note, and what the gate makes of a fixed set of answers (`tried.ts`): what it sends to an AI that answers well, page pictures and tools' answers among it, and its verdicts on that good answer and on it spoilt in every way that code finds: each field emptied, each value, id and label changed, each quote cut, lengthened or taken from another paper, a thing raised twice or without cause, some fifty sentences added, tools called wrongly or not at all. The gate's version stands in the file for information. So a form that is added, or a raised version, leaves every other test and its paid answers as they are; register only the forms that are new or that a run refuses, since a file written again under another version of the gate is a new version of its test.

So a change of `score.ts`, `text.ts`, `answer.ts`, `walk.ts` or `page.ts` makes new marks for the forms on which one of these answers meets it, and for no other. All marks take about a minute; a run works out only those of the forms it asks. The good answers come from the stand-in of the gate's own tests (`test/support.ts`), so a change there can make a new mark too, and costs no more than scoring the stored answers again.

**When a run ends early** it says why in one line, by the first cause: calls that were lost are told before what followed from them. Three calls of one item that brought no answer and may each have been charged (a timeout, a status of 500 or more, an answer that can't be read) end its asking; a refusal, as by the provider's filter, is an answer and is stored as one. Six such calls in a row, three costs that can't be read, twelve calls turned away as too fast, or an answer that names another model than the one asked end the run. What is under way still comes to its end. Items that another model answered are not stored. An item whose request the provider refuses for its form, or turns away as too fast each time, is named with that; so is one that is larger than the account may send in a minute (`account_limit`), which no waiting helps and which doesn't count among the twelve; what its answers cost, where one was cut for that limit's sake, stands beside its name. An item's cost is told, and stored, as not stated where any of its calls may have cost what nobody knows; beside the name of one that was cut stands then what its other answers stated, as `at least $0.02, the rest not stated`.

**What a reader cleared counts as right** (Bob's answer to `q0tgn2xzp`, 29 December 2026). The lists of words here are never complete, and grow no more: where an honest answer failed by one, a reader who didn't ask the AI clears it with `canon ai-tests read <answer> none <why>`, for a test with Spanish in it with `--knows-spanish`, which the store asks for with `none` for an answer that passed too. It counts among the flawless, with the number of cleared beside it. The store refuses it where a failed check stands for a rule of Bob's (`NOT_CLEARED` in `tools/canon/src/ai-tests.js`, each with its reason). Where the name (`ability (check)`) doesn't tell whether a rule was broken or only a word wasn't known (`UNCLEAR` there), the reader says that none was (`--no-rule-broken`), and in the reason why. What an answer over a long text fell short in is stored by its own name too, as `grounding (standing) 0/1, over a long text`; one stored as `long_text` alone can't be cleared. That holds also for an answer that was stored so under its test's present version: `rescore.ts --keep` passes it over, since that version has it already. It stays failed until the test has a new version, for which a line added to its file will do (step 5 has the commands): then `rescore.ts --keep` stores the answer under that by what it really fell short in, for no money, and it can be read and cleared there. One that `rescore.ts` can't score again (below) has to be asked anew. A check added or renamed here needs its place there, or nobody can clear an answer that fails it. In several of those (`links`, `rules`, `facts`, `changes`, `doubts`, `steps`) a quote cut within its sentence fails too, and in `acts`, `script` and `labels` what is the member's alone may have been taken for the AI's: that the reader has to look for. What the programs print as passed is what they passed themselves.

**Exit codes** of `trial.ts`, `model.ts` and `rescore.ts`: 0 only where all that was asked for is there; 4 where the program did its work and something is missing, was set aside, is a draft and `--drafts` wasn't given, has old answers to be taken over, was refused or couldn't be stored; 1 where it failed; that of the signal where it was stopped by one. `model.ts` ends with 4 too where another session still has a test.

**Pages to copy out** (`scan_typed`, `scan_handwritten`, `office_copy`, `office_scan`): an item of `items.json` names its picture by its digest in `page`, and the folder has it as `png/<digest>.png`. In the store each picture is a material by itself, which `model.ts` fetches before it asks, and a reader by `canon ai-tests material <digest> --out <file>.png`. The folder's `notes.md` goes into its material with `items.json` and `passages.json`, wherever the line for a reader names it: a reader has the material alone. The key is what has to stand in the copy, by its letters alone and in whole figures, each with its $, minus, point, commas and %, so a table's row stands there with its figures one after another. It holds each line of a page on which two readings agree, a word broken at a line's end whole in the line after, and a line that stands twice joined to the one after it; so of a page not read right the score tells how many lines are. The keys stand in the store alone: `scans.ts --form` writes only the few lines of `old_scans`. `trial.ts` sends the picture in place of a drawn one; the whole request may be 4 MB, so a picture at most 2.9 MB. `scans.ts --form=<form> --to=<folder>` writes such a folder from the set `old_scans`.

**A mark made anew by hand** (`anew.csv`) is for what none of those answers meets: above all a word added to one of the scoring's lists, or taken from it, that stands in none of them, and a bound moved by one. Whoever makes such a change runs `register.ts --to=<folder> --anew=<form,form> --why=<reason>` in the same change, for every form that it could judge otherwise (with `--papers` and `--material` for forms on papers). It writes their files with new marks, and then a line for each to `anew.csv`, which is committed with the change; a line that stands there already is refused. Since nobody can foresee which changes a mark misses, a stored answer's state of the scoring is compared too: `model.ts` says at its beginning, and `register.ts` with `--store=<path of canon.mjs>`, which tests have answers scored by another state than the present, and `rescore.ts` then names the forms of which a verdict turns under the mark they still have, for `--anew`. Another state by itself changes nothing in what is counted, comments aren't in it, and answers that `rescore.ts` found to turn nothing are not named again on this machine. How a form is asked outside the gate (the adapters, `trial.ts`) is in no mark.

**`rescore.ts`: stored answers scored again.** It asks no model and costs nothing.

    node --no-warnings tools/ai-first-tests/rescore.ts --store=<path of canon.mjs> --test=<name,name> [--model=<id>] [--to=<new folder>]
    node --no-warnings tools/ai-first-tests/rescore.ts --store=<path of canon.mjs> --test=<name,name> --keep

It fetches a test's answers at every version (or `<name>@<version>`), makes the present key of each (an invented item is drawn again from its secret, one on papers is taken from the material that the store's present test names, or from `--papers=<folder>`), scores them, and tells which turned and by which checks. `--to` leaves the answers in a folder outside the repository, which `--from=<folder>` takes in place of the store. With `--keep`, once the new version of the test is registered, it stores each answer under that version, with the run `<the first run>-again-<version>-scored-<state>`; sent twice it is stored once, of an item that several runs asked the latest answer alone is (by when the store took it), an item whose number was asked under the new version already isn't, and no money is held or counted for it. An answer is taken only where all that the AI was told, asked and shown is the same to the letter as now, its page's picture and its tools' answers among it; else it says in what it differs. Readings stay with the old version, so what is to be read is read again; also a failed answer that a reader cleared. Answers stored before 29 December 2026 lack what the AI was told, its tools, the number of turns, the answer's fields and the secret, and none of them can be scored again: it says so and guesses nothing.

`store-checks.ts` tries the joining over a stand-in for the command, `checks.ts` a folder's key, the marks and `register.ts`, and `model-checks.ts` the next step and `rescore.ts` over a store on this machine.

The guard holds the most that every call under way could cost, four at once, so a dear model stops at the ceiling long before it has spent that much: one item of every form with `gpt-6.2-sol` or `gemini-helium` doesn't fit in `TRIAL`, and is asked by a few forms or a part at a time.

Without `--real-ai` a stand-in answers from the set's own answers and falls short in nothing; with `--poor` it answers nothing of use and falls short in everything. The two rules that Bob approved on 28 December 2026 (`q4r5z9g6r`), rule 14 reworded and a 24th, are on this branch alone, and the gate's version with them; so are rules 15 and 16 told while an AI looks too (`qa5kzyye6`, 29 December 2026).

**What is really asked without the store is to be reported to it:** `run.ts --real-ai`, `scans.ts`, and `trial.ts` without `--store` spend from the limit that all sessions share, and tell the store nothing. Afterwards: `canon ai-tests settle --before <provider> <dollars> --for <words>`.

With `--real-ai` and the names of step 2 it asks the model's provider, whose key is the one that the alias names. The guard then takes a page's picture, weighed at 30,000 tokens, and a longer text, and holds each trial to $1 (`TRIAL`), over what the ledger counted before. Every item is kept whole in `ledger/`, which isn't committed: one file at the end of the run, and until then a line for each as it comes, which stays where the run was broken off.

**Begun once with OpenAI on 28 December 2026 and stopped,** with nothing scored. The adapter asks for a streamed answer unless its settings say otherwise, the guard can read no cost from one, and so it counted every call at the most it could cost, $0.95 in all, and then let none out. OpenAI answered throughout; what it charged is on its own usage page alone. Now no answer is streamed, a stand-in refuses to stream, and a trial ends at once where the guard lets nothing out or three costs can't be read.

**A second time, the same day,** it was stopped after 73 seconds: 41 of 59 calls were turned away for coming too fast (`rate_limit_exceeded`), and the guard counted each at the most it could cost. 18 were answered, for $0.0052 by the guard. Four items ran and three fell short in nothing. The fourth, `ask_conclude`, asks for a verdict on a broken rule and expects `for_a_member`, which no longer holds: the evidence decides (open notice `nbyb8gfv2` on `found/ai-gate`). Three forms expect it. A call turned away so now counts as nothing, and twelve in a row end the trial.

### Google's models

`gemini-3.5-flash-lite` and `gemini-helium` are asked at Google's door for OpenAI's chat form, `google-ai-studio/v1beta/openai/chat/completions` at the gateway. `gemini-3.5-flash-lite` was asked at this door from 28 December 2026 on, and answers there; `gemini-helium` was not asked yet, so begin with one form and a low `--most`. What no page read that day settled:

- **The path.** Cloudflare's page on the provider shows only Google's own form at this address, and for OpenAI's form points to another (`api.cloudflare.com/.../ai/v1/chat/completions`). Its page on unified billing does name "Chat completions" among the provider's own endpoints, with the key as `Authorization: Bearer`, and its page on stored keys says that an alias holds for every request passed on to a provider. If the key isn't added here, the gateway's `compat/chat/completions` takes `google-ai-studio/<id>` as the model; Cloudflare calls that door deprecated, and the guard refuses it as it is.
- **The bound.** Google's page on this form doesn't name `max_tokens`. If it were passed over, a call could cost more than the guard held for it; the guard counts what it did cost, and then lets nothing more out.
- **What the AI thought** is charged as output, and people report that this form leaves it out of `completion_tokens`. The guard counts all of the total that wasn't sent, and a use with no total, or whose counts don't fit, as not stated. The adapter's own count is of `completion_tokens` alone, so the money that the test itself prints may be too low; the guard's isn't.
- **Fields it doesn't know:** people report that `store` is refused, so it isn't sent. The tools' forms say `additionalProperties`, which no page speaks of.

Google wants the signature on a call of its AI's back (`extra_content`), and refuses the next request without it. The adapter sends an answer back as it came, and the stand-in refuses a call without its signature.

## Step 5: the workflow for one model (`model.ts`)

**The whole of it once, over a store of one's own.** Nothing is asked of a model and nothing leaves this machine, since `CANON_DB` names a file here. It takes about a minute, from the repository's root:

```sh
export TMPDIR=/tmp/ai-tests-example CANON_TOKEN=local NODE_NO_WARNINGS=1
export CANON_DB=$TMPDIR/store.db CANON_BY=asker
mkdir $TMPDIR $TMPDIR/map
T=tools/ai-first-tests
canon() { node tools/canon/cli/canon.mjs ai-tests "$@"; }

# The models, the jobs and a limit. In a store of one's own the key local-bob stands for Bob's.
cp $T/map/models.csv $T/map/jobs.csv $TMPDIR/map
canon import $TMPDIR/map
CANON_TOKEN=local-bob canon limit openai 5

# Two tests, stored as drafts by one session, and one of them confirmed by another: nobody confirms a test of their own.
node $T/register.ts --to=$TMPDIR/tests --forms=check_tier,draft_note > $TMPDIR/register.sh
CANON_BY=writer bash $TMPDIR/register.sh
echo "Tried a wrong label, a label left out and one given twice: each falls short." > $TMPDIR/tried
CANON_BY=another canon confirm check_tier@1 $TMPDIR/tried

# What would be asked, and then the asking. Without --drafts it is check_tier alone.
node $T/model.ts --model=gpt-6-luna --store=tools/canon/cli/canon.mjs --drafts --dry
node $T/model.ts --model=gpt-6-luna --store=tools/canon/cli/canon.mjs --drafts --most=1

# Reading: a task with its answers, one answer whole, and the verdict on it. draft_note has sentences that code can't judge.
CANON_BY=reader canon next --can read | tee $TMPDIR/task
answer=$(grep -o -m1 '\ba[0-9a-z]\{8\}\b' $TMPDIR/task)
canon read $answer --out $TMPDIR/answer.json
echo "Each sentence says no more than its quote." > $TMPDIR/why
CANON_BY=reader canon read $answer none $TMPDIR/why
# `none` for an answer that failed clears it: it counts as flawless, and the status says beside that how many were cleared.
canon status gpt-6-luna

# After a change of a test: its file is written and stored anew, and its old answers are scored again and taken over for
# nothing, before model.ts asks what is still missing. The line added here stands for the change.
echo "A line more." >> $TMPDIR/tests/check_tier.md
CANON_BY=writer canon test check_tier $TMPDIR/tests/check_tier.md --job 27
node $T/rescore.ts --store=tools/canon/cli/canon.mjs --test=check_tier --keep
node $T/model.ts --model=gpt-6-luna --store=tools/canon/cli/canon.mjs --drafts --dry
```

For the real store leave out `CANON_DB`, `CANON_TOKEN` and the limit, which is Bob's: `model.ts` then asks for money. After any change of a form's question, key or scoring the order is `register.ts`, its printed commands, `rescore.ts --keep`, then `model.ts`. A test whose old answers would do is passed over by `model.ts` until then, and told; `--anew` has it asked again, for money. Old answers that can't be taken over, since the test asks otherwise now, hold nothing up.

It asks one model every test that lacks ten answers of it in the tests' store, at the test's present version, and stores what it says. An item counts once, however many answers it has, in the store by its latest. For each test it claims it, takes the form's protocol from `map/protocols.csv` (`*` is every form without a row; a form with neither isn't asked), fetches its papers where it has any, and has `trial.ts` ask one item and then the rest, only those with no answer yet. It ends with a table of what was asked, passed by code, failed and spent, how many answers wait for a reader, and what still waits and why.

First what it would ask, and the most that can cost; this only reads:

    node --no-warnings tools/ai-first-tests/model.ts --model=gpt-6-luna --store=<path of canon.mjs> --drafts --dry

Then for money, once `run.ts --new-ledger` was run on this machine:

    FIRST_TESTS_ACCOUNT=$CLOUDFLARE_ACCOUNT_ID FIRST_TESTS_GATEWAY=default NODE_USE_ENV_PROXY=1 \
      node --no-warnings tools/ai-first-tests/model.ts --model=gpt-6-luna --store=<path of canon.mjs> --drafts --most=<dollars>

**To begin with `gpt-6.2-sol`, a few items of a test at a time, on a new machine.** On 30 December 2026 the store's tests are of the gate before 34.1, whose rules this branch has: from this branch as it is, 38 of the 39 tests below are refused, since their marks differ. The commit before that change asks them as they stand, with this branch's `model.ts`:

**Not by the older commit** (Arch #33, 30 December 2026). `9219165f1c`, named below, asks without the sentence on quotation marks that Bob added to the rules that day (harvest map item 1267), so its answers wouldn't count for the tests as they are now, and would have to be paid for again. First the tests to be asked are registered with the gate that this branch has, 35.1 since the five mends of that day (`audit/changed-35.1.md` names the ten that need it again of the 39 registered with 34.1, and the others never were; `register.ts`, then the commands it prints) and confirmed by somebody else, which costs nothing; then the same commands are run from this branch's head.

```sh
git fetch origin claude/ai-tests-answers
git worktree add --detach ../ai-asks 9219165f1c && cd ../ai-asks
git show origin/claude/ai-tests-answers:tools/ai-first-tests/model.ts > tools/ai-first-tests/model.ts
pnpm install --frozen-lockfile
export FIRST_TESTS_GATEWAY=default NODE_USE_ENV_PROXY=1 NODE_NO_WARNINGS=1
node tools/canon/cli/canon.mjs ai-tests ready
ask() { node tools/ai-first-tests/model.ts --model=gpt-6.2-sol --store=tools/canon/cli/canon.mjs "$@"; }
ask --first=5 --only=<test,test> --dry                        # asks nothing: none may be refused
node tools/ai-first-tests/run.ts --new-ledger                 # once on this machine
ask --first=1 --only=ask_request --most=1                     # the first single item, for money
ask --first=5 --only=<test,test> --most=<dollars>             # a batch; look at it before the next
```

The tests, in the order in which they are to be asked: real_fact, ask_request, standing_terms, again_new, hard_rule, interview_strays, office_scan, real_worth_citing, real_lines, link_case, hard_policy, table_roles, clean_text, cover_more, hard_sides, real_account, web_absent, investigate_address, web_standard, same_or_other, real_explore, hard_differ, real_pairs, real_norm, plan_routes, real_clocks, long_reply, hard_accusing, theories_remedy, draft_injected, help_fields, real_note, real_framings, account_doubted, hard_editions, draft_translation, translate_interface, real_reading_guide, wizard_script. Keep the folder `ai-asks`: its `ledger/` holds what a run that is broken off left open. Answers got so are to the old rules; after the tests are registered anew under 34.1 they don't fill the new versions, unless `rescore.ts --keep` finds that a test asks the same to the letter. To ask by 34.1 instead, register the tests first (`register.ts`, above, those on papers with `--papers` and `--material`), and have them confirmed or give `--drafts`.

- It sets `FIRST_TESTS_KEY_ALIAS` by itself: `first-tests` for OpenAI, `default` for Anthropic and Google.
- `--most` holds over the whole run, by the guard's count, which is up to about twice what the provider states. `--drafts` takes tests that aren't confirmed too: without it they are named, and the run ends with 4; `--only=<test,test>` takes these alone, in that order.
- `--first=<n>` (1 to 10) asks of each test only those of its first n items that have no answer yet, and a test that has them is done for this run. A later run without it asks the rest up to ten, and none twice.
- With `CANON_DB=<file>` it asks a stand-in, over that store on this machine. **Without it, the model is asked for money.**
- A test that can't be asked, or whose money doesn't fit, is told and passed over. It waits half an hour in all for a place or for money that others hold; what it waits for a provider (below) isn't taken from that. An item that brings no answer however often it is asked (three calls) is passed over and named, and the others are asked; so is one whose request the provider refuses for its form, or that is larger than the account may send in a minute, where another in its place comes through. Where two of a test are too large its asking ends, and the next test is asked: such tests never end the run. A request that is only refused by status 429 costs nothing. But less is let be written until it fits, and where the answer is then cut by that, it is paid for, counts for nothing and is not stored. Each asking of such an item is made once in a run, and once more where less than the usual was let be written but more than 2,048 tokens, since an AI that thinks may write less another time. So an item that is asked three times may be paid for three to six times; what that cost is always among the test's `spent`, by the guard's count, and stands beside the item, by what the provider stated, unless it was passed over for another. The next run asks it again, and pays again, until the account's limit is raised. Tests that were claimed least come first, and of those claimed as often the ones that lack least come last, or with `--only` they come in its order. A test that was queued before is claimed by its id, which the store tells once the canon Worker is redeployed with `already_queued` naming it; until then it is found by `next`, where others may stand before it, and the run says to start it again. The run ends where the provider answered nothing to four items in a row, two of each test, and at once where it refuses the key, has no credit left, doesn't know the model or answers with another. Status 200 alone is no answer: what can't be read, or is the provider's own error, counts as nothing. It ends too after two tests in a row whose costs can't be read, and after eight of which the provider refuses the form of two items; fewer are passed over. Where an item was given up for a status of 500 or more, or a test ended because calls were turned away as too fast or six in a row brought nothing, a minute is waited and the same test tried again, once until an item came through again. A test of which nothing was asked, as where the store held no money, says nothing of the provider; after four of them in a row the run ends. What `trial.ts` said of a test that didn't come through is kept in `ledger/said/`.
- Several sessions may run it at once, each on a machine of its own: the guard's ledger is for one program at a time. Two beside each other wait for it and lose no answer, but each counts the other's calls against its own ceiling, and may ask less than its money would let it.

**Broken off,** it is started again by the same command, and goes on from what is stored. After a signal, or where it is killed alone, the asking under way settles its hold and ends. Its claim, where it was killed, is free again after twenty minutes; until then that test is passed over. A claim is renewed before each round of calls and every five minutes, and `trial.ts` looks at it again where the machine slept for over a minute, before anything more goes out: where another session has the test by then, nothing more is asked. Answers that were not sent yet are sent by the next run on the same machine, as those of the session that asked, which doesn't ask those items again, and which settles the hold too; those of a run that still goes on are left to it. An answer is set aside in `ledger/to-store/refused/`, with the reason, only where the store refuses it for itself (`no_such_test`, `answer_exists` and the like); for any other reason, as where the session isn't signed in, it stays and the run ends. One that doesn't say who asked, as an earlier program wrote it, is set aside in `ledger/to-store/without-asker/`: send it by hand with `canon ai-tests answer <it>.json <it>.whole.json --by <the session that asked>`, since a session that sent it as its own could not clear it, and the one that asked could. Until then its item isn't asked again and the test lacks it. Who asked for an answer is told as it is set aside. Where the machine is gone, the same session (or Bob) settles a hold by hand with the whole amount; `status` names it.

It counts a test's answers by the protocol that `map/protocols.csv` names, so ten by another protocol don't fill a test. What was brought in with `import --as-counted` counts for it too, as it does for the store, but for the rows that `export` wrote of the store's own answers, which `import` passes over: where that and the answers in the store come to enough by that protocol, the test is told and not asked again, unless `--only` names it. Where they come to fewer, every item without an answer in the store is asked, since nobody knows which items those were.

A test isn't asked where its material holds its form in two folders: take the old one out.

    node --no-warnings tools/ai-first-tests/model-checks.ts

tries it over a store on this machine, with the store's own code and a stand-in: claiming, waiting for a place and for money, two sessions at once, a signal, `kill`, going on, answers sent later, a provider that answers nothing of use, and a store that refuses or is gone. It has twenty-seven parts, most of under a minute (`--part=<1-27>`), and runs two at once.

## The trial of the exchange (`exchange.ts`)

Items 1312, 1314 and 1315: six tests asked by `packages/found/ai-exchange` in place of the old way, and scored by the same keys; `hard_sides` is scored by paper too, and, where it is asked twice and compared, with a table of what one asking, two and three came to. **`--steps=<a,b>`** names what is asked beside the first message and the faults that go back (item 1325): `readings` (before `hard_sides`: which words of the claim can be read in two ways), `open_again` (rows of `real_norm` answered "open", once more) and `result` (what came out of a recipe of `table_recipe`, beside the question), all three where it isn't given; `twice`; or `none`. The summary counts for each what it was asked, mended, spoiled and left unchanged, and of wrong papers how many were named for the key's side beside their answer: they stay wrong. `exchange-recipe.ts` carries a recipe out by `found/calc`, which needs `pnpm install` first. `exchange-kinds.ts` makes each question's brief, form and checks, and is never given a key; `exchange-stand-ins.ts` holds the stand-ins, which are. One ceiling holds over all its runs in one ledger, those of `--way=plain` among them, which has `trial.ts` ask the same items; **for an AI it is $0 until Bob gives leave for a run** (`ALL` in `exchange.ts`). What each brief adds, and what it can't show: `packages/found/ai-exchange/NOTES.md`.

**Other rules, for a run alone** (Bob, 31 December 2026: "let's try using different rules in our tests then only permanently change the rules once we have all the issues sorted out"). `--rules=<set>` of `exchange.ts` and `trial.ts` tells the AI the rules of a set of `rule-sets.ts` in place of the approved ones, whole. Such a run is for practice, so that its answers never go to the store; its record and its name hold the set, its version, and each rule that differs, old and new. Never add up results under different rules. The approved rules stay as they are in `fleet/agent`, and nothing of the product reads these sets. `trial-1` leaves out what a sorting step doesn't need, and fits the rule on quotes to numbered sentences and to translations. `trial-2` is `trial-1`, and lets work that judges what is shown (`hard_sides`, `real_norm`, `investigate_*`) use what everybody can look up and nobody disputes, and say that it did. It says so in the field `known`, which the form has under this set alone; the record holds each fact, and the summary counts the items that rest on one.

**What a test is built from** stands in a run's first lines and in its record (`builtFrom`): the digest of the store's material, or the name of the set that was drawn. `--material` takes the materials' files as the store gives them, and no folder. `hard_sides` is asked from the material of its version 4 or from the fresh sets below, and from several of them in one run, whose questions are then numbered through. `--draw=<name>` names another draw of the invented tests. `--most=<dollars>` is a run's share of the limit, which it can only lower: runs side by side keep one ledger, so the limit holds for all of them together. With `--real-ai`, `--store` has to be given.

**The fresh questions are held back.** Ten each for `real_norm`, `hard_editions` and `table_recipe` and twenty for `hard_sides`, on invented matters, stand in the store alone. **Nobody who works on the exchange's way of asking reads their keys, or the `why.md` beside them, before the run on them is done.** The same holds for the draw `fresh-1`. One thing is known of them without that: the program's own check doesn't take the key's answer to one row (`real_norm-4`, R04) for right, since its label and its count don't agree by the limit that code reads in the rule. It isn't looked into before the run, so that nothing here is fitted to these questions.

**The run on them** (not made: Bob hasn't given leave). All six tests once, on `trial-2`, as three runs side by side. The limit is `ALL` in `exchange.ts`, 0 for an AI until he gives leave, in billionths of a dollar; `$SIDES` twice and `$OTHERS`, in dollars, are the shares, and come to no more than that. Each share has to leave room for the calls that are out at once (eight, or four), each held at the most that it can cost.

    canon() { node tools/canon/cli/canon.mjs "$@"; }
    canon ai-tests material b8161a9e35705b860ec09c940c426d8b9e5a31b8958c88bdbd131ec154621f53 --out "$OUT/sides-a.json"
    canon ai-tests material aec322a6064e54b7d9cfd1c7ae555c7ea3e70628f3ea0d8747f6018788ac99fd --out "$OUT/sides-b.json"
    canon ai-tests material 879fe00b95b2034da90ce84cd151fea7b2213e70926d15ae24fc3c8c7aba7053 --out "$OUT/norm.json"
    canon ai-tests material 010c22584c8507517c2effa9fdebc5033b8d9682a34501351e70f6df33619588 --out "$OUT/editions.json"
    canon ai-tests material d35981ca744d28c79a36f26d5ef94339950179776c6ea9ac9c4b090d04bca222 --out "$OUT/recipe.json"
    export FIRST_TESTS_ACCOUNT=$CLOUDFLARE_ACCOUNT_ID FIRST_TESTS_GATEWAY=default FIRST_TESTS_KEY_ALIAS=first-tests NODE_USE_ENV_PROXY=1
    ask() { node --no-warnings tools/ai-first-tests/exchange.ts --out="$OUT" --rules=trial-2 --draw=fresh-1 --store=tools/canon/cli/canon.mjs --real-ai "$@"; }
    ask --most=$SIDES --forms=hard_sides --material="$OUT/sides-a.json" > "$OUT/a.log" 2>&1 &
    ask --most=$SIDES --forms=hard_sides --material="$OUT/sides-b.json" > "$OUT/b.log" 2>&1 &
    ask --most=$OTHERS --forms=real_norm,hard_editions,table_recipe,investigate_no_account,investigate_account --material="$OUT/norm.json,$OUT/editions.json,$OUT/recipe.json" > "$OUT/others.log" 2>&1 &
    wait

**The second trial's run** was made on 31 December 2026 from `e7417fcf2e`, and the leave for it is used up. It was: `hard_sides` three times and the five others once, on `trial-1`, in the new way alone, one command after another, since each holds all that is left of the limit. **The limit is `ALL` in `exchange.ts`, 0 for an AI until he gives leave: in billionths of a dollar, over all four commands together.** It has to leave room for eight calls at once, each held at the most that it can cost. A new machine's ledger is begun by hand first (step 2).

    canon() { node tools/canon/cli/canon.mjs "$@"; }
    canon ai-tests material 4e02c5cf8754b0db53fcacb7ec13286a397bae59fb4db9e1c7b1d5fe2dce0599 --out "$OUT/papers.json"
    canon ai-tests material d4ad39d60e5bc7ba2b999a3f780201649d8a434131e9ea486e29ef493e24b09f --out "$OUT/sides.json"
    export FIRST_TESTS_ACCOUNT=$CLOUDFLARE_ACCOUNT_ID FIRST_TESTS_GATEWAY=default FIRST_TESTS_KEY_ALIAS=first-tests NODE_USE_ENV_PROXY=1
    ask() { node --no-warnings tools/ai-first-tests/exchange.ts --material="$OUT/papers.json,$OUT/sides.json" --out="$OUT" --rules=trial-1 --store=tools/canon/cli/canon.mjs --real-ai "$@"; }
    ask --forms=hard_sides
    ask --forms=hard_sides
    ask --forms=hard_sides
    ask --forms=real_norm,hard_editions,table_recipe,investigate_no_account,investigate_account

`OUT` is a folder outside the repository.
