Two tests that failed when the machine was loaded are mended at their cause, and two waits that never ended now fail by name. No code under `src/` changes and no contract does.

**`intake/file-safety` (`negpjgnty`).** The clock of its cases ended a timer after 20 milliseconds of real time in which no wait it counted was open. The reading of a file's bytes from the bucket (`arrayBuffer` of what `get` gives) wasn't counted, so on a loaded machine it lost to the 8 seconds a scan is waited for, which take no time there. Held back by 100 ms, that one wait made the `message/external-body` case answer `structure_waiting` every time; the bucket's calls held back the same way changed nothing.
- Now everything the platform answers later is counted: what a bucket gives, uploads in parts, streams, all ciphers, digest streams, `arrayBuffer` of a response or a blob. These are all such calls in the bundled cases. The 20 ms are gone: a timer ends in the first turn in which nothing is left to do.
- `really(50)` in `use.cases.ts` is a wait on that clock, and the loop of `really(20)` in `views.cases.ts` is gone, since the drawing can no longer lose.

**`slice/restore` (`n23gykytp`).** The runtime resets an object whose one stretch of storage work takes 30 seconds. One timed run at load 28 gave the whole-record case the longest stretch, 5.3 s (next 1.1 s, in another case): the tables of some forty packages made on end, then every page of the copy. The cases now yield to a timer before every call and before each package's tables are made. The longest stretch of that case is 1.1 s at load 31. No assertion, limit or timeout changed.

**Waits that never ended** (as the machine ran out of memory on 25 December).
- `tools/workers-test` `suite.ts`: when the runtime reset a case's object, the modules' count of its open waits stayed up, and the next case that needed a timer waited for ever. Shown with an object reset on purpose: before, the next case never ended; now it passes. The runtime is started anew after such a failure, which mends it for every copy of the clock, `tools/world`'s among them.
- `ui/shell` `test/chromium.ts`: a page whose process crashed, and a browser that ended, never answered. Shown with `Page.crash`. What waits for either now fails by name.

**Checked.** `pnpm check` of the four folders: passed, 0 failed. The delays, the reset and the crash were tried by hand and taken out; no test is added.

**Contract changes.** None, so nobody must act.

**For harvest map §6.** *(Technical, decided by a session.)* A clock that a package's cases keep counts every answer the platform gives later, and ends a timer only once nothing is left to do; no span of real time decides. Tradeoff: a call of the platform that a case newly makes and nobody counts loses to the shortest timer at once, on any machine, so it is found when it is written and not under load. A case that makes many calls yields to a timer before each, as requests in production are apart. After the runtime has reset a case's object, the cases after it run in a new runtime: about a second more, only after such a failure, and the bucket the cases share begins empty. A wait for a browser ends when its page has crashed or it has ended, not after a time: one that lives and is silent is still waited for (a session's reading of "must end", since a limit would again be a test that depends on load).

**Left open, each with its notice, all of packages this branch doesn't change.**
- `n1stn6078`, `kernel/store` `closeRestoration`: a copy of any size is closed in one call and one commit, so a large team's may never be completed. Read in the contract, not reproduced.
- `nfbztdag1`: the other copies of the clock can still lose to a timer under load.
- `nrphkxtmn`, `tool/browser-capture`: its tests can wait without end for a crashed page.

**Notices passed.** This branch changes tests alone, so it touches none of these:
- the two kinds of a team's copy (item 556): `n58cx2a6h`, `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `n6c5b8h02`, `nc81j0dzq`, `nzc2vycb5`, `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`;
- notices nobody is shown: `n4spg3m3e`, `nbh0zp46d`;
- flaws and requirements of packages it only uses: `nee07ts06`, `n9n5sk9q0`, `n37hemscx`, `njkw330j4`, `nxztk9rnq`, `nbcbp264x`, `n72edy8ab`.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
