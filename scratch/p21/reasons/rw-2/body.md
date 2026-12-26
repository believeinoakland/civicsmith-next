Four packages kept a member's reason that begins with a web address, though nothing there can cut it out later: `substrate/entities`, `contracts`, `norm-binding` and `judgments`. A paid or account-gated result's address, which can hold the words searched for, would then stay in the record for good. Such a reason is now refused (`pv4be6`; harvest map §6 item 769 (e)). One that merely contains an address is taken.

## What it does

- Each of the four packages reads a member's reason by one function, `memberReason`, which asks `beginsWithAddress` of `kernel/provenance`. The refusal is `text_malformed`; norm-binding and judgments name the field.
- **entities:** `withdrawAlias`, `withdrawRelation`, `withdrawIdentifier`, `reportWrongResolution`, and two reasons under other names: the justification of `declareRelation` and the basis of `testify`.
- **contracts:** `recordContract`, `withdrawSubcontract`. This flaw had no notice of its own.
- **norm-binding:** `recordAdoption`, `recordImposition`, `declareBenchmark`, `withdrawBinding`, `acceptNormsProposal`, `setAsideNormsProposal`. In what is proposed, a `why` or a relation's reason is refused where a member gives it (`proposeToNorms`, or a proposal taken up edited). The assistant's own words are taken, unchanged in an edit too.
- **judgments:** `registerProceeding`, `correctProceeding`.
- **`slice/contradiction`:** `concludeCandidate` reports a wrong subject to entities with the claim concluded as the reason, and drops the answer. With the new refusal, a claim that begins with a web address would have left the wrong subject unreported without a word. The report now names the question instead of such a claim. The contract says so, and so does the paper of `slice/contradiction-acts`, where the act goes in wave 9.
- `edge/words`: entities and contracts use the shared words `REASON_TEXT_MALFORMED`.

## How it was checked

- `pnpm check` of entities, contracts, norm-binding, judgments and `edge/words` after the builder's change: 164 tasks passed, none failed.
- `pnpm check` of norm-binding again after its proposals changed: 26 tasks passed, none failed.
- `origin/main` was merged in without conflict; no package was changed by both sides.
- `pnpm check` of `slice/contradiction` after its change, on the merged tree: 102 tasks passed, none failed. Its standing case of a wrong subject now concludes a claim that begins with an address. No case checks the reason given for an ordinary claim.
- A blind check read the first commit. Its findings led to the changes in norm-binding's proposals and in `slice/contradiction`. The worker who landed the branch read the first of these; the second, made at the landing, has had no second reader.
- The key lists agree with the canon. The other packages that use these are left to `ci`.

## Contract changes, and who must act

`canon merged --dry-run`: "The merge would raise no contract notice."

- `substrate/entities` `TextMalformed` (its comment): `slice/contradiction` had to act, and does so here. No other user must: each passes the refusal on, or shows it by its code.
- `substrate/contracts` `TextMalformed` (its comment): none.
- `substrate/norm-binding` `setAsideNormsProposal` (also refuses `TextMalformed`) and `proposeToNorms` (its comment): none. Their users show the refusal by its code, whose words name the cause already.
- `slice/contradiction` `concludeCandidate` (its comment): none. What it takes, answers and refuses is as before.

## Decisions, as the text of a §6 item

**What counts as a member's reason in entities, contracts, norm-binding and judgments** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). For item 769 (e). (1) The justification of a declared relation and the basis of a testimony are refused like a reason, since each is the only reason its act takes. *Tradeoff:* a member who names only a public page as how they know puts a word before it. (2) A proposal's `why`, and a relation's reason in it, are judged where a member gives them. The assistant's words are taken, unchanged in a member's edit too. *Tradeoff:* an address the assistant wrote there stays, labeled as the machine's. (3) Where a conflict is concluded as a difference of subject and the claim begins with a web address, the wrong subject is reported with words that name the question, not with a word put before the claim, which would keep the address where nothing can cut it. *Tradeoff:* whoever reads that report opens the question to see why.

Nothing to fold.

## What is left open

No question for Bob, and no known fault in what this branch changes. What is owed is in [`rw-2.md`](docs/engineering/slices/port/owed/rw-2.md): the same path of a member's own `why` stands open in `substrate/obligations`, which this branch doesn't change (`nm1cw6qp9`, raised by this unit, to be mended with `nrh3zb8ea`).

## Notices

- **Met, to be closed by this pull request:** `nwky52gwc`, `nrw7nje68`, `nkknwx6b0`.
- **Left open on the packages it changes:**
  - `substrate/entities`: `ndh5n0xm9` asks for a new read of an entity without a call's context; no read is touched.
  - `substrate/contracts`: `nmcvmvar9`, `nmr0mhkr9`, `nx9hg7m5v`, `nz5g6121f`, `npkdxnh9v`, on the rule for figures; no figure is touched, and whether contracts' own sums meet those rules wasn't judged here.
  - `slice/contradiction`: `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`, `nwaqt42ed` (figures), `n2atpcpzj` (the package's division), `n0febwv3y`, `n8r6sp0a0` (what a first act opens), `np4yqcjs2`, `necg8rna7` (an observation expunged). All wait for its division in wave 9; only the reason of one report changes here.
- **Left open on packages that these only use.** The branch changes none of them. `n16etbncm`, `n7gkjtvqd`, `n0495kr1t`, `n2kv4he5b`, `nnq934nwd`, `nrh3zb8ea`, `nm1cw6qp9`, `nttt31fzc` and `nyps14279` are the same cause, each in its own package's acts, which other work mends. The rest are on other matters:
  - `substrate/norms`: `n9b2p9a74`
  - `substrate/time`: `npj26shyn`, `n4ekap81t`
  - `substrate/organisations`: `n4abmhts1`
  - `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`, `nyps14279`
  - `slice/public-read`: `nkj0kn8ec`
  - `tool/case-checker`: `nht6agymd`
  - `intake/acquisition`: `n49q578sx`
  - `intake/file-safety`: `n3dq9nmbv`
  - `intake/gathering`: `nrwahawp8`
  - `intake/interpretation`: `n16etbncm`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`
  - `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`
  - `slice/determinations`: `np71q4whx`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`
  - `slice/export`: `n7gkjtvqd`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`
  - `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`
  - `slice/import`: `nwyam7e8z`
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`, `nd8ap6bdj`
  - `slice/network`: `nhznt452y`
  - `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`
  - `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`
  - `slice/review-copies`: `nzp6r9we3`
  - `substrate/analysis`: `n2wrjj1pq`, `nttt31fzc`
  - `substrate/datasets`: `n2kv4he5b`
  - `substrate/interest-checks`: `n0495kr1t`
  - `substrate/obligations`: `nrh3zb8ea`, `nm1cw6qp9`
  - `substrate/ties`: `nnq934nwd`
  - `slice/projects`: `njmekaycm`, `ndqwb1yt1`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
