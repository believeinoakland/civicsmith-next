# `bn-1`: an entity the record can name, relations for the scheduler, the last time a member was in a project, and a question that a project cites

Four flaw notices: `nap95d25e` and `nn00bfx1t` (`substrate/entities`), `n26mb0d3c` (`kernel/authority`), `ntfsvcyv1` (`slice/inquiry`, mended in `slice/question-keeping`).

## Decided

- `substrate/entities`: the kind is registered by an item of its own, `registerEntityRows`, as `registerPassageJudge` is, and not by `startEntities`, which some 45 worlds of other packages' tests call.
- `substrate/entities`: the record is answered by `entitySeen`, and not that every member sees every entry, as the notice recommended. `slice/looks` and `slice/steps` ask the record about an id that a look found before they ask `entitySeen`, so that answer would have shown each member the looks into an entity that only hidden documents name (`jkjtqp`). `slice/understanding`, `slice/aspirations` and `slice/watches` judge an entity they name in the same way. It falls short of `emc1p6`, as said under "Owes".
- `app/plane`: an entity stands `apart` from documents that are limited, as before; without the line, a registered kind with no reader can't be told, and no document an entity is tied to could be limited. A question raised from an entity shows its label.
- `kernel/authority`: `JoinedSinceReader` promises what it did, and `lastJoinedReader` is beside it. The time goes along in the project's history, in a column of its own. Of who left before the column was there, `null` is answered, as the contract says: nothing kept tells when they had joined. A deactivation is no leaving of the project, for this reader as for the other.
- `slice/question-keeping`: `rested_on` covers whatever the member sees that cites the question, and a code of its own would have asked the member for the same thing. It holds for a division too, which threw in the same way.

## Owes

- `substrate/entities` `registerEntityRows`, for which `nap95d25e` stays open: an entity that every member reads in the registry can't be selected by one from whom every document that named it is hidden, nor by anybody once those were purged. One a member could select becomes unknown to them when a document hidden from them is the first to name it, which tells them that there is one (`8vc2p7`). *Recommended:* the record answers every entity that is held, to every call. Before that `slice/looks` (`Viewer.record`) and `slice/steps` (`Eyes.record`, `Eyes.product`) must judge an entity's id by `entitySeen` alone, and not first by the record, or their rows would tell of looks into it (`jkjtqp`). The one line in `src/start.ts` then changes with its comment, its contract's words and its case in `handle.cases.ts`.
- `slice/project-journal`, on its branch, as it lands:
  - `registerEntityRows` is called by `app/plane`; its tests' world calls `registerEntityRows(entitiesOf(w), w.holds(ENTITIES_PACKAGE).record())` for the cases that select an entity. What its page says under "Decided" of the body a claim is about (`recounts`), and that `changeSelection`, `keepReport` and `tieToClaim` refuse an entity as unknown, comes out, and so does the comment of its contract that no edge names one.
  - `ProjectJournalStart` takes `lastJoined` (`lastJoinedReader` of `kernel/authority`), and `remindersLeft` answers only the reminders whose `joined_since` is what it says of the member. The tradeoff that the same ones are told a second time comes out. The comment of `remindersLeft` says besides, of one who left the team and is back, what its code does: a deactivation ends no reminder for good, so those stand again, and are told of when their member next leaves.
  - `project-gaps` reads `relationsOf` in the scheduler's call.
  - Its rows under "Owed by others" on `kernel/authority`, `substrate/entities` and `slice/question-keeping` are met.

## Must act

- `substrate/entities` `registerEntityRows` -> none: new; `app/plane` calls it here, and a tests' world that doesn't is as it was.
- `substrate/entities` `relationsOf` -> none: it admits one class more.
- `substrate/entities` `ENTITIES_PACKAGE` -> none: it depends on `kernel/record` too.
- `substrate/entities` `ContactInText` -> none: the title of an entry it cites, as it now is.
- `kernel/authority` `LastJoinedReader`, `lastJoinedReader` -> none: new; `slice/project-journal` takes it as it lands.
- `slice/question-keeping` `RestedOn`, `writeHeld` -> none: `slice/inquiry` and `slice/citing` pass the code on as before, where they threw; `edge/words` has its words here.
- `slice/inquiry` `setQuestionAside`, `RestedOn` -> none: a comment says when a question is deferred and not dismissed.
