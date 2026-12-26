`substrate/obligations` is cut in two: what an obligation says, and how one that comes due is told, now stand beneath it in `substrate/obligation-forms`. It was to be cut when something had to be added there (Bob on `qfs76g4mf`, 25 December 2026, "As recommended."; harvest map §6 item 770 (b)), and something had: a member's reason that begins with a web address was kept where nothing can cut it later (`pv4be6`; item 769 (e)). Such a reason is now refused, and one that merely contains an address is taken.

## What it does

- **`substrate/obligation-forms`** (new) holds 32 items of the contract of `substrate/obligations`, and nine new ones that only `substrate/obligations` calls. `substrate/obligations` passes the 32 on by name, so no user changes an import. What judges an obligation against the record stays in `substrate/obligations`. The contracts are 77,670 and about 32,300 bytes.
- **Reasons beside an obligation** that begin with a web address are refused (`text_malformed`): revising and withdrawing an obligation, matching an occurrence, linking a use of a power, setting a proposal aside, a member's own proposal, and taking one up where the member wrote anew why it is proposed.
- **Reasons within an obligation**, why its source or its due date is a dependency's, are refused alike in declaring, in revising, in a member's own proposal and in an uptake where the member wrote them anew. What the version before or the proposal already says in the same words stands.
- `edge/words` uses the one pair of words that stood there, `REASON_TEXT_MALFORMED`. No word and no key of a word moved.
- `docs/engineering/slices/port/owed/cut-obligations.md`: what the records job still has to change in the pages of the splits.

## How it was checked

- `pnpm check` of the two packages passed after the last change of behaviour (37 tasks, none failed). After it only a comment was wrapped anew.
- `edge/words`, the names test of `app/plane` and `pnpm typecheck` of the whole passed before the last changes of code, which were inside the two packages. `ci` runs the rest.
- A script found each of the 150 items in exactly one of the two contracts, word for word, but for the comments that the cut or the mend changed.
- Another worker read the unit blind. Its findings are mended, or rejected with a reason under the decisions below. The mends had no second blind reading; the one that adds behaviour is the refusal of reasons within an obligation's fields, which has a case of its own.
- The branch holds all of `main` as it stood when this was opened. The key lists agree with the canon, which already has the entry of the new package (`2c0b51`).

## Contract changes, and who must act

Nobody must act. `canon merged --dry-run`: "The merge would raise no contract notice."

- `substrate/obligations` `setAsideObligationsProposal`, `proposeToObligations`: may also refuse with `text_malformed`. No other package calls either.
- `substrate/obligations` `declareObligation`, `reviseObligation`, `acceptObligationsProposal`: refuse an address as a dependency's reason, and the last two as the act's own reason or a rewritten `why`, by the `text_malformed` they had. The comments of the last two say so.
- `substrate/obligations` `withdrawObligation`, `matchOccurrence`, `linkUse`: refuse such a reason by the code they had.
- `substrate/obligations` `TextMalformed`, `bindingReader`: their comments.
- The 32 items passed on from `substrate/obligation-forms`: the same names and types.

## Decisions, as the text of a §6 item

**`substrate/obligations` cut in two, and a member's reason there** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). For items 769 (e) and 770 (b). (1) The nine new items stand in one last section of the forms' contract, and nobody passes them on. (2) The words of the lists stay under `obligations` in `edge/words`, though the drawing put them under the forms, since a word that moves takes a new key and `ui/subjects` holds some. *Tradeoff:* they stand under the package above the one that declares the lists. (3) Small helpers, and the limit of 500, are written in both packages (item 595), and the keys of the fields too, held to the type by the compiler in each. *Tradeoff:* a few lines twice, for no contract items with one user. (4) A reason that the assistant wrote isn't judged for an address, and stays the assistant's where a member takes it up unchanged, as in `substrate/norm-binding`. *Tradeoff:* one that begins with an address then stands in the record, said to be the proposer's. (5) A practice's statement, an act's words and a clause's naming are no reasons, and are taken as before. (6) `kernel/work` judges the length of the reason for setting a proposal aside, and the act asks about the address alone, so no reason taken before is refused for its length.

Nothing to fold.

## What is left open

No question for Bob, and no known fault in what this branch changes. The pages `splits/obligations.md`, `splits/README.md` and `splits/ORDER.md` still say that the cut waits; the records job changes them.

## Notices

- **Met, to be closed by this pull request** (all of `substrate/obligations`): `nrh3zb8ea` and `nm1cw6qp9`, mended here; `n6mw5wwy0` (`k7jj2s` reworded), which asks nothing but this cut; `n6x31f2qa` (`nj9e72` reworded, on figures), which asks nothing of this code.
- **Read and landed past, though it names this package:** `n4ekap81t` (`substrate/time`), the documents behind an event, an obligation, a norm or an account. It asks a new read of four packages together, and this branch changes no read.
- **Left open on the same cause, each about its own package's acts:** `n16etbncm`, `n0495kr1t`, `n2kv4he5b`, `nwky52gwc`, `nkknwx6b0`, `nyps14279`, `nrw7nje68`, `nttt31fzc`, `nnq934nwd`, and `n7gkjtvqd` (`pv4be6` itself, on `slice/export`).
- **Left open on packages that `app/plane` and `edge/words` only use.** The branch changes none of them; in those two it changes only lists, manifests and the words of one refusal of `substrate/obligations`:
  - `substrate/entities`: `ndh5n0xm9`
  - `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`
  - `substrate/norms`: `n9b2p9a74`
  - `substrate/organisations`: `n4abmhts1`
  - `substrate/time`: `npj26shyn`
  - `found/jurisdictions`: `nmvd3eyt2`
  - `slice/public-read`: `nkj0kn8ec`
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`, `nd8ap6bdj`
  - `intake/acquisition`: `n49q578sx`
  - `intake/file-safety`: `n3dq9nmbv`
  - `intake/gathering`: `nrwahawp8`
  - `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`
  - `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`
  - `slice/import`: `nwyam7e8z`
  - `slice/network`: `nhznt452y`
  - `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`
  - `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`
  - `slice/review-copies`: `nzp6r9we3`
  - `substrate/analysis`: `n2wrjj1pq`
  - `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`
  - `tool/case-checker`: `nht6agymd`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`
  - `slice/determinations`: `np71q4whx`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`
  - `slice/projects`: `njmekaycm`, `ndqwb1yt1`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
