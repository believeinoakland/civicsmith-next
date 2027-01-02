# Unit `ai-modules`: the three mended AI modules

Harvest map §6 items 1209 and 1210. `found/ai-gate`, `fleet/agent` and `fleet/ai-tester`, brought from `claude/ai-tests-answers`.

## Owed by others

- `found/ai-gate`, `fleet/ai-tester`, `dist/ai-scorer`: an answer that a reader cleared counts as right (`nyh9e4`, item 1183). On `main` nothing takes a reader's word: a result is what the program found. The part of it that exists is on `claude/ai-tests-answers`, in the programs that stay there. `found/ai-gate`'s own code needs no change for it: its score is what the program finds, and a clearing is counted over that score, outside it, so its notice `nbjmxdekh` asks nothing of the package (decided by Arch #33 for pull request 1280).

## Must act

- `fleet/agent` `CallTold`, `Desk`, `Tool` -> none: a call for which leave was asked and never heard of is told of too, with the first connecting, and `slice/assistant` answers for an id it never gave leave for as before; no tool of its is named `unknown_`.
- `fleet/ai-tester` `AiTester` -> none: what its comment adds is what the tester does by itself.
- `fleet/ai-tester` `TestFailed` -> none: `dist/ai-scorer` and `slice/ai-catalog` hand the new `account_limit` on as they do the others, and `edge/words` has the sentence for it here.
- `found/ai-gate` `Ability` -> none: a thing raised a second time is a false alarm, which the gate counts by itself.
- `found/ai-gate` * -> none: no other package uses the other items that changed.
- `fleet/agent` * -> none: the others that use the rest are changed here.
