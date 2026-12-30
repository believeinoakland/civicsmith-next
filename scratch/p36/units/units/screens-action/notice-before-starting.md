What goes wrong: a member who starts an action is told that a statement of Civicsmith's can't go on it, but not which one, nor why.

`beforeStarting` answers `refusedFor` as codes alone (`StatedRefused[]`). For `no_statement`, `judgeStated` of `slice/action`, from which it takes them, gives with each the determination and rule it is of and a reason: `not_live`, `not_stated`, `withheld`, `not_publishable`, `another_project` or `no_case`. These are dropped. *Example:* an action rests on two determinations and is to carry a statement of each; one waits for a case, the other rests on a document limited to another project. The page can only say that something can't go, with the same ways on for both.

What it breaks: `xqks2a`, which wants "what it would refuse and why, before anything runs", and for a rule not yet stated the ways forward, which differ by the reason. The act itself tells both once it is refused.

What has to change: each refusal that `beforeStarting` answers comes with its items and facts, as `judgeStated` has them. `beforeStartingOption` of `slice/plans` hands on the same codes. `ui/action` then says the reason and the way on beside the statement it is of (`src/start-judged.ts`, `src/stating.ts`); until then it names every way on at once.
