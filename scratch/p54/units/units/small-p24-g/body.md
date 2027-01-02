Five things about AIs and their accounts were wrong, and are now right.

- **A scanned page can be sent to an AI** (`nd0ak99zc`). A page's picture is kept as a PNG or a JPEG, and what is sent to an AI took a PNG alone, which every adapter labeled `image/png`. A picture now goes with its own media type beside its bytes, through the worker and all three forms.
- **Who explores is told** (`nn08ft8cd`). Nothing said which accounts have exploring switched on, nor who switched it on, so nothing could be explored whatever an owner had set. `exploringAccounts` of `slice/ai-accounts` answers both to the program that starts the packages.
- **A project's page tells which accounts may be added to its list** (`n6jptdtan`). A member was offered every account of the team's and refused once they pressed. `ownersAi` now answers `canAdd`: to those who joined, the team's opened accounts; to the project's owners, every one that ordering the list takes.
- **A provider's doubtful words reach the screen** (`n8qj1gdgt`). `aiCatalog` answers them by plan, so they can be shown before a member connects.
- **The forms in which an unlisted AI can be asked are told, with what people call them** (`n1fzs4q54`). `aiCatalog` answers those that this copy speaks and the tester can test, whether or not a listed AI is asked so.

Closes the notices `nd0ak99zc`, `nn08ft8cd`, `n6jptdtan`, `n8qj1gdgt`, `n1fzs4q54`.

**Left open.** `nw7g5vgd9` (what waits for an account's owners isn't in the one queue) needs 19 kinds of item, their words and a new hold at startup: more than a mend. `n58czv8kk` waits for `claude/sm-b4-q2` and `n90cjhnrm` for pull request 951, which change those packages.

**Checks.** `pnpm check` passes for the five packages changed; Biome and the key lists too. The packages that use the changed items type-check. `canon notices --below` names, beside the five closed here, `nfrv3a7h8` on `kernel/store`, which this doesn't touch.

What `slice/assistant`, `app/plane` and `ui/ai` must do is in `docs/engineering/slices/port/owed/fl24-g.md`.

## For harvest map §6

Technical decisions, made in this unit:

- A picture sent to an AI is its bytes and its media type (`image/png` or `image/jpeg`); it is never converted.
- What a form of asking an AI is called for people stands with the tester (`TEST_FORMS` of `fleet/ai-tester`), since those names are providers' and no other package names one.
- A project's owners are told of every account they may add, other projects' opened ones among them; others who joined, of the team's alone, as `addTeamAccount` takes no other.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
