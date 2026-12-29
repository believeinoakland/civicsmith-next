# `bn-1`: an entity the record can name, relations for the scheduler, the last time a member was in a project, and a question that a project cites

Four flaw notices, each met whole: `nap95d25e` and `nn00bfx1t` (`substrate/entities`), `n26mb0d3c` (`kernel/authority`), `ntfsvcyv1` (`slice/inquiry`, mended in `slice/question-keeping`).

## Decided

- `substrate/entities`: the kind is registered by an item of its own, `registerEntityRows`, as `registerPassageJudge` is, and not by `startEntities`, which some 45 worlds of other packages' tests call.
- `substrate/entities`: the record answers every entity held to every call, as the notice recommended and as the registry does. An answer that turned on the documents behind an entity would have made one that every member reads unknown to some, and told them that a hidden document names it (`8vc2p7`). *The tradeoff:* what tells that somebody looked into an entity (`jkjtqp`) must ask `entitySeen` itself. `slice/looks` and `slice/steps` asked the record first, so they are changed here: what a look found and what a step brought, where it is an entity, is judged by `entitySeen` alone, and an entity never stands for a document. A selection is seen by whoever sees its project.
- `app/plane`: an entity stands `apart` from documents that are limited, as before; without the line, a registered kind with no reader can't be told, and no document an entity is tied to could be limited. A question raised from an entity shows its label.
- `kernel/authority`: `JoinedSinceReader` promises what it did, and `lastJoinedReader` is beside it. The time goes along in the project's history, in a column of its own. Of who left before the column was there, `null` is answered, as the contract says: nothing kept tells when they had joined. A deactivation is no leaving of the project, for this reader as for the other.
- `slice/question-keeping`: `rested_on` covers whatever the member sees that cites the question, and a code of its own would have asked the member for the same thing. It holds for a division too, which threw in the same way.

## Owes

- `slice/project-journal`, on its branch, as it lands:
  - `registerEntityRows` is called by `app/plane`; its tests' world calls `registerEntityRows(entitiesOf(w), w.holds(ENTITIES_PACKAGE).record())` for the cases that select an entity. What its page says under "Decided" of the body a claim is about (`recounts`), and that `changeSelection`, `keepReport` and `tieToClaim` refuse an entity as unknown, comes out, and so does the comment of its contract that no edge names one.
  - `ProjectJournalStart` takes `lastJoined` (`lastJoinedReader` of `kernel/authority`), and `remindersLeft` answers only the reminders whose `joined_since` is what it says of the member. The tradeoff that the same ones are told a second time comes out. The comment of `remindersLeft` says besides, of one who left the team and is back, what its code does: a deactivation ends no reminder for good, so those stand again, and are told of when their member next leaves.
  - `project-gaps` reads `relationsOf` in the scheduler's call.
  - Its rows under "Owed by others" on `kernel/authority`, `substrate/entities` and `slice/question-keeping` are met.

## Must act

- `substrate/entities` `registerEntityRows` -> none: new; `app/plane` calls it here, and a tests' world that doesn't is as it was.
- `slice/looks` `registerEntityReader` -> none: the reader is asked of the same looks, and before the record.
- `substrate/entities` `relationsOf` -> none: it admits one class more.
- `substrate/entities` `ENTITIES_PACKAGE` -> none: it depends on `kernel/record` too.
- `substrate/entities` `ContactInText` -> none: the title of an entry it cites, as it now is.
- `kernel/authority` `LastJoinedReader`, `lastJoinedReader` -> none: new; `slice/project-journal` takes it as it lands.
- `slice/question-keeping` `RestedOn`, `writeHeld` -> none: `slice/inquiry` and `slice/citing` pass the code on as before, where they threw; `edge/words` has its words here.
- `slice/inquiry` `setQuestionAside`, `RestedOn` -> none: a comment says when a question is deferred and not dismissed.
