# Read: claude/sm-b33-panel, 874ec8ff9 on 2fbdf018d. SOUND with the mends of 00a45f68a

## Found and mended
1. **Weight 3. A new amount no longer replaced a member's own limit that counted each member by themselves** (src/limits.ts). "Whose use counts" isn't asked any more there, and the form always gave "everyone", so the old limit of $1 stayed beside the new one of $5 and went on stopping work, while the form says "the new amount takes its place". Now one of either kind is replaced while the account is its owner's alone (`limitsWith`). One new case.
2. Weight 2. Four sentences told a limit at 97% as reached. As proposed, but for `aiUseMovedFromWhy.limit`: "because a limit on the account before left no room" (the proposed one can be misread).
3. Weight 2, their like: the alert "An amount you asked to be told of was reached." `isReached` (slice/ai-use src/limits.ts) counts what is set aside for calls whose cost isn't told yet, so it stood at less, too. Now "Use, with anything set aside for it, came to an amount you asked to be told of."
4. Weight 2. The button's explanation: the proposed "Shows what your team's log of searches has of this work" would be untrue where the log hides looks from this reader. Now "Shows what you may see of this work in your team's log of searches."
5. Weight 1. The contract's clause: "where that is known", with a "Must act" page (none). `canon merged --dry-run`: no notice.

## Weighed and left
- "The free amount is used up": what is set aside there is for calls already made, so it is taken. True.
- "Where it looks for one person, body or place by name is kept": a look that found nothing in a first part of a longer list isn't logged (app/plane `lookOf`). Nothing is claimed of it as found or not; weight 1.
- "If this AI takes a key, know this before you give it" now stands only where it takes one: still true.
- 6-10: the refusal comes of `myAi` alone, which is read anew; `able` shows one code only, the worker's absence.
- A marked passage names no document for a teammate, and tells no count of hidden things beyond the number already listed.
- Old cases of ui/ai and edge/words hold keys and codes, none of the changed sentences; slice/assistant and app/plane aren't changed.

## Notices
`nq3ftmqwz`, `ngmd09t0a` whole. `ndv3ngsqk` in part: 6-7, half of 6-8 (setting a marked passage aside) and 6-18 stay open.

## Runs
`own-ai-says.test.ts` once, green (4). Types of `edge/words` and `ui/ai`. None needless. No suite.
