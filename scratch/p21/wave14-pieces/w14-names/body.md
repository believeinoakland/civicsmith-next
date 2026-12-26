Wave 14 of the splits, the names job (`docs/engineering/slices/port/owed/w14-action-contracts.md`, "In what order", 1), before any code of the family.

**What it does**
- `slice/litigation-holds` and `slice/action-dates` are packages with a contract alone, above `slice/action`. Each passes on, as types, what that contract declares today and will be theirs (34 and 56 items), and a handle (`LitigationHolds`, `ActionDates`, both the same as `Actions`). `releaseHold`, `SentAsked` and `ReceivedAsked` go by the names their papers have: `releaseLitigationHold`, `SentWithNext`, `ReceivedWithNext`.
- `slice/filings`, `slice/plans` and `slice/escalation` take each item from where it will stand, and the new handles in their starts: `dates` in all three, `holds` in the first two. Their comments, `CLAUDE.md` and tests of types name the package that will have the thing.
- `packages/edge/words/package.json` names both new packages, since its tests ask for every package.

No op, code or promise is changed. `registerOpened` of the three stays until their own papers.

**How it was checked**
- `pnpm typecheck` of the whole program, and `pnpm check` of `edge/words` and the five packages, before `main` was merged in: nothing failed. The five have no test but the compiler. The merge had no conflict, so neither was run again.
- Biome on the changed folders. After the merge: `canon package-keys --check --since origin/main` agrees, and `canon merged --dry-run` would raise no contract notice.

**Contract changes, and who must act**
- `slice/filings` (`FilingsStart`, `recordTextSent`), `slice/plans` (`PlansStart`), `slice/escalation` (`EscalationStart`): nobody. Nobody calls these starts yet, and `recordTextSent` takes the same type under another name. The other items changed in their comments alone.
- `slice/litigation-holds`, `slice/action-dates`: nobody, both are new. `slice/action` is unchanged.

**Technical decisions, for harvest map §6**

> *The names of the action family.* `slice/litigation-holds` and `slice/action-dates` stand as contracts that pass on, as types, what `slice/action` declares today and will be theirs, their handles too, until their own contracts come. `slice/filings`, `slice/plans` and `slice/escalation` take each item from there and have the new handles in their starts, so no job for users follows the code. All that will be theirs is passed on, not only what the three users take: whoever writes meanwhile finds each thing where it will stand. What the papers divide (`ACTION_PACKAGE`, `ACTION_READINGS`, `ACTION_ITEMS`, `startActions`, `markPressure`) stays in `slice/action` whole. Tradeoff: until the papers come, a thing can be had from two packages. The two have no test of types: `slice/action` had none to move, and the tests of `slice/plans` and `slice/escalation` hold what they take. (Reading of the task's "a test of types where the old one's cases move to".)

**Left open:** the four papers become the contracts next, and `edge/words` then takes `Disclosure` and `OwedBy` from `slice/action-dates`. No question for Bob. No known fault of this change.

**Notices.** It closes none. Those on the three users and on `slice/action` ask for new promises or for code, which come with each package's own paper; this branch changes names, imports and handles alone, and touches none of what they speak of:
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `ny5y1n583`, `n5vtqatjy`, `nb4mabxc9`, `nzpfq9kgn`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`
- `slice/plans`: `nemag8xpe`, `n4tscx3jk`, `np8r8egk5`, `nxm14zc0f`, `n2t9pdhcp`, `ntyfccyqs`, `n81m164bb`, `n8r7adkta`, `nvbf86gk6`, `nvj42kkrp`, `n4y7ew6m4`, `nkg5p4ppm`
- `slice/escalation`: `n8hfsx3v3`, `n6gg5r8h0`, `ne97yxsmq`, `npaewvjgj`, `n71yx1faq`, `ncp3tfywf`, `ncvmgtagf`, `nda0r8wpa`, `ngbd0v77z`, `nkqygqs1w`, `nsmqwa96x`, `n55hsd0ts`, `n962bj657`, `nc47n2mad`, `njp6e954h`, `nw465shyz`
- `slice/action`: `nzpr2d8jd`, `ndrs78cyg`, `nk3xv3mer`, `nrc1mh7ag`, `nneeqyyyj`, `n6bf59vwn`, `nbce22kt2`

The rest are on packages that the changed ones only use, and on items that this branch leaves as they were: `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/determinations`: `ndts44z8h`, `np71q4whx`; `slice/inquiry`: `n5pfr92cg`; `slice/public-read`: `nkj0kn8ec`; `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`; `slice/review-copies`: `nzp6r9we3`; `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/case-preparation`: `n6h98r47s`, `n1psj4xka`; `tool/case-checker`: `nht6agymd`; `slice/network`: `nhznt452y`; `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`; `substrate/datasets`: `ntrh36ef9`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
