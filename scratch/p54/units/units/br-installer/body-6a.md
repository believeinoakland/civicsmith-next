The installer has its pages of installing: unit 6a of its design, on units 1 to 5, which are on `main` (`docs/engineering/slices/contracts/dist.md`, choices 48 to 51).

- **From "what you need" to the one-time password, a founder is led page by page:** four short steps for somebody without a Cloudflare account; the choices; the short name once more, since it is permanent; Cloudflare's permission, line by line; the account and what it holds; "Check my account"; the work, step by step; and the end, with the password shown once.
- **One tab of a browser alone does the work.** Another says so. Against: a browser with no such lock can't install.
- **What was chosen stays in the browser, no password and no permission ever.** Whoever lost the password is offered a new one while nobody has claimed.
- **What an install offers is told before any permission** (`offers`), so that the choices come before Cloudflare.
- The words are `screen.install.*` in `edge/words`, a file of its own.

- **What was made is never denied:** a permission declined or lost in the middle, and a stop, say that it stays in the account. A page opened again after "Not complete yet" still says so.

What is not here yet: updating, and removing from the page; the built Worker; the maker of images.

- **"Install now" is pressed for each account and each name:** whoever changes either after a stop checks again, and nothing begins by itself.

No test was run here that could be avoided, and in fact none: the suites of `dist/installer` and `edge/words` run in `ci` alone. Type check, biome and the key lists pass. The pages were drawn in Chromium against the tests' stand-in for Cloudflare, wide and narrow. No real account is reached.

Item 1279.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
