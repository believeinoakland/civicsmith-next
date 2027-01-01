# Unit `protocols`: the words by which one model answers reliably

Items [1115](../../../../harvest/rulings/1115.md) and [1176](../../../../harvest/rulings/1176.md); canon `7zhxq4`, `bw5c8w`, `mhtmea`, `251ejq`. Nothing of it is built. No AI is asked for it before Bob says so (item 1135).

## What is missing

A protocol is how a model is spoken to where it needs another way than the rest: some added words, or settings. Added words exist only in the test programs, `tools/ai-first-tests/protocols.ts` on `claude/ai-tests-joined`. On `main`:

- `fleet/agent`: `instructionsFor(part, step)` takes no model, so every AI is told the same. `slice/assistant` (`desk.ts`, `once.ts`), `fleet/ai-tester`, `slice/ai-catalog` (a test's estimate) and `dist/ai-scorer` all take what is told from it.
- `slice/ai-catalog`: the signed list holds an adapter's name and settings (`AskedBy`), which go with every request on that plan's way. It has no added words, and no setting for one kind of work alone.
- So a model that passed with added words would do worse for members than in its tests. A team's own AI can't be given any.

## The smallest shape

1. **Data in the signed list:** protocols, each with a name, a version, the exact model, the kinds of work it is for, the added words, and the settings that differ there. A new one needs no release.
2. **Never one of the approved rules.** The words say how to answer. They stand after what every AI is told, which stays whole and the same for all. Words that would change, soften or add a rule go to Bob (`mhtmea`), and they are read for that before the list is signed.
3. **One function puts them together,** in `fleet/agent`: what every AI is told, then the protocol's words. The tester, the scorer and members' runs all use it, so that an AI is tested under the words that members' runs use and no others.
4. **The version goes along.** A test's result, a run's record and each part's result in the list name the protocol and its version beside the version of the instructions. Results of two versions are never joined.
5. **A team's own AI** may be tested with a protocol that the list holds, chosen by the administrator, and is then used with that one. A team writes no such words itself: they would be a second rulebook that nobody approved. *Tradeoff:* a model that nobody has learned gets none until Civicsmith has.
6. **Kinds of work.** The tests found words for single kinds of work, finer than the ten parts by which the list says what an AI is offered for. So a protocol has to name kinds of work, or a whole part.

*Not covered:* a page's picture sent larger, as one protocol in the tests has it. That is work for the program that makes the picture, and is added only if a model passes by it alone.

## Owed by others

- `fleet/agent`: the function of 3, and the protocol's version beside `INSTRUCTIONS_VERSION`. Flaw notice `n7hc53vkf`.
- The signed list (`dist/ai-list`): whoever lists a Claude model with preserved thinking (Anthropic's page "Prefix checks on thinking blocks" names them) sets `binds: true` beside `thinking: { "type": "adaptive" }` in its adapter's settings. Else its provider refuses a step's second call after a search. *Tradeoff:* the model loses what it thought before the change, and the provider warns against leaving the setting on to hide a change; here the change is the number of searches left, which each call has to state. Not tried on a real model (item 1135).
- `slice/ai-catalog`: protocols in the signed list, the one each part's result was found with, and the one chosen for a team's own AI. Flaw notice `nnmmqe64a`.
- `found/ai-gate`: `WordsTold` and `drawSet` take the protocol's words, since a set is drawn with what an AI is told.
- `fleet/ai-tester`: takes a protocol with the AI to test, and names it in the sealed results.
- `dist/ai-scorer`, `dist/ai-list`: draw the set again with that protocol, and publish results apart by it.
- `slice/assistant`: hands a step's order the words for the AI chosen, and keeps the protocol's version with the run.
