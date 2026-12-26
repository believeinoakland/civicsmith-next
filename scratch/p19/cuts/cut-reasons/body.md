A reason that a member gives for an act on a document, and that nothing could cut later, is refused where it begins with a web address: the address of a paid result can hold the words searched for. By Bob's answer to `q7mcpz6dz` ("As recommended.", option 3; harvest map §6 items 706 and 769 (e)), on `pv4be6`. A word put before the address is enough.

- **`slice/content`.** `openObservation`, `expungeObservation`, `withdrawObservation` and `withdrawAttestation` refuse such a reason with `words_malformed`.
- **`substrate/norms`.** `releaseNorm`, which opens a restricted norm to the team, refuses it with `text_malformed` and names the field.
- **`edge/words`.** What a member reads of either refusal says so, and what to do: say why before giving the address.

With `intake/capture`, `intake/review`, `intake/withholding` and `slice/registers`, which refused already, that is every package that gives `kernel/record` a reason in a member's own words today. The record itself doesn't change: such reasons never reach it, so nothing is left to cut there.

What is owed: [`cut-reasons.md`](docs/engineering/slices/port/owed/cut-reasons.md).

## How it was checked

- `pnpm check` of `slice/content`, `substrate/norms` and `edge/words`. New: one case in each of the first two, by the act, with an assertion more in the case of a withdrawn attestation; each also shows that a reason which only contains an address passes, for an opening and for a release. One test case was wrapped anew by the formatter afterwards, and not run again.
- `origin/main` merged in (746 in it), without a conflict; `pnpm check` of `edge/words`, which both sides changed, passes after it. `canon package-keys --check` passes. `ci` runs the rest.
- 739 changes other lines of `edge/words`' `refusals.ts`; tried together, the two merge without a conflict.

## Contract changes, and who must act

Comments and citations of `pv4be6` alone; no signature and no code of refusal is new. The merge raises no contract notice.

- `slice/content`: `openObservation`, `expungeObservation`, `withdrawObservation`, `withdrawAttestation`. Nobody must act: `words_malformed` was among their refusals already.
- `substrate/norms`: `releaseNorm`, `TextMalformed` (its comment names the new cause, which only a release has). Nobody must act: `substrate/policies` passes the refusal on as it is.

## Technical decisions, as the text of a harvest map §6 item

**Where a reason that begins with a web address is refused, once every package that gives the record one is counted** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). In `slice/content`, `substrate/norms` and `edge/words`, for items 706 and 769 (e). (1) *Reading* of `pv4be6`: the withdrawal of an attestation or an observation counts too, though `slice/content` keeps its reason itself and not the record, since nothing can cut it there either. (2) *Reading*: the entry speaks of an act on a document or a register, and a norm is neither. So declaring a norm, and stating or withdrawing a fact of one, still take words that begin with an address; `releaseNorm` refuses, because the record keeps its reason for good. *Tradeoff:* two rules in one package, by where the words are kept. (3) No new code: `words_malformed` and `text_malformed` carry it. *Tradeoff:* one sentence names several causes, and is also read where an account's own words are malformed, for which an address is no fault; it therefore says "or is a reason that begins with a web address". (4) Each act's own comment says the refusal and cites `pv4be6`. *Tradeoff:* some 90 bytes of the contract for each; without it, a change of the entry would not lead to the promise. Nothing to fold.

## Left open

- For `slice/reevaluation`, not built yet: `settleFlag` and `settleHeldFlag` take the id of a re-evaluation, which the record keeps, and never a member's words. The page of what is owed says so; nobody calls either today.

No fault that this branch makes or leaves in what it changes is known. Raised for Bob: nothing.

## Notices

**Met here, to be closed by this pull request**
- `kernel/record`: `n0bhe129h` (`changeState`). By Bob's answer such reasons are refused and not cut: in `slice/content` and `substrate/norms` here, and in `intake/capture`, `intake/review`, `intake/withholding` and `slice/registers` before. The other callers give fixed words, and nobody calls `annotate` or `addressAnnotation`. Nothing is left to cut.

**Landed past (item 533)**
- `intake/interpretation`: `n1mf0zwtj`, `n16etbncm`. The same rule, in that package's own acts, which this branch doesn't change; 739 holds that package.
- `slice/registers`: `nz270fskv`. The address of a source document that stays on its rows, not a reason.
- `slice/contradiction`: `np4yqcjs2`. What that package keeps of an expunged observation; this branch changes only which reason `expungeObservation` takes.
- All of them, those three packages' included, are on packages that this branch only uses, and of whose code it changes none; the flaws are of their own acts, and the changed requirements are theirs to meet: `intake/file-safety`: `n3dq9nmbv`; `intake/review`: `nnkdsm40d`, `nxg0s1r7p`; `kernel/provenance`: `nzc2vycb5`; `kernel/store`: `nf9cbt57t`, `nt62w7ha6`, `n49dbpe5f`; `intake/gathering`: `nrwahawp8`; `slice/public-read`: `nkj0kn8ec`; `tool/case-checker`: `nht6agymd`; `intake/interpretation`: `n1mf0zwtj`, `n16etbncm`; `intake/source-parts`: `nwyrwq1dw`; `intake/sources`: `nkrpg6nww`; `slice/action`: `nrc1mh7ag`, `nneeqyyyj`; `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`; `slice/determinations`: `np71q4whx`; `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/export`: `n0pt3bqa0`, `n2be8pv96`, `nk66nvtqq`; `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`, `nexvbzeb9`; `slice/import`: `nwyam7e8z`; `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`; `slice/network`: `nhznt452y`; `slice/standing-acts`: `nmdg8vjsh`; `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`; `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`; `slice/restore`: `n4geg7zeb`, `nq0kfnq5y`, `nbvwbmnzw`; `slice/review-copies`: `nzp6r9we3`; `substrate/analysis`: `n2wrjj1pq`; `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`; `substrate/people`: `nqw6n8g1n`; `slice/projects`: `njmekaycm`, `ndqwb1yt1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
