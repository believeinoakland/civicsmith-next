# `b12-asked-again`: a request whose run has ended can be given to the assistant again

## Owed by others

- `ui/feed`: `start_assistant_on` still refuses `asked_run_ended` where the request's run has ended, and the item then offers "Mark it done" alone. `assistantRoute` of `slice/assistant` now opens another run there, so the act can hand the request over, the item can offer it once more (beside how many things the last run proposed), and the sentences that say to mark it done and ask anew go. Blocks nothing: marking it done and asking anew works as before.
- `ui/feed`: `AssistsReader` is given a request's kind and subject alone. Given the request whole, `app/plane` passes it on to `requestJudge`, which then also says what the asking package refuses (a closed plan, what is chosen for an analysis being out of a run's reach), now told only as it is pressed.
- `ui/home`: whatever it says of a run that ended follows the item's sentence, once `ui/feed` offers the assistant again.

## Must act

- `slice/assistant` `assistantRoute` -> none: `app/plane` registers it as before; a request given again while its run goes on keeps that run.
- `slice/assistant` `runOfRequest` -> none: `app/plane` follows in the same change; a run cut short as it was opened is left out.
- `slice/assistant` `requestJudge`, `RequestToJudge`, `RequestJudged` -> none: new, and used by `app/plane` in the same change.
- `slice/assistant` `expungeFromAssistant` -> none: it takes and answers the same, and reaches every run of one request.
- `slice/following` `askForFollow` -> none: its comment alone, by `72p2gr`: a request goes to the member's route, as before.
- `slice/sweeps` `askForStanding` -> none: its comment alone, likewise.
