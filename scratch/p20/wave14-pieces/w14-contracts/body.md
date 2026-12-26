The four papers of wave 14 ([`w14-action-contracts.md`](https://github.com/believeinoakland/civicsmith-next/blob/main/docs/engineering/slices/port/owed/w14-action-contracts.md), "In what order", 2) become contracts. `slice/action-keeping` is a new package with a contract alone. `slice/action`, `slice/litigation-holds` and `slice/action-dates` have their papers as their contracts. Every item is declared and none is bound; no package has code behind them. `edge/words` takes `Disclosure` and `OwedBy` from `slice/action-dates`. Sizes in bytes: 69,518; 56,516 (was 131,913); 45,357; 61,558.

**How it was checked.** Every item of another package that the four import or name in a comment was looked up on `main` by script and compared with what it said when the papers were written: none says otherwise than the papers rest on. Each reader the four offer was fitted by type against the slot it fills on `main`. `pnpm typecheck` passed whole, Biome on the changed folders, and `pnpm check packages/edge/words` once more after `main` was merged in. There are no tests of types: the old contract had none to move.

**Changed against the papers**
- `slice/action-keeping`: `OwnActsReader` and `SuccessId` from `slice/success-records`; the comment of `ownActsReader` names that package.
- `slice/action`: `SuccessUnknown` from there, and `successes: Successes` in `ActionStart`.
- `expungeFromAction` and `expungeFromHolds`: the act's own reason is `text_malformed` where it begins with a web address.
- `edge/words`: words for `day_not_of_law`, which `slice/filings` may pass on.

**Contract changes: who must act.** Nobody (`canon merged --dry-run`: no notice). `slice/filings`, `slice/plans` and `slice/escalation` take each item from where it stands since #826, and weren't opened. The unit's page has the lines.

**For harvest map §6**

> **The four contracts of the family of actions are in their places** (26 December 2026, a session, under Bob's delegation, items 208 and 243). `slice/action-keeping` is a package with a contract alone, and `slice/action`, `slice/litigation-holds` and `slice/action-dates` have their papers as their contracts; `slice/action` goes from 132 KB to 57. (1) A member's reason for expunging, in `expungeFromAction` and `expungeFromHolds`, is refused as `text_malformed` where it begins with a web address, since nothing can cut it later (`pv4be6`, items 769 (e) and 790). *Read by the session:* every other text of a member's in the four can go by those two acts, why a hold was placed or released among them, and is taken as it is. *Tradeoff:* a word before the link. (2) `slice/action` is given the handle of `slice/success-records` at its start, since an action may rest on a success record and that is judged in the transaction that writes. *Tradeoff:* it starts after that package. (3) The words of whose finding another team's is, and of whose a date is, stand under `slice/action-dates` in `edge/words`; the other words come with each package's code. *Tradeoff:* none that a member meets.

**Notices met:** `n4gx8yyyv`, `n61jez5a2`, `ns0b56ay7`, `nxh8f5q1m`: the fold that divided the canon's entries among the four; the key lists follow it, and nothing else is asked.

**Left open**
- `slice/litigation-holds` names `pressureOf` of `slice/docket` in a comment; it comes with the docket's own contract. No type rests on it.
- On `slice/action`, for the code of the piece the unit's page names with each; the contracts say already what each asks: `nzpr2d8jd`, `ndrs78cyg`, `nk3xv3mer`, `n5w9a03y0`, `nn8yq0343`, `nrc1mh7ag`, `n90awym4h`, `n0kawkytq`, `nmqkbtvdv`, `nneeqyyyj`, `na19nd85d`, `n6bf59vwn`, `nbce22kt2`.
- On packages this branch only uses, or that `edge/words` only names, none of which it opens:
  - for their own code, which is still to be written: `slice/determinations` (`np71q4whx`), `slice/projects` (`nkdx0yz21`), `slice/case-preparation` (`n6h98r47s`, `n1psj4xka`), `slice/filings` (`nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`);
  - for jobs that hold them: `slice/docket` (`nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`), `slice/registers` (`n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`), `slice/contradiction` (`njjmwtr9r`), `slice/inquiry` (`nt8wx8g3m`), `substrate/datasets` (`ntrh36ef9`), `slice/public-read` (`nkj0kn8ec`), `slice/network` (`nhznt452y`);
  - Bob's word on home addresses and telephone numbers (item 756), of which nothing here speaks: `slice/case-facts` (`nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`), `tool/case-checker` (`nht6agymd`), `slice/case-judging` (`n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`), `slice/publication` (`nh4r66rgp`, `nn0bvdwv0`), `slice/review-copies` (`nzp6r9we3`).

**Known faults:** none in what this changes. **Questions for Bob:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
