What #606 left: #599 merged only as that pull request was opened, and #606 merged before this commit reached its branch. The tests of `intake/file-safety` take `tools/clock`, which is the clock they had, and their copy goes. Only imports, the manifest, the reference and the declared inputs change; no case does, and no code that ships.

**Checked.** `pnpm check packages/intake/file-safety`, with #599 merged in: 0 failed. No test is added.

**Contract changes.** None, so nobody must act.

**For harvest map §6.** Nothing beyond #606's item.

**Left open.** `nfbztdag1`, met in part here too: twelve copies are left to the units that `docs/engineering/slices/port/owed/fb-clock.md` names. That is the one known fault, in packages this branch doesn't touch.

**Notices passed.** This branch changes tests alone, so it touches none of these, all on packages that `intake/file-safety` only uses: `nsw2rrypj`, `nbcbp264x`, `n72edy8ab` (`intake/fetch`); `nee07ts06`, `n9n5sk9q0`, `n37hemscx` (`intake/capture`); `nc81j0dzq`, `nzc2vycb5`, `n64q7711z`, `nem7tjwxb` (`kernel/provenance`); `n1stn6078` (`kernel/store`); `nckq250j3` (`fleet/browser`); `njkw330j4` (`slice/looks`).

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
