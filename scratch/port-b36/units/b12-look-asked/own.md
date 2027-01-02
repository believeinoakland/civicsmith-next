# An AI's look through a limited document: the one question it is asked, with only what may be sent

Item 1199, piece 2 of 4 (`look-asked`), for item 1161. No AI is asked, and none can be: `app/plane` says of every AI that it wasn't tested for this, so `chooseToLook` chooses none. Nothing calls the new function yet either. It stands on `claude/sm-b12-look-paid`, which must land first, with what that stands on.

## What changed

- **`slice/assistant`**: `limitedLooker` takes a limited document, its holder, some units of its text and up to 100 questions, and asks one AI once on which of the questions the text bears. It is no run, and has no tool and no search. It keeps nothing but the row of its call.
- **`slice/assistant`, every asking outside a run**: whether an AI may have the document is judged once more right before it goes, for translating and transcribing too. They judged it only before an account was chosen, and the account's hold knows one project alone.
- **[`bearing.md`](docs/engineering/slices/port/owed/bearing.md)**: what is built and what is left.

## Decisions

Each is a session's reading of items 1161 and 1164, not Bob's words, for him to overturn.

1. **What may be sent is judged where it is sent, and not left to whoever asks.** The scheduler's call sees everything, so a caller's slip would send what nobody may have. Judged are: the document is limited, held by that member, and kept from AI by none of its projects; the text is its own, without comments and the like, and without what is kept inside the team; each question is open, kept to no project, and asked by a discoverable project that lacks the document and doesn't say "no AI". *Tradeoff:* whoever asks picks by the same rules, so they are judged twice.
2. **All of it is judged again once the account has said what it presents, with nothing awaited before the text goes.** If anything differs, nothing is sent. *Tradeoff:* a question reworded in those seconds puts the look off.
3. **No id and no name goes with the text or the questions,** which have numbers of this asking alone. *Tradeoff:* what the document's own words say of whoever gave it does go, as with anything the assistant reads for the holder today (1161, reading 5).
4. **An answer is read strictly.** A question left out, answered twice or answered against itself isn't judged. A passage that isn't in the part named, word for word and as whole words, is dropped with its "yes"; only the spacing may differ. An answer out of form, or cut short, is none. *Tradeoff:* a right "yes" with a sloppy quote is lost, and the names decide.
5. **The AI's reason passes the check that every find's reason passes,** and is left out where it says that somebody broke a rule, or states what nothing read bears out. The passage is then shown without it. *Tradeoff:* some fair reasons are left out too.
6. **At most five pages, 200 units or 30,000 characters, and 100 questions, go at once** (`g4r999`); one unit alone may be longer, since none is cut.
7. **The words that the AI is told are a draft.** They go to no AI until Bob has approved them (`mhtmea`), which the code's comment, the package's rules and `bearing.md` say.

## Contract changes, and who must act

Nobody. `slice/assistant` has `limitedLooker`, `LookReads` and `LimitedLook`, new and used by nothing until `look-kept`; its contract is 1,499 bytes longer. The lines stand in `bearing.md`. `canon merged --dry-run` would raise no contract notice.

`slice/assistant` now needs `intake/text` in the program, and not only in its tests: one link moved in `pnpm-lock.yaml`.

## For the canon

- `htd9m6`, to what is never read: "Nor is a question kept to some projects, nor text that is kept inside the team."
- `htd9m6`, to who gave the material: "What the material itself says of them is read with it."

## Checked

`pnpm check` of `slice/assistant` and `edge/words`, after merging `claude/sm-b12-look-paid` (715801ca5) and `main` (747b96967): passed. The type-check of `app/plane`, biome and `canon package-keys --check`: clean. After a reader's mend (53baa6fda: a passage with a hyphen made the reading of an answer throw), `pnpm check packages/slice/assistant` passed again. The two new cases are in `test/workers/alone.cases.ts`, with stand-ins for the AI and the accounts.

That the scheduler's call opens a member's own sign-in was read in the code and not run: the seal's purpose names that class (`slice/ai-accounts`, `src/declare.ts`), as it does for transcribing.

## Notices closed

`n0s06wwkx`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
