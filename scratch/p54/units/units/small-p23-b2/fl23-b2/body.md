A finding against an office can now be published where it cites no rule or duty that the office had to meet, and the page says so (`nh6ewp` as changed by harvest map §6 item 904). It meets the notices `nzpfy7hjd`, `npry4jngr`, `n3fd68j9k`, `nrny9qgf5` (`nh6ewp`) and `n5bvm445r` (`vkn739`, a comment); `ny0rka9bc` (`vkn739` on `slice/case-judging`) asks nothing of the code as it is.

**What it does**
- `slice/case-facts`: `AgainstOffice.criteria` is a part taken from legs, as before, or `none_cited`. A finding with criteria reads, is signed and is checked as it was.
- `slice/case-document`: takes, writes and prints it, with one new fixed line: "Criteria, what was to be done: this finding cites no rule or duty that the office had to meet."
- `slice/case-judging`: `office_finding_unsupported` also finds a `none_cited` that the finding's own legs show to be false.
- `ui/published`, `tool/case-checker` (its specification) and `edge/words` say the same.

No case states a finding against an office yet: `slice/case-checks` does so with `nnp66pceb`, a unit of its own.

**How it was checked:** `pnpm check` of the six changed packages; again of `slice/case-judging` and `tool/case-checker` after the last mend; and of `packages/edge/words` after main was merged in, since main changed it too. `canon package-keys --check` after the merge. Cases were added to existing tests. A blind check found one fault, that a rule of which it is undetermined whether it binds was told as none cited; it is mended in d9f1856ad, with a test. The mend was read again at landing, by no second blind check. The new line of `ui/published` has no test of its own; the compiler forces the branch.

**Contract changes, and who must act**
- `slice/case-facts` `AgainstOffice`: `slice/case-checks` states `none_cited` where the member's answer names no leg for what the office had to do. The merge raises that one notice.
- `slice/case-facts` `HomeDetail`, `officeTexts` (comments): nobody.
- `slice/case-document` `FixedWordKey`, one word more: nobody.
- `slice/case-judging` `DocumentCheck`, `office_finding_unsupported` finds one thing more: nobody.

What is owed by others, `slice/project-stances` and `slice/citing` among them, is in `docs/engineering/slices/port/owed/fl23-b2.md`.

**Decisions, as the text of a §6 item** (technical, by a session under Bob's delegation; readings, none of it Bob's words)

> **How a finding against an office says that it cites no rule or duty** (26 December 2026). For `nh6ewp` and item 904. (1) `criteria` is the code `none_cited`, not `null`, which elsewhere in this form means "not stated". The form changes in place, no case having been signed in it. *Tradeoff:* one more code to word. (2) *Reading:* the page says "this finding cites no rule or duty that the office had to meet", true also where only a benchmark is cited. *Tradeoff:* it is longer than "none cited". (3) *Reading*, with `np67qm`: a rule of which it is undetermined whether it binds the office is one the finding cites. So a case is held back where `none_cited` stands beside a leg on a standard that binds that office or may, or on a duty it owes, by the same name. *Tradeoff:* a member who holds that such a rule had no bearing must name it as the criteria all the same, or take the leg out. (4) A sentence that cites such a finding may rest on the printed words for no rule cited, and for a cause not established. The second is new for the form as it stood too; the signed text doesn't change.

**Left open:** the case alone can't tell a rule that is only quoted from a document, or an office named otherwise in a leg than in the finding. The contract promises the check by the same name alone.

**Known faults:** none that this brings.

**Open notices it lands past** (item 533)
- `n43xr942b` (`checkCaseDocument`, `slice/case-judging`): `material_not_presentable` of a document that holds a free text and a sold one. Another check than the one changed here, and already mended on `claude/sm-23-e`, which lands by itself.
- `nnp66pceb`, `njtd3tgv7`, `n9v8469zv` (`slice/case-checks`): stating the form, and review copies; units of their own.
- `n9xwqhfc7`, `nmv8bna9w`, `nn1h913mj` (`slice/determinations`): the form of a determination and what moved under it, not of a finding.
- Telephone numbers and home addresses, not touched but for one comment: `n4v1a2xx0`, `n990hegzh`, `nk34awmqs`, `nvvxm9m1n`, `n04n9c37c`, `nja4j5qwd`, `nqtfgkrv0`, `nrbc6ntyd`, `n63npa5s1`, `nb021mxsq`, `nqh5zx0ct`, `nq7gh8sab`.
- Expunged documents, and copies that take their place: `npcgem4bx`, `nd40xjwgh`, `nesz30c95`, `nedtcxjvg`, `nzqt6b68z`, `nzxggwxxq`, `n4fh9ga3g`, `nxh1d8dm8`. Each is a job of its own package.
- Texts kept inside the team, and sold standards: `nzyzy66w2`, `nydta7erw`, `n9mqv0s0c`, `ng824g28q`, `nteejx6fw`, `n45k6r0ge`. Other packages' reads.
- Letters (`slice/filings`): `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`. That package's own unit.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
