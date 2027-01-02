Meets the flaw notice `ntwvbw1v6`: a stranger who read "The team disclosed no contradictions in this edition." could take it for "there are none", and where some were disclosed nothing said that what the findings beneath the case's own rest on was never looked through (`bas156`, `g2hjvc`, `1a89rd`).

### What it does
- `ui/published`: the public page of a case and its review copy now say, with contradictions disclosed or none, that the disclosure reaches one level, in the words of the signed page (`contradiction.one_level` of `slice/case-document`).
- Where the case has findings beneath those it puts forward, both say, in the signed page's words but for what a list needs, that what these claim and rest on was not looked through, and list each: a finding of `chain` that isn't in `findings`, by its question; one that a leg names of a published edition or of another team, by its id, case, edition and address, another team's under its mark.
- Where a leg rests on a question whose finding the page can't show, a sentence of its own says so and names nothing.
- `edge/words`: four new words of a screen (`contradictions-reach`, `-beneath`, `-unshown`, `-finding`); `contradictions-say`, which now stands only behind the mark on each contradiction, says which findings are meant.

Every edition's page is made from the facts of its signed text by this code, so there is none that doesn't say it.

### How it was checked
One case in `test/published.test.ts` draws both pages, with a contradiction disclosed and with none, for nothing beneath, a finding beneath in the chain, legs on a published and on another team's finding, and a question that isn't held. `pnpm check packages/ui/published packages/edge/words` passed, on the branch and with main merged in. The key lists are what the canon says. The pages were not looked at in a browser, and the old drawing of the screen is not on this machine. No blind check was made.

### Contract changes
None: `canon merged --dry-run` raises no contract notice.

### Technical decisions, as the text of a harvest map section 6 item
**The public page of a case and its review copy say how far contradictions were looked for, as the signed page does** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It mends `ntwvbw1v6` (items 531 and 533). (1) The sentence on one level is the signed page's, word for word, and stands with none disclosed too. *Tradeoff:* the same English is kept in two packages, since a case's fixed words are a quote and a screen's are words of `edge/words`; whoever changes one must look at the other. (2) The findings beneath are a list under the sentence, a finding of the chain by its question, as the rest of the page names it, where the signed page gives its key. *Tradeoff:* the two forms name one finding differently. (3) *Reading:* a question whose finding isn't held is told of apart and not named, though the signed text gives its id, since in a review copy it may be a finding that the case does put forward and this reader may not see. (4) In a draft whose own findings or chain could not be put together, nothing is said of what stands beneath, for nobody could tell which they are; the copy already says that the part is missing. *Tradeoff:* such a reader learns only that the disclosure reaches one level.

Nothing to fold.

### What is left open
No known fault in the two packages, and no question for Bob.

### Notices
Closes `ntwvbw1v6` and `n89hwcwm9`, and no other. The second (`vkn739`, item 881) asks nothing of the code: the comments of `src/review.ts` say only that what is covered is told, which holds as the entry now reads.

Lands past the following, by item 533: `nh596912c` on `edge/words` asks for the words "Corrects" and "Follows" for a norm that replaces another, and can't be met before `substrate/norms` keeps which of the two a member said. The others are on packages this branch doesn't change, and none of them bears on contradictions or on these pages: a telephone number written as figures (`vkn739`), a standard's text kept inside the team, what is kept of an expunged document, the correction of a norm, and the listed flaws of filings, determinations, held cases and feeds. By package, as `canon notices --below ui/published,edge/words` names them:

- `slice/case-facts`: n5bvm445r
- `slice/case-drafts`: n04n9c37c
- `slice/case-judging`: ny0rka9bc
- `slice/docket`: nqtfgkrv0
- `found/register-files`: n4v1a2xx0
- `intake/interpretation`: nbxr4md9s, nt6mkta8w, ncve2fek9, nzhc4csvx, n990hegzh
- `slice/answer-check`: nvvxm9m1n
- `slice/citing`: nb58f9g8b
- `slice/content`: n41ymbjzx
- `slice/determinations`: nmv8bna9w, nscep1k0p, n21zcw8gs, nn1h913mj
- `slice/docket-signing`: nja4j5qwd
- `slice/export`: nrbc6ntyd
- `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, n4n4mt5xs, nb42zqkk4, nhhkz177h, n04wdshqh, nt6ptzn01, n0eydwcsg, ntgfk1rjj
- `slice/follow-readings`: n4v6swqf7
- `slice/import`: n0cd7hk4d
- `slice/sweeps`: n07h8sw8j
- `slice/projects`: nrsw9aafg
- `slice/register-imports`: n63npa5s1
- `slice/register-list`: nb021mxsq
- `slice/registers`: nbnvd8dr9
- `slice/renditions`: nwa6p886w
- `slice/watches`: n5fpf425m
- `substrate/analysis`: n0yvv2abf, nh2xfqeqs, n9kde17j9
- `substrate/datasets`: n3j4w5ps3, nx447cpvx, neh36vsrc
- `substrate/contracts`: nmk948zbq
- `substrate/entities`: nnkv475yw, nmsnp2n9k, np0cg8nfd
- `substrate/judgments`: n6x6sw42v
- `substrate/money-sums`: n8zddmx2v
- `substrate/money`: nbpt7z43f, nk7v8fv17, ny5j1sk55
- `substrate/norm-binding`: nehfdky7q, nm0cjpkhb
- `substrate/norms`: nk29qkpb8, nhekq2s1j, nyy9xds6b, nxh1d8dm8
- `substrate/obligations`: npgyc4c6c
- `substrate/organisations`: nr991nqsq, n3bnaecag, n9451g4j7, n6zrg9fhd, ndxj3sn5p
- `substrate/people`: nh6ngtmtb
- `substrate/standards`: n9znwb0vy
- `substrate/ties`: nyf25jxyw
- `slice/case-preparation`: n6h98r47s

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
