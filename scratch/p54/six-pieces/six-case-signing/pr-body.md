An owner signs the case they prepared, once, with their own key in their own session, and the edition is published as soon as its files are carried. `slice/case-signing` has its code, by its contract on paper (`docs/engineering/slices/port/owed/six-case-signing-contracts.md`), and is started in `app/plane`. What is owed is in `docs/engineering/slices/port/owed/six-case-signing.md`.

### What it does
- `whatToSign` says what the key will sign, or what stands in the way; `signCase` takes the signatures; `goOnPublishing` goes on with it. The whole case is checked again right before it becomes public. Nothing else in the program calls `publishEdition`.
- The case's files are carried under a claim, and a file that the store lost is carried anew. `case-publishing` ends what is over its 24 hours and does what follows an edition.
- `signings`, `askToSign`, and their To-dos; and `askedToSign`, by which a screen says whether an owner is asked already, by whom and since when (`n9v8ndzfs`, raised by `ui/case`). `judgeThinking` and `thinkingJudged`: what of a hidden project's thinking would tell of a source is held back.
- A reference to a question that isn't published is linked once that question is. It fills `registerOpened` of `slice/project-stances`.
- What a case withholds the source of is known again by a mark keyed by a secret of the project's, never by a plain digest (`qx9bnd`, item 925). The secret goes with the marks, for administrators alone (item 936).
- `whatToSign` tells the requests for comment still open (`openRequestsFor` of `slice/action-dates`).
- `edge/words` has the words of its acts, items, refusals, facts and codes.

### How it was checked
Its tests run over the real `slice/case-evidence`, `slice/case-checks`, `slice/case-preparation` and `slice/projects`: a case is prepared, signed and published in them by the acts a member makes. `main` is merged in up to pull request 986; `slice/case-checks` and `slice/case-evidence` stand here as on `main`. After the last change `pnpm check` passed on `slice/case-signing`, `app/plane` and `edge/words`. `ci` runs the rest.

The first blind check found seven things, all mended. A second one, of the code joined with `main`, found five more, mended in one commit:
1. *Serious.* A thing of the project's thinking that was judged to tell of a source, and cleared later over another case or in other words, was still published by a case prepared before, for good. Any such judgment since a case was prepared now has it prepared again, whatever was judged after. A test shows it, and failed before the mend.
2. A file on its way out of the public store was told as "can't be told". `whatToSign` now names it among what stands in the way, and `signCase` names it in its refusal. Tested.
3. A project's id, written like the record's, could never be judged. It can now, and so can the id of an action's date, which had the same fault. The first is tested.
4. A check that could not be made was told as one that failed. Tested.
5. One signing that throws held up all others of `case-publishing`. It no longer does; tested, and failed before the mend. The same is mended in `held-references`, between projects, by reading alone.

### What no test tries
What this package publishes can't be taken back, so this is what rests on reading alone.

*In the last turn, and while files are carried*
- An edition of the project that withholds another source, or a judgment that something tells of a source, coming in the last turn itself, after the edition was made ready.
- A sold standard declared, or the cover of a home address or telephone number changed, while files are carried.
- A document expunged while a signing is live.
- A file being destroyed while its case is being published (before signing it is tried).
- A deletion that bars a case, brought about by a real entry of the docket: only what is told of one is tried, over faults written by hand.
- Two calls that go on with one signing at once, where one holds the claim; and a claim outlived by its holder.
- The same file in the live signings of two cases.

*Signatures*
- A signature the runtime could not judge (`not_judged`), and one that is simply wrong (`signature_refused`).
- A security key, and one confirmation over all statements together (`stateTogether`): the tests sign each statement with a software key.
- Two devices that give different signatures for one `SigningRef`; only signatures with a part left out are tried.

*Limits*
- 2 GiB, 5,000 files, 10 minutes and 45,000 requests a call; more than 20 signings, 200 files to drop or 100 links in a firing.
- An empty file.

