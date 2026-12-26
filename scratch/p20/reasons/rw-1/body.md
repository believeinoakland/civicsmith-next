Nothing kept a paid or account-gated result's address out of the reasons that members give in `substrate/time`, `substrate/calendar`, `substrate/organisations` and `substrate/people`, and no act there can cut it out later. Such a reason is now refused where it begins with a web address (`pv4be6`; harvest map §6 items 769 (e) and 790). One that merely contains an address is taken.

## What it does

- Each of the four packages reads a member's reason by one function, `memberReason` in its `src/shapes.ts`, which asks `beginsWithAddress` of `kernel/provenance`. The refusal is `text_malformed`; organisations and people name the field.
- **time:** `chooseGoverning`, `correctParticipant`, `mergeEvents`, `splitEvent`, `withdrawEventRelation`, `aliasAct`, `setAsideTimeProposal`.
- **calendar:** `placeInStage`, `takeOutOfStage`, `dischargeStage`, `decideQuestion`, `withdrawRecurrence`, the statement of a definition's basis (`declareProgression`), how a local fact was checked (`actOnLocalFact`).
- **organisations:** `withdrawLine`, `setAsideOrganisationsProposal`, a declared tie's note (`declareTie`).
- **people:** `withdrawIdentityClaim`, `withdrawPersonFact`, an identity claim's note and the member's word it rests on (`claimIdentity`), the evidence of a source's link to a person (`linkSourceToPerson`).
- `edge/words` has one pair of words for the four, `REASON_TEXT_MALFORMED`.
- The comment of `SourceLineRow` says what `system`, `identifier` and `key` are, as `importSourceLines` takes them.

## How it was checked

- `pnpm check` of time, calendar, organisations and people after their last code change: 34 tasks passed, none failed. Refusals are added to the standing cases, not for each act by itself; the proposals set aside in time and organisations carry a long reason with emoji that must still be taken.
- `origin/main` was then merged in without conflict. `edge/words`, the one package both sides changed, was checked again and passes.
- The key lists agree with the canon. The screens weren't type-checked here by themselves; `ci` does that.

## Contract changes, and who must act

`canon merged --dry-run`: "The merge would raise no contract notice."

- `substrate/time` `TextMalformed` (its comment), `setAsideTimeProposal` (also refuses `TextMalformed`): none must act. Whoever shows or passes on the refusal does so by its code.
- `substrate/organisations` `TextMalformed` (its comment), `setAsideOrganisationsProposal` (also refuses `TextMalformed`): none, as above. `substrate/interest-checks`, which takes the type, has its own notice, `n0495kr1t`.
- `substrate/organisations` `SourceLineRow` (its comment alone): none.
- `substrate/calendar` `declareProgression` (also refuses `TextMalformed`): none. No user judges its refusals, and the screen shows them by their code.

## Decisions, as the text of a §6 item

**What counts as a member's reason in time, calendar, organisations and people** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). For items 769 (e) and 790. (1) A reason is what an act calls so, and also the words that a screen gives as the act's own reason under another name: the statement of a definition's basis, how a local fact was checked, a declared tie's note, an identity claim's note and member's word, and the evidence of a source's link to a person. All are refused where they begin with a web address. *Tradeoff:* a word before the link in more places. (2) What a fact rests on, or its content, is no act's reason, and is taken as before: the testimony to a line or an event, titles and labels, a stated place, a vote, a person fact's value and a dated fact's method. *Tradeoff:* a member may still begin one of these with an address. (3) `declareProgression` answers `text_malformed` for an address, and `basis_missing` still for a blank statement. *Tradeoff:* one more code on the act, for the true cause. (4) Of a proposal set aside, `parseSettingAside` of `kernel/work` judges the length and the act asks about the address alone, so no reason taken before is refused for its length. *Tradeoff:* two places judge one reason.

Nothing to fold.

## What is left open

No question for Bob, and no known fault in what this branch changes. Nothing else is owed: [`rw-1.md`](docs/engineering/slices/port/owed/rw-1.md).

## Notices

- **Met, to be closed by this pull request:** `nr029gaa8`, `nheebkqav`, `nrc18v947`, `n05pwe6th`, `nd4abbn9w`.
- **Left open on the packages it changes:** `ncev018xk`, `nzrbapjx5`, `nps1w313k` and `nbtmsvdsn` (`nj9e72`, on figures: this branch touches no figure); `npj26shyn` and `n4abmhts1` (an import that is stopped before its answer is kept: no import's behaviour is touched, and the two are to be mended alike); `n4ekap81t` (the documents behind an event: a new read across several packages, not touched).
- **Left open on the same cause in packages that other work mends:** `n16etbncm`, `n0495kr1t`, `n2kv4he5b`, `nwky52gwc`, `nkknwx6b0`, `nyps14279`, `nrw7nje68`, `nrh3zb8ea`, `nttt31fzc`, `nnq934nwd`, and `n7gkjtvqd` (`pv4be6` itself, on `slice/export`). Each is about its own package's acts.
- **Left open on packages that `edge/words` only uses.** The branch changes none of them, and in `edge/words` only the words of one refusal of its own four packages:
  - `slice/public-read`: `nkj0kn8ec`
  - `tool/case-checker`: `nht6agymd`
  - `intake/acquisition`: `n49q578sx`
  - `intake/file-safety`: `n3dq9nmbv`
  - `intake/gathering`: `nrwahawp8`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`
  - `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`
  - `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`
  - `slice/determinations`: `np71q4whx`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`
  - `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`
  - `slice/import`: `nwyam7e8z`
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`, `nd8ap6bdj`
  - `slice/network`: `nhznt452y`
  - `slice/standing-acts`: `nq6s102pm`
  - `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`
  - `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`
  - `slice/review-copies`: `nzp6r9we3`
  - `substrate/analysis`: `n2wrjj1pq`, `n7gpqaq3p`
  - `substrate/datasets`: `ng187tmv8`
  - `substrate/entities`: `ndh5n0xm9`
  - `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`
  - `substrate/ties`: `nf6my22qp`
  - `slice/projects`: `njmekaycm`, `ndqwb1yt1`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
