# `ui/ai`

## Owed by others

- `app/plane`: its page's policy says `form-action 'none'`, so no browser sends a key to the keyholder (flaw notice on `PATHS`). It blocks every key, token and pasted code given in `ui/ai`; the forms are drawn as they are to be.
- `slice/ai-accounts`: nothing tells a member who is no administrator which of the team's accounts are opened to projects (flaw notice on `addTeamAccount`). AI for this project offers them all of the team's, and the op refuses one that isn't opened.
- `slice/ai-catalog`: no op answers `doubtfulWords`, and a screen can't call it (flaw notice on `doubtfulWords`). Connect an AI and AI providers offer such a plan without its provider's words.

## Owes

- "Help me write this", and handing the assistant a reading: wait for `slice/assistant`.
- "Show me how": waits for `ui/wizards`.
- The queue's items on AI: `slice/ai-use` raises none in `kernel/notice`; `ui/home` tells of what waits.

## Must act

- `ui/ai` * -> none: a new package, whose screens `ui/interface` joins in the same change.
- `ui/shell` `handOver`, `HandedOver` -> none: new, for the form by which a key goes straight to the program that keeps it.
- `ui/shell` `linkBeside` -> none: new, for a provider's page that is worked on beside ours.
- `ui/shell` `Screen` -> none: `takesBrought` is new and may be left out, for the one screen that finishes what the keyholder sent the browser back with.