*Links and the rest*
- A link to a divided question itself, since no real act brings it about; and a link that `slice/publication` refuses.
- A project that throws in `held-references`; the id of an action's date judged.
- `preparedWithheld` answering `withheld: null`.
- A void that no act wrote, found at the hourly firing.
- An edition that was withdrawn, whose withheld sources still count.
- The requests for comment told at signing: `app/plane` gives the reader, and no test gives one.
- A case signed through the program whole: `app/plane` is only started with this package in it. The file store is the local one of the tests, never Cloudflare's own. What success records and outward acts say of a case is given by the tests, not by their packages.

### Contract changes
Must act: none, for each; `canon merged --dry-run` raises no notice.
- `slice/case-signing`: the paper's contract is now the package's. No package on `main` uses an item of it. Beside the paper: `CASE_SIGNING_PACKAGE` says that why a signing was stopped travels for administrators only; an asking (`askToSign`) whose draft is set aside is told to nobody and stands again when the draft is taken up, where the paper ended it for good; the words of `PUBLISHING_TRIED_HOURS`; and `CASE_SIGNING_PACKAGE` and the rule "by what a document is named" say that marks are kept, and no digest; `askedToSign` and `DraftAsked` are new; `ThinkingJudgedSince` says "whatever was judged of it after"; `whatToSign` and `signCase` settle a case whose check can't be told, and name what stands in its way for now; and the rule "what was judged of a thing" says which ids of the record's form are judged by the id alone.
- `edge/words` `refusalWords`: a fact's code is looked for first in its owner's vocabulary named as the fact is (`case-checks.want`).

### Technical decisions, as the text of a harvest map section 6 item
**How a case is signed and carried: `slice/case-signing`** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) A call carries files for 10 minutes at most, under a claim of 15. *Tradeoff:* over a slow store a large case takes one more call, with the password. (2) A lost file is carried anew in the same call, twice at most, below 45,000 requests. *Tradeoff:* each round finds one lost file, so where more are lost the next call goes on. (3) The last day an unnamed source's material came in is the latest by which `hour_told` judges. *Tradeoff:* a time may be told by its day where it need not be. (4) A thing is judged at its bundle's version. *Tradeoff:* a question only cited to is judged again. (5) A held reference links to the edition in which the other question first came out, so a repeated run links alike. *Tradeoff:* a reader may come first to an edition that has later ones, which it says itself. (6) *Reading:* an asking to sign follows its draft as it stands now, since `slice/case-drafts` doesn't say what it was between two looks. *Tradeoff:* it may stand again long after it was asked. (7) What was published before what follows was noted is found by `case-publishing` within the hour. *Tradeoff:* a call cut off in that instant leaves the prepared case open that long, though its edition reads as public. (8) The digest of a case's whole text goes as its signing is stopped, and goes into no mark a member is shown, since that text quotes documents that may be expunged later. *Tradeoff:* a stopped signing tells which text it was over only by its prepared case. (9) A thing judged to tell of a source since a case was prepared has that case prepared again, whatever was judged after. *Tradeoff:* a judgment made by mistake and taken back costs one more preparing. (10) The two kinds of id that are written like the record's and are nothing it holds, a project's and that of an action's date, are named in this package. *Tradeoff:* a further kind of that sort stays back until it is named here; having the record tell its kinds would touch the kernel for two names. (11) A case of which it can't be told whether its check is held is judged by `whatToSign` and `signCase` themselves. *Tradeoff:* it is judged twice in that call.

### Left open
- Known faults of this unit: none. Questions for Bob: none.

### Notices
Met here: `nczn60sdx`, `nfkf51p9g`, `n83t174zr`, `ndjefycm8`, `nnkqn7m54`, `n9wn4akjs`, `ntnnz63wk`, `n3ktxn40b`, `n9v8ndzfs`.

