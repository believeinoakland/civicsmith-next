# `ui/ai`

## Owes

- "Help me write this", and handing the assistant a reading: wait for `slice/assistant`.
- "Show me how": waits for `ui/wizards`.
- The queue's items on AI: `slice/ai-use` raises none in `kernel/notice`; `ui/home` tells of what waits.

## Must act

- `ui/ai` * -> none: a new package, whose screens `ui/interface` joins in the same change.
