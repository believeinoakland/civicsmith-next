A register of campaign finance that a member names at the federal commission's site now carries the notice of the federal law's limit on its use, whatever they call it (`p454x5`). Until now `app/plane` answered no limits.

## What it does

- **`found/jurisdictions`:** a profile has a section `public_registers`, with `limits` (`{limit, law, words, hosts, headings, basis}`) and `words` (`{word, is, basis}`), and `publicRegisters(view)` reads both.
- **The federal limit** stands in the profile of Oakland and Alameda County, where the federal law's facts are: 52 U.S.C. 30111(a)(4) and 11 CFR 104.15. A register is known to be under it by the host `fec.gov`, or by four headings that the Commission's downloaded files of contributions have together. The notice quotes the statute, and doesn't say that the data may not be shown.
- **A limit that profiles state differently is never lost.** Each citation and wording is told, and the hosts are joined.
- **`app/plane`** gives the registers the limits of the team's profiles. No profile lists a register yet.

## How it was checked

- A blind checker found five points and all were mended. The mend (e8ca0929a) came after that check; the landing worker read it and found nothing wrong.
- `pnpm check` passed for `found/jurisdictions` after the mend, and for `edge/words` after main was merged in, since both sides changed it. `app/plane` passed whole before the mend, which changed none of its files but did give its profile headings; `ci` runs it.
- New cases: a register named at `www.fec.gov` through the whole program, and one at another host that gets no limit; profiles that agree and differ; malformed limits and words.
- Sources read on 25 December 2026: uscode.house.gov, govinfo.gov, and the Commission's own program (`fecgov/openFEC`, at a fixed commit) for the headings.

## Contract changes

`found/jurisdictions`, additions alone: `RegisterUseLimit`, `RegisterFileWord`, `publicRegisters`, and the code `public_registers` in `ConflictCode`. Must act: nobody. `canon merged --dry-run` says that the merge raises no contract notice.

## Decisions, as the text of a harvest map §6 item

> **The federal limit on campaign finance data, and the words of registers' file names, stand in the profiles** (a session, under Bob's delegation, items 208 and 243; 25 December 2026). By `p454x5` a row from the federal register carries a notice of the law's limit. (a) The limit is an entry of a profile's `public_registers`, known by its hosts or by headings that a file has together, and rests on a dated reading. (b) Profiles that state one limit differently are all told: citations, wordings and hosts are joined, and the limit stands once for each different set of headings. Reading of `0qst79`: these are lists, which are joined, and not one value to withhold. The tradeoff: a reader may meet two wordings of one law, which is longer, but choosing between profiles or dropping the notice would be worse. (c) Four headings tell a file of contributions kept at another address. The tradeoff: a copy that dropped other columns is still known, and one that dropped any of the four isn't. (d) What a word of a file's name says is one value, so profiles that differ on it have it withheld and reported. Whoever writes a profile answers for its words: a check in code would need a list of words there, which `kgbb6h` forbids.

## Left open

- **The registers themselves** aren't in the profiles yet (`OWED.md`, the row of `found/jurisdictions`).
- **A copy of one of the Commission's bulk files kept at another address** carries the notice only where the member who names it states the limit. Those files have their headings in a file apart, on `www.fec.gov`, which a session can't reach. Judged by the contracts this is missing data and not a fault: `slice/registers` promises the limit for the hosts and headings that the profiles give, and `found/jurisdictions` promises what the profiles state. To close it, `www.fec.gov` must be allowed in the environment, or somebody gives `indiv_header_file.csv`. It is in `OWED.md`.
- In the landing of the registers family, `listed` gives the words too (`docs/engineering/slices/port/owed/sp-5.md`).

Known faults: none. Questions for Bob: none.

## Open notices it lands past

`canon notices --below` for the three packages names 110 open notices, none on a package changed here, and none about `p454x5`, a limit on use or `found/jurisdictions`. All are on packages that `app/plane` and `edge/words` only use, and this branch changes neither those packages nor how they are used, but for the limits it gives `slice/registers`. The notices on that package are about expunging, reading, searching and dating files and how refusals are told, which wave 9 mends, and not about limits.

- `slice/public-read`: nkj0kn8ec
- `slice/inquiry`: nwzbapbnm, nwn652cc4, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, np5jffa8d, nafkzvvdn, nwcd1neqz
- `intake/acquisition`: n49q578sx
- `intake/file-safety`: n3dq9nmbv
- `intake/gathering`: nrwahawp8
- `intake/interpretation`: n16etbncm
- `slice/contradiction`: n0febwv3y, np4yqcjs2, n8r6sp0a0, n0fcppb25, nc85fdcgd, nqn2wz9ev, n3qjgaqkj, nmvekp1jh, nvp06gxkf
- `slice/docket`: nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep, nwmx1y059, nftkqxdkn
- `slice/following`: n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, nm7bt8c7x, ncayvgnvg, n3kk52dev, nexvbzeb9
- `slice/import`: nwyam7e8z
- `slice/network`: nhznt452y
- `slice/operations`: nhwrm78za
- `slice/publication`: nh4r66rgp, nn0bvdwv0
- `slice/registers`: n5xgxk5p4, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv, nkd028mj3, ns51gq5c6, ncfd20abg
- `slice/review-copies`: nzp6r9we3
- `slice/standing-acts`: nmdg8vjsh
- `slice/sweeps`: nbpxgks5x
- `substrate/analysis`: n2wrjj1pq, nttt31fzc, n7gpqaq3p
- `substrate/calendar`: nheebkqav
- `substrate/datasets`: n2kv4he5b
- `substrate/entities`: nwky52gwc
- `substrate/interest-checks`: n0495kr1t
- `substrate/judgments`: nkknwx6b0
- `substrate/money`: nzc6x7mf5, n14t40wmy, n1t7s6dg0, n30564cdd, nge3j8k0e, nk8rfxazz, nyps14279
- `substrate/norm-binding`: nrw7nje68
- `substrate/obligations`: nrh3zb8ea
- `substrate/organisations`: nrc18v947, nd4abbn9w
- `substrate/people`: n05pwe6th
- `substrate/ties`: nf6my22qp, nnq934nwd
- `substrate/time`: nr029gaa8
- `slice/case-facts`: nk9v8h8fs, nkbsefffz, ns23mdbj0, nwygsmhfd
- `tool/case-checker`: nht6agymd
- `slice/action`: nrc1mh7ag, nneeqyyyj
- `slice/case-judging`: n7aqs4ssz, n8jb54py3, ng7bjf55w, nhvjbqsyj
- `slice/determinations`: np71q4whx
- `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, n5vtqatjy, n04wdshqh, nt6ptzn01, n0eydwcsg, ntgfk1rjj
- `slice/projects`: njmekaycm, ndqwb1yt1

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