Landed past (`canon notices --below`). Of these, the ones on `app/plane` and on `kernel/store`, `slice/case-checks`, `slice/case-document`, `slice/case-drafts`, `slice/case-evidence`, `slice/projects` and `slice/question-reading` were read, and none asks anything of what this branch changes: `ns4q2n2nb` waits for `slice/assistant`, `n3127b7gv` for the packages it names, and `nzjcd9bs3` and `ntw0mneq2` are about findings against an office. The others were not read for this.

app/plane `ns4q2n2nb`, `nzjcd9bs3`, `n3127b7gv`, `ntw0mneq2`; found/register-files `n4v1a2xx0`; intake/attestations `nb9gm35mw`; intake/gathering `npcgem4bx`; intake/interpretation `n90cjhnrm`; intake/review `nd40xjwgh`; intake/source-parts `ndtz921bd`; intake/sources `nf8wpzdf7`; intake/withholding `nesz30c95`; kernel/authority `n7wcn40w6`, `ncaq60bhb`; kernel/instance `nd7x99v6j`; kernel/members `nby27f0ym`; kernel/passages `nedtcxjvg`; kernel/provenance `nzqt6b68z`, `nzxggwxxq`; kernel/store `nfrv3a7h8`; slice/action-dates `n8rz1eg7e`; slice/action-keeping `n24anftec`, `nb711pwe9`, `n30sb1md6`; slice/action `n4fh9ga3g`, `nbc3z53wx`; slice/ai-use `nw7g5vgd9`; slice/answer-check `nvvxm9m1n`; slice/basis `naa488ms6`, `n91r8aqhn`; slice/case-checks `nv691neya`, `ndgxpr5m5`, `nqq5m0skj`; slice/case-document `nnkpxzfxq`; slice/case-drafts `n04n9c37c`; slice/case-evidence `nzq4ww22d`; slice/case-facts `n9z6dt3m0`, `nb76wtw12`; slice/case-judging `n8razm03h`; slice/citing `n0e7z2ttr`, `nnap2xyfq`, `nd714y6ks`, `n8ktbs4rk`; slice/content `nkp2v3dyf`; slice/contradiction-acts `nf2njmtee`; slice/contradiction `nhr2e48cy`; slice/determinations `n9xwqhfc7`, `na68fatab`; slice/docket-inbox `n5d9tr7mw`; slice/docket-signing `nja4j5qwd`; slice/docket `nqtfgkrv0`, `n0tw934wq`; slice/escalation `nsq4z07h9`; slice/export `nrbc6ntyd`, `n0djzesdy`; slice/filings `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; slice/following `ngfy4f4jk`; slice/import `nk605np49`; slice/operations `n24xd5k4h`; slice/project-stances `nejg6d53w`; slice/projects `n4798yckh`; slice/question-reading `n0ts8gnyx`; slice/reevaluation `nsxj7vxta`; slice/register-imports `n63npa5s1`; slice/register-list `nb021mxsq`; slice/registers `nkw8ahdeq`, `nch41e74t`; slice/renditions `njmnczmqp`; slice/restore `nz0rwrx20`; slice/review-copies `nq2tprmth`; slice/run-kinds `nwf3867d3`; slice/success-records `n2vvk3m87`; slice/web-search `ne4qycd8t`; substrate/analysis `nq7gh8sab`, `n58czv8kk`; substrate/datasets `nv1vmzgtd`, `n33c4cax9`, `n0rwsrgd4`; substrate/judgments `n36ptdmte`; substrate/money `nghpmpx7h`; substrate/norm-binding `n0qebwezn`, `n825wgym1`, `neb1839tv`, `nfdyt29y7`, `n72a0thfv`; substrate/norms `nsapf3b8r`; substrate/organisations `nak4cnqct`; substrate/people `n3svbmjgc`; substrate/standards `nww5yax62`; slice/question-keeping `nz9rx56r7`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
