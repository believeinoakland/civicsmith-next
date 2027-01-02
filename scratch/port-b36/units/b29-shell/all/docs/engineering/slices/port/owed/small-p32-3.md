# `small-p32-3`: an action's date whose duty rests on a provision that ended

Closes `ncsqp3t7h`.

## Met

- `slice/action-dates`: a date that is a duty under one provision of a law names that provision (`portion` of `DateSourceEnded`) where it ended and the law went on, and its item says so, apart from the item of the whole law.
- `edge/words`: words for it. `ui/matter`: the line beneath a date names the provision.

## Must act

- `slice/action-dates` `DateSourceEnded` -> none: `portion` is there only where a portion alone ended. `slice/plans` hands it on as it is, and `ui/matter` shows it in the same change.
- `slice/action-dates` `SourceEndedCode` -> none: `edge/words` has the two new codes in the same change, and no other package reads them.
- `slice/action-dates` * -> none: types that hold those, and comments.
