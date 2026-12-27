An owner signs the case they prepared, once, with their own key in their own session, and the edition is published as soon as its files are carried. `slice/case-signing` has its code, by its contract on paper (`docs/engineering/slices/port/owed/six-case-signing-contracts.md`), and is started in `app/plane`. What is owed is in `docs/engineering/slices/port/owed/six-case-signing.md`.

### What it does
- `whatToSign` says what the key will sign, or what stands in the way; `signCase` takes the signatures; `goOnPublishing` goes on with it. The whole case is checked again right before it becomes public. Nothing else in the program calls `publishEdition`.
- The case's files are carried under a claim, and a file that the store lost is carried anew. `case-publishing` ends what is over its 24 hours and does what follows an edition.
- `signings`, `askToSign`, and their To-dos. `judgeThinking` and `thinkingJudged`: what of a hidden project's thinking would tell of a source is held back.
- A reference to a question that isn't published is linked once that question is. It fills `registerOpened` of `slice/project-stances`.
- What a case withholds the source of is known again by a mark keyed by a secret of the project's, never by a plain digest (`qx9bnd`, item 925). The secret goes with the marks, for administrators alone (item 936).
- `whatToSign` tells the requests for comment still open (`openRequestsFor` of `slice/action-dates`).
- `edge/words` has the words of its acts, items, refusals, facts and codes.

### How it was checked
Its tests run over the real `slice/case-evidence`, `slice/case-checks`, `slice/case-preparation` and `slice/projects`: a case is prepared, signed and published in them by the acts a member makes. The blind check found seven things, all mended; nobody but their writer has read those mends, nor the keyed marks, which came later. That a stopped signing keeps no digest of its text was read by a second session, which found nothing wrong in the code. After main was merged in: `pnpm check` passed on `app/plane`, `edge/words` and `slice/case-signing`, the last mended for what `slice/case-checks` changed (a publishing check that couldn't be made is told as no refusal). It passed again on the three after `main` at pull request 966 and the branch of pull request 965 were merged in, and on `slice/case-checks` and `slice/case-evidence`, where the two met. `ci` runs the rest.

Not tried: a link to a divided question itself, and `preparedWithheld` answering `withheld: null`, since the real packages can't bring them about here; that a void no act wrote is found at the hourly firing (read in the code); an upload whose row is already gone.

### Contract changes
Must act: none, for each; `canon merged --dry-run` raises no notice.
- `slice/case-signing`: the paper's contract is now the package's. No package on `main` uses an item of it. Beside the paper: `CASE_SIGNING_PACKAGE` says that why a signing was stopped travels for administrators only; an asking (`askToSign`) whose draft is set aside is told to nobody and stands again when the draft is taken up, where the paper ended it for good; the words of `PUBLISHING_TRIED_HOURS`; and `CASE_SIGNING_PACKAGE` and the rule "by what a document is named" say that marks are kept, and no digest.
- `edge/words` `refusalWords`: a fact's code is looked for first in its owner's vocabulary named as the fact is (`case-checks.want`).

### Technical decisions, as the text of a harvest map section 6 item
**How a case is signed and carried: `slice/case-signing`** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) A call carries files for 10 minutes at most, under a claim of 15. *Tradeoff:* over a slow store a large case takes one more call, with the password. (2) A lost file is carried anew in the same call, twice at most, below 45,000 requests. *Tradeoff:* each round finds one lost file, so where more are lost the next call goes on. (3) The last day an unnamed source's material came in is the latest by which `hour_told` judges. *Tradeoff:* a time may be told by its day where it need not be. (4) A thing is judged at its bundle's version. *Tradeoff:* a question only cited to is judged again. (5) A held reference links to the edition in which the other question first came out, so a repeated run links alike. *Tradeoff:* a reader may come first to an edition that has later ones, which it says itself. (6) *Reading:* an asking to sign follows its draft as it stands now, since `slice/case-drafts` doesn't say what it was between two looks. *Tradeoff:* it may stand again long after it was asked. (7) What was published before what follows was noted is found by `case-publishing` within the hour. *Tradeoff:* a call cut off in that instant leaves the prepared case open that long, though its edition reads as public. (8) The digest of a case's whole text goes as its signing is stopped, and goes into no mark a member is shown, since that text quotes documents that may be expunged later. *Tradeoff:* a stopped signing tells which text it was over only by its prepared case.

### Left open
- Known faults of this unit: none. Questions for Bob: none.

### Notices
Met here: `nczn60sdx`, `nfkf51p9g`, `n83t174zr`, `ndjefycm8`, `nnkqn7m54`, `n9wn4akjs`, `ntnnz63wk`, `n3ktxn40b`.

Landed past (`canon notices --below`), none of which speaks of what this branch changes:
@@LIST@@

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeJEABVR49faWuQ39m
