# `slice/case-drafts`: report on the code

23 December 2026, branch `claude/s-case-drafts`. Written to the contract as merged, over the real packages below it; a composer stands in for `slice/case-preparation`, which has no code. How it is built is in the package's `CLAUDE.md`; why the contract is as it is, in `contracts/case-drafts.md`.

**Done.** Every item of the contract is bound: 25 ops, the kind of work, the kind of inbox item, both kinds of To-do, the consumer `review-copies`, the slot, and what preparation and signing take. Until the composer exists, a copy holds words alone. No table is made from others, so there is no `OwnerRebuild`.

## Contract changes

`slice/case-preparation`, `slice/case-signing` and `slice/projects` import this contract, for `CaseDrafts`, the slot's types and a draft's id and refusals. None names an item changed here but `MissingCheck`, by its comment; all three type-check.

| Item | Change | Why |
|---|---|---|
| `CaseDraftsStart`, `CoverReader` | `cover` new | a file's author may be credited by cover, and nothing gave it: a member's own facts leave it out |
| `exportReviewCopy`, `CoverAbsent` | refuses `cover_absent` | the roster may hold none |
| `startCaseDrafts` | the detail is `packageCode`, not `code` | one named `code` overwrites the refusal's own |
| `draftsResting` | new | `72kdx3`: a document can't be limited until each package says what rests on it |
| `READING_BOUNDS`, `ReadingsFull` | comments: 20 through one link, 100 on one draft | `intake/sources` counts by what an owner names now (V20) |
| `TextMalformed` | comment: a person's name, a reader's too, with a telephone number or street address is refused | items 399, 400; `contactFinder`, so `found/jurisdictions` is a dependency |
| `CopyNotDrawn`, `MissingCheck`, `Drafting`, `takeUpDrafting`, `LinkUnknown`, `StatementFacts` | comments | as built: undrawn stakes; framing judged here; flags follow the account; edited words; a counsel matter's links; a named draft with other words |

## Tests

**61 here:** 58 cases in workerd, 2 on what is declared, 1 on the shapes a model is told. *Old tests:* the 243 of `review`, `case-inputs` and `case-account`, triaged by title; I read part of `review`'s code and no test whole, and copied none, since they call the old wire. *Dropped:* approvals (item 36), declared-op fields, fixtures, words, batches, whole-second stamps, tables' text, splices into an unsigned document. *Proved anew here:* what `contracts/case-drafts-port.md` lists to carry over, and the tests it says the build owes, but for profiles that differ on a kind of demand, which the root's reader tells.

*Not tested:* `not_a_session`, which no op can meet since the door refuses first; a copy put back; a feed of more than 20,000 changes; the real composer.

## Notices taken (to close with the pull request)

`n1y52a9k3` `n3fqbtdsg` `n7zr8asth` `nbs78x0y6` `nf0fvv0cj` `nts2b2g6p` `nyjmsrjh0` (`slice/case-document`: the types here are taken from its own, and determinations and outcomes were in the contract already; the cover needed a reader, above), `n8ev9qc7d` (`72p2gr`) and `nfnwcybfc` (`n8zqgv`): nothing more to change.

## Decided here, each with its tradeoff

1. **The last instant of a link's last day is fixed as it is made,** so no later change of the team's zone revives one. *Against:* the day shown could then differ by hours.
2. **The digest of a secret goes as its link ends,** so a dead one is one that never was. *Against:* no act can bring one back.
3. **A link to a project that has become a counsel matter opens nothing** (`k8qf1p`). *Against:* its roster still shows it as live.
4. **A draft an owner named for an edition stands as published once that edition is,** though `draftWasPublished` never ran. *Against:* where the owner prepared the case again from no draft, the named one is closed all the same.
5. **The three feeds are read to their ends as each drawing begins,** and each copy keeps its own positions, so a change is told by its place and never by its time. *Against:* the first drawing in an old copy reads up to 20,000 changes of each; one with more could name a finding changed before the drawing.
6. **When a question's version is expunged, `stands` is asked too,** since the evidence may quote it.
7. **A composer that throws while saying whether evidence stands hides it, and the consumer keeps it;** only `false` clears.
8. **A composition that throws leaves the act done and answers `drawn: false`,** since the words are kept by then. *Against:* the defect is seen only as a copy not drawn.
9. **Framing is listed as missing by this package too,** under the checks' own code, once.
10. **A flag follows its sentence** where the account moves around it, so a flag read is of the account as it stands. *Against:* `openDraftings` gives a flag's places otherwise than as sent.
11. **A proposal taken up edited is stated as a proposal may be;** only the member's own words may be commentary or a reason. *Read:* the contract has both `stated_as_refused` and `framing_undeclared` for this act.
12. **A second acknowledgment by one reader of one statement is recorded and listed once.**
13. **A stake that a case dates by the day is stamped from the first moment of that day,** since a stamp takes an instant.
14. **Every statement names its project, and a litigation hold is asked of the project's id as a bundle** (`slice/action` answers for it, `OWED.md`).

**For the coordinator to tell Bob as done** (K1881, and refusals the canon does not state): the bounds on readers, now for each link and each draft; and that a person's name with a telephone number or a street address in it is refused.

## Questions

None is Bob's and none was raised. None on the canon.

## Left for others

- **`slice/case-preparation`, in its code:** `rests` holds what `stands` needs to judge without a call, the text of expunged questions included; `sees` answers `false` for what names nothing; cites are given for every sentence in order; `facts.chain` gives each finding's question, by which a change is told; `bar` and `stakes` are drawn or no file can be saved.
- **The composition root:** `cover` from the roster; `draftsResting` to `registerRestingReader`, with this package in `CaptureStart.resting`; `CASE_DRAFTS_ITEMS`, `DRAFTING_WORK`, `CASE_DRAFTS_READINGS`; the secret of a link in the address's fragment.
- **Screens:** the full dialog before a file is saved, then `told`; a hidden cite's `CiteKept` carried with its sentence.
- **`slice/network`:** a way to count weeks in which a project only drafted (`mdtadz`).
- `OWED.md` is brought up to date.
