**What it does.** The tests of `tool/browser-capture` could wait without end for a page whose process had crashed, or a browser that had ended (`nrphkxtmn`, against `56px7a`). Now every wait in `test/chromium.ts` fails by name ("the page crashed", "a page crashed", "the browser ended"), whether it was begun before or after: `send`, `heard`, and what rests on them (`run`, `inWorld`, `go`, `tab`), and `appears`. A page that lives and is silent is still waited for, with no limit of time. The mend is the one pull request 589 made in `ui/shell`. Tests alone: no code that ships changes.

**How it was checked.**
- By hand, with a script since removed. A page was crashed with `Page.crash`: `run`, `heard`, `go` and `appears` begun before it failed by name, and so did `run`, `heard` and `go` begun after it. Another tab still answered. A page that crashed before any test had joined it ended `appears`. With the browser closed, `run`, `heard` and `send` failed by name. A silent page that lived was still being waited for after four seconds, when the script stopped looking.
- `pnpm check packages/tool/browser-capture` passed, and `biome check` on the package found nothing. No test was added.

**Contract changes.** None, so nobody must act.

**Technical decisions, as the text of a §6 item.**
*A browser test fails by name when its page or browser is gone.* `tool/browser-capture`'s copy of `test/chromium.ts` takes the mend of `ui/shell`'s (589), with two things of its own. (1) `heard` takes the session it listens to, in place of a test that each caller wrote: a wait for one page's event can then fail when that page crashes. Without a session it fails only when the browser ends, and its comment says so. (2) `appears` waits for a page nobody has joined, so no session tells of its crash; the browser is therefore asked to tell of every page (`Target.setDiscoverTargets`), and `appears` fails once any page has crashed, since that may be the one awaited or the one that was to open it. The tradeoff: a test that crashed a page on purpose could not use `appears` afterwards; none does. A session whose page has crashed stays failed, even if the page were loaded again, as in `ui/shell`. Reading: the two copies are not one file but for a few lines. This one has a server for every host, a world of the tool's own, extensions and `appears`; the other has a separate browser context for each tab, `until`, and what the page threw. What they share is the pipe and the giving up. No shared package is made.

**Left open.** Nothing. **Known faults.** None. **Questions for Bob.** None.

**Notices.** Met: `nrphkxtmn`. `canon notices --below tool/browser-capture` names no other.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
