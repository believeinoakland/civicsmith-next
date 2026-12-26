# `bn-1`: an entity the record can name, relations for the scheduler, the last time a member was in a project, and a question that a project cites

Four flaw notices: `nap95d25e` and `nn00bfx1t` (`substrate/entities`), `n26mb0d3c` (`kernel/authority`), `ntfsvcyv1` (`slice/inquiry`, mended in `slice/question-keeping`).

## Decided

- `substrate/entities`: the kind is registered by an item of its own, `registerEntityRows`, as `registerPassageJudge` is, and not by `startEntities`, which some 45 worlds of other packages' tests call.
- `substrate/entities`: the record is answered by `entitySeen`, and not that every member sees every entry, as the notice recommended. `slice/looks` and `slice/steps` ask the record about an id that a look found before they ask `entitySeen`, so that answer would have shown each member the looks into an entity that only hidden documents name (`jkjtqp`). `slice/understanding`, `slice/aspirations` and `slice/watches` judge an entity they name in the same way. *Tradeoff:* a member can't select an entity that only documents hidden from them name, though the registry shows it to them.
- `app/plane`: an entity stands `apart` from documents that are limited, as before; without the line, a registered kind with no reader can't be told, and no document an entity is tied to could be limited. A question raised from an entity shows its label.
- `kernel/authority`: `JoinedSinceReader` promises what it did, and `lastJoinedReader` is beside it. The time goes along in the project's history, in a column of its own. Of who left before the column was there, `null` is answered.
- `slice/question-keeping`: `rested_on` covers whatever the member sees that cites the question, and a code of its own would have asked the member for the same thing. It holds for a division too, which threw in the same way.

## Owes

- `slice/project-journal`, on its branch, as it lands:
  - `registerEntityRows` is called by `app/plane`; its tests' world calls `registerEntityRows(entitiesOf(w), w.holds(ENTITIES_PACKAGE).record())` for the cases that select an entity. What its page says under "Decided" of the body a claim is about (`recounts`), and that `changeSelection`, `keepReport` and `tieToClaim` refuse an entity as unknown, comes out, and so does the comment of its contract that no edge names one.
  - `ProjectJournalStart` takes `lastJoined` (`lastJoinedReader` of `kernel/authority`), and `remindersLeft` answers only the reminders whose `joined_since` is what it says of the member. The tradeoff that the same ones are told a second time comes out.
  - `project-gaps` reads `relationsOf` in the scheduler's call.
  - Its rows under "Owed by others" on `kernel/authority`, `substrate/entities` and `slice/question-keeping` are met.

## Must act

- `substrate/entities` `registerEntityRows` -> none: new; `app/plane` calls it here, and a tests' world that doesn't is as it was.
- `substrate/entities` `relationsOf` -> none: it admits one class more.
- `substrate/entities` `ENTITIES_PACKAGE` -> none: it depends on `kernel/record` too.
- `kernel/authority` `LastJoinedReader`, `lastJoinedReader` -> none: new; `slice/project-journal` takes it as it lands.
- `slice/question-keeping` `RestedOn`, `writeHeld` -> none: `slice/inquiry` and `slice/citing` pass the code on as before, where they threw; `edge/words` has its words here.
- `slice/inquiry` `setQuestionAside`, `RestedOn` -> none: a comment says when a question is deferred and not dismissed.
