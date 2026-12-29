# `flb2-p1w`: a watched body's meetings say what was removed, and a check says that its share's source is gone

Stands on [`flb2-p1.md`](flb2-p1.md) and lands with it.

## Met

- `slice/watches`: `MeetingsNamed.removed` hands on what `expectedMeetings` tells the caller in their own sight, in `meetingsNamed`, which the assistant reads too, and in `nameMeetings`. This is the line of [`flb2-p1.md`](flb2-p1.md)'s "Must act" that names `slice/watches`.
- `ui/subjects`: where a check has `shareSourceGone`, it says that the source of the share is no longer held and that the share may be stated again (notice `nf9a21q4d`).

## Decided

- `slice/watches`: the next meeting is worked out anew at each reading, and no longer read from what was kept for the day, which went on giving a meeting after what it was read from was gone. For whoever isn't told, the answer is the one that they would have had if it had never been held. *Tradeoff:* the turn of a watch still moves with the day's work, as its contract says, so a look before a meeting that went may stand until the team's day ends.

## Must act

- `slice/watches` `MeetingsNamed` -> none: no package and no screen on `main` reads either op; a screen that comes to show a body's next meeting says `removed` beside it, by `screen.subject.removed-from-letter`.
- `slice/watches` * -> none: comments.
