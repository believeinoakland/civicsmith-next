# The tests of AI models: one store, one workflow for each model, many accounts at once

28 December 2026. Item [1123](../harvest/rulings/1123.md). The store, its commands and its claims are built in `tools/canon/` (approved by Bob the same day, `qh7b3fjpr`); [how an account takes work](../../tools/canon/README.md#the-tests-of-ai-models). The program that asks (`tools/ai-first-tests` on the branch `claude/ai-first-tests`) stores its answers and holds its money there, and `model.ts` beside it is the workflow for one model: tried with stand-ins, two at once and broken off in the middle, and run for `gpt-6-luna` on 29 December. The process it serves is [`ai-process.md`](ai-process.md), and what comes of it is the [map](ai-map.md).

## Where results stood before

On the branch `claude/ai-first-tests`, in files, until they are brought in: `map/*.csv` holds the figures, `results/*.json` which items failed. The whole answers stay on the machine that asked, and go with it. The page of the map has copies of the files. The questions on real papers stand as files behind that page. Nothing there says which session is asking what, and each machine counts the money for itself, so only one session could ask at a time.

## The store

The canon's own: its database for rows, its private file store for papers and whole answers. The cloud sessions reach it already, through the same Worker and token. The tests get tables of their own, apart from the entries, and commands of their own (`canon ai-tests ...`).

| What | Holds |
|---|---|
| test | its name, job, version, question's words, scoring, and state: draft or confirmed |
| material | the papers, pages and questions that may not stand in the public repository |
| protocol | the way of asking that a model needs for a test, and its version |
| claim | which session asks which test of which model, until when |
| answer | each item: the answer, what the checks say, cost, time |
| reading | each fault read: misled, missed, of form, or none after all, which clears the answer; whose fault; by whom |
| money | for each provider the limit, what is spent, and what is held for calls under way |

Also a queue of tasks, on which the claims stand, and what the map had before, marked as imported: it has no whole answers, and doesn't count for a test's present version unless it is brought in as such.

An answer is never changed. A test that changes gets a new version, and its old answers stop counting. The map and its page are made from the store.

## When a test is confirmed

1. The good stand-in passes every item and the poor one none.
2. Models of two makers were asked, and every fault was read. Where both fail alike, or one alone fails, the item was read for what a strict reader could object to, and mended.
3. A second session, which didn't write it, tried to prove the keys wrong and couldn't.
4. It tells models apart, or it is marked as a floor that all must pass.

A job is ready when its tests are confirmed and cover what the job is, on real papers where it reads papers. By this measure no job is ready yet: 3 was never done for the invented ones, and most jobs are covered in part.

## The workflow for one model

It takes a model's name, and goes on until nothing is missing:

1. **What is missing?** Every confirmed test at its present version that has no ten answers of this model.
2. **Claim one.** The store gives a test to one session alone, for twenty minutes at a time, renewed while it works. A session that dies loses its claim, and another goes on from the items already stored.
3. **Hold the money** for it at the provider's shared limit. Where it doesn't fit, the test waits and says so.
4. **Ask** one item, then three, then ten. Every answer is stored as it comes.
5. **Read the faults,** and of a test whose answers hold sentences that code can't judge every answer, passed ones too: until it is read, such an answer only "passed by code". This is a task of its own that any session can claim, best another than the one that asked. An answer that the program failed and the reader finds right is cleared, and counts as right: never by the session that asked, never where it breaks a rule of Bob's, with the reason written down, and, where the failed check leaves that open, the reader's word that no rule was broken, and in Spanish by one who says that they know it. How many were cleared stands beside the total (`q0tgn2xzp`, 29 December 2026).
6. **Find a protocol** where the model fell short in form, on practice items; then ten fresh ones. Three rounds at the most.
7. **Finish:** every test is counted, or marked as not capable, or waiting for money. The map is made anew.

It may be started again at any time, by any account, for the same model or another.

## Many accounts at once

- An account is ready when its environment has the canon's token, the gateway's token, and the network for both. `canon ai-tests ready` says what is lacking; the gateway's token alone it can't try, since only a paid call would show it.
- Claims keep two sessions from the same work. The money held in the store keeps them within one limit together; the guard on each machine stays behind it.
- The providers' keys are shared, and so are their limits on speed: the store says how many may ask one provider at once. The limit and that number are set with Bob's key alone.
- One session writes a test; another confirms it.

## What spare Claude tokens can do, and what they can't

The calls to the models under test are paid to their providers in money, not in a Claude account's tokens. Asking every test ten times costs, at the length of today's answers, well under a dollar for a cheap model; by list prices about ten times that for `gpt-6.1-terra` and twenty for `gpt-6.2-sol`, which is over the limits set now.

What does use Claude tokens, and most of the work, is the rest: writing harder tests, trying to prove a key wrong, reading every fault, looking for a protocol. So the store keeps a queue of those too, and a session with tokens to spare takes the next from it without being told what to do. Each task is small enough to finish in under an hour and is stored when done, so that an account that runs out loses little.

## In what order

1. The store's tables, commands and claims: built, live since 28 December 2026, and what the branch held is in it: the map as history, the papers and questions, every whole answer of that day, the readings, and what was spent.
2. The queue of writing, confirming and reading, since that is what spare tokens can start on: built, and still to be filled. The asking program is joined to the store.
3. The tests of the 41 jobs brought to confirmed.
4. The workflow for one model, tried on `gpt-6-luna` and `claude-haiku-5-5`, which should find little missing.
5. The other models, as the money allows.
