The names job of wave 11 (harvest map §6 items 525, 528, 529, 660). The paper of `slice/understanding` becomes its contract; `slice/reevaluation` and `slice/aspirations` are packages of their own with a contract alone; `slice/projects` and `slice/action` take their types from them. Every item is declared and none is bound: no code comes with it, and each `CLAUDE.md` says so. The three papers leave `docs/engineering/slices/splits/contracts/`.

Contracts, in bytes: `slice/understanding` 82,455 (was 112,555), `slice/reevaluation` 40,077, `slice/aspirations` 39,527.

**How it was checked.** By script, every item that the three contracts import or name in a comment was looked up in the contracts on `main`. The five packages build with their tests of types (the old cases of `slice/understanding`, each moved to the package that has its item), the whole program type-checks, and the tests of `edge/words`, which read every contract's codes, pass. No other test was run: nothing here has code.

**Contract changes and who must act.** What differs from the papers is on the unit's page, `docs/engineering/slices/port/owed/w11-names.md`:
- `slice/understanding`: `substrate/calendar` tells of an overdue stage and keeps the decision on it; seven packages take `isHypothesis`, `substrate/datasets` among them; `noteToShare` is for `slice/project-journal`.
- `slice/reevaluation`: its start takes `obligations`, and what became of an obligation is told by `obligationsChangedAfter`; `causesOn` and `reevaluationChangedAfter` are for `slice/project-stances`. Two lines of the paper are left out, the import of `DocketSigning` and `signing` in `ReevaluationStart`, since `slice/docket-signing` isn't on `main`.
- `slice/aspirations`: `workServes` names the packages that ask for an order of work today.

Nobody must act: `slice/projects` and `slice/action` are brought into step here, and `slice/case-preparation`, `slice/assistant` and `ui/settings` use only items that stayed. `edge/words` has the two new packages in its `package.json`, because its tests ask for every package.

**Technical decisions** (as the text of a harvest map §6 item):

> **The three contracts of understanding's family stand in their places before any code, and why something is expunged there may not begin with a web address** (26 December 2026, a session, under Bob's delegation, items 208 and 243). (1) `slice/understanding`, `slice/reevaluation` and `slice/aspirations` are contracts alone, and `slice/projects` and `slice/action` take their types from them, so that each piece lands its code without changing its users. *Tradeoff:* until each has its code, three contracts promise what nothing does yet, as one did before. (2) `slice/reevaluation` lands before `slice/docket-signing`: its start lacks that package's handle, and what it says of a conflict that an edition doesn't disclose stands as written. *Tradeoff:* the start changes once more, by two lines; nobody calls it until then. (3) The reason given to `expungeFromHypotheses`, `expungeFromReevaluations` and `expungeFromAspirations` is refused as `text_malformed` where it begins with a web address, since it stays with the tombstone and nothing can cut it later (`pv4be6`, items 769 (e) and 790; that these three reasons are such is the session's reading). Every other text of a member's in the three can be expunged, and is taken as it is, the note of a re-evaluation too: the record keeps its id and never its words (788). *Tradeoff:* a word before the link.

**Left open.**
- The two lines on `slice/docket-signing`, for `claude/w11-reevaluation`.
- Comments of `slice/projects` and `slice/action` still say `slice/understanding` of what moved, and three citations in `slice/action` carry the earlier title of `e2accy`: by the unit's task nothing but the imports changes there. Their own papers replace those comments in waves 12 and 14.

**Notices that this lands past** (item 533), none on what the branch changes in code, since there is none:
- `slice/understanding`, each for the code of a piece; the page says of which package each now is: `n11w73vxx`, `nx6xfn98f`, `ntz2fwgdq`, `nzqzsrf99`, `nsht4gy8k`, `ndbpzm81t`, `n1y343d5k`, `nczwdz661`, `n8q6z4kw6`, `n9afjn1h6`, `naez1mmka`, `nbcrska5v`, `nept3kvbn`, `nfrevje2c`, `ngk368b6t`, `njr0p8ns4`, `nkdnqpy8e`.
- `slice/projects`, for its pieces in wave 12; only its imports change here: `nmy3fmpgq`, `np0pkbn1t`, `ntmdza55t`, `nbp0kcj25`, `nw6w06rjn`, `nyj7mze7j`, `nn956x4st`, `n54cfz117`, `ne8490zra`, `n4hr82v4d`, `n5431r6pq`, `nabg7kym7`, `njmekaycm`, `nk35bb00p`, `nqdsbg4f1`, `nsnvkcmt9`, `nvm6dcc9k`, `nxkr7k89v`, `n5h8atqx1`, `n8h18r1bq`, `ncy91n66e`, `nds5cd6yc`, `nkdx0yz21`, `nnvjhraev`, `npf1yjmjx`, `npmcvxdwk`, `nqpje641a`, `nr3qv5asf`, `nrh2fjn0w`, `nt0kjwbmh`, `ny34jjad7`, `nz7h51e02`, `ndqwb1yt1`, `nx4d5j91g`, `nxwawgvxg`, `njcqem18t`, `najj84ra6`, `nwzv1bjhs`, `n2xjgvr41`.
- `slice/action`, for its pieces in wave 14; only one import changes here: `nzpr2d8jd`, `ndrs78cyg`, `nk3xv3mer`, `n5w9a03y0`, `nn8yq0343`, `nrc1mh7ag`, `n90awym4h`, `n0kawkytq`, `nmqkbtvdv`, `nneeqyyyj`, `na19nd85d`, `n4gx8yyyv`, `n61jez5a2`, `ns0b56ay7`, `nxh8f5q1m`, `n6bf59vwn`, `nbce22kt2`.
- `tool/case-checker` `nht6agymd` and `slice/case-judging` `nhvjbqsyj`, on `k8jkfx`: other packages' work, which this doesn't touch.
- On packages that `edge/words` or the five only use, and which this branch doesn't touch: `slice/inquiry` `n5pfr92cg`; `slice/docket` `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/publication` `nh4r66rgp`, `nn0bvdwv0`; `slice/public-read` `nkj0kn8ec`; `slice/registers` `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`; `slice/case-facts` `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/determinations` `np71q4whx`; `slice/case-judging` `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`; `slice/export` `n7gkjtvqd`; `slice/filings` `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/network` `nhznt452y`; `slice/review-copies` `nzp6r9we3`.

No fault is known, and nothing is asked of Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
