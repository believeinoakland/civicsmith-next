Repairs in `slice/case-checks` after its first landing, and a leg on a connection that `substrate/obligations` derives, with `slice/case-evidence`. They stand before `slice/case-signing`, which has no code yet, so no case could be signed or published with these faults. What is owed and decided in full: [the unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/sm-23-a/docs/engineering/slices/port/owed/fl23-a.md).

## What it does

- **A member's tie stands at the level they chose for this project.** It was published under their name though they had chosen the team's.
- **A name counts where it is written as the record writes it.** "may grant" no longer holds a case back for May Grant; two to twelve such words are told to the owner by a new notice, `name_in_small_letters`. Names are also looked for in what the team itself says of a document. A shorter name within a longer one that is borne out, and a name that several people have, no longer hold the case.
- **A leg on a duty met or a power used can be told.** `connectionBehind` of `slice/case-evidence` is the one place that answers what stands behind a derived connection: its ends, who says so, the documents that hold it, and what stands in no document. `reachOf` goes by it, and so does the case. One that the record derives no more is wanted as `cited_again`.
- **What was withdrawn, canceled or taken back is said so,** on an occurrence too, and a prepared case is void once a connection or an occurrence it states reads otherwise.
- **A standard that is sold and stands behind a duty or a power is quoted and not carried,** as one that a leg names is. Where one document holds that standard and another that a leg names, `slice/case-judging` no longer refuses the case for the two being had differently.
- An owner is no longer given the id of a question they may not see; a late disclosure of a workbook that differed can be told; of one finding everything in the way is told; and a falsifier removed for good isn't said never to have been stated.
- The words for all of this are in `edge/words`. `app/plane` gives `slice/case-evidence` what it now takes.

## How it was checked

With `main` at 18266739b merged in (d1edaacda), `pnpm typecheck` passed for everything, and `pnpm check` for `slice/case-checks` and `slice/case-judging`, as committed in d05b9c70d. `pnpm check` passed for `slice/case-evidence`, `slice/case-preparation`, `app/plane` and `edge/words` before that merge (16d6247ff), and wasn't run for them again. `canon package-keys --check --since origin/main` says the key lists are right. `ci` runs the rest.

A blind reader found nine points (V1 to V8, A1). All are settled: V5 in the contract and the notice's words, the others in code or comments, V1, V2, V3, V4, V6 and V7 each with a case that shows it. A separate session then read those mends (dd0cb2a6d, ad05c52a4) and found nothing told to one who may not see it, nor a member named at another level than they chose. It found three smaller faults and mended them itself (d05b9c70d): a document that holds two standards, had differently, held the case; a name of six words or more that begins and ends in small letters was only told in the notice; and a duty that can't be stated now could have a standard told as misstated that hadn't changed. The first has a case that shows it. **Nobody but its writer has read d05b9c70d.**

No test shows: the second and third of those; that `conflicts_not_looked_for` leaves out a question the caller may not see; three of the four new places where names are looked for (how a source knows, what shows a document genuine, why it was released); a late disclosure after a workbook differed; a long name with small letters at an end; and how long looking for names takes on a very large case.

## Contract changes, and who must act

Nobody else must act. `canon merged --dry-run` says that the merge would raise no contract notice.

- `slice/case-evidence` `CaseEvidenceStart` takes `time`, `money`, `dimensions` and `bindingOf`: `app/plane` gives them, and so does the tests' world of `slice/case-preparation`, both here.
- `slice/case-evidence` `connectionBehind`, `ConnectionBehind`, `ConnectionUnderived`, `ConnectionUnseen` and `ConnectionUnread` are new, and `reachOf` says that a leg on what the record gives no more is no unread part. `slice/case-checks` alone goes by them.
- `slice/case-checks` `CaseNotice` has `name_in_small_letters`, and `CHECKED` has `finding_moved` told by `pinned` too: `edge/words` alone reads them, and is in step.
- `slice/case-judging` `DocumentCheck`: `material_not_presentable` finds less, as said above, and its code stays. `edge/words`, `slice/case-checks`, `slice/review-copies` and `tool/case-checker` go by the code or run the check, and nobody must act.
- Comments alone: `CaseFault` (when a name counts), `Wanted` (`falsifier_stated`, `cited_again`), `MoveTold`, and `tellOutcomes`, `DeterminationsForCases` and `registerDeterminations`, which name `slice/success-records` now. Nobody must act.
- `caseStates`, on which `nkt1v63kk` asked who must act: nobody. It promises what it did.

## Technical decisions (as the text of a harvest map §6 item)

**A name counts as it is written, and a connection is judged by how it stands now** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It takes the place of item 890 (5), "in whatever case it is written", and corrects its open point: a connection of `slice/contradiction` is never a leg (`gy0ky6`), so nothing was lacking there. (1) *Reading* of `277yj4` and `0pq0q9`: a name counts where each word that the registry begins with a capital has one in the case, or the last of a name kept all in capitals. Two to twelve words that don't count are told to the owner and hold nothing back. *Tradeoff:* "bell hooks" is told and never held, and one word in small letters is told by nothing, since it may be any word. (2) A connection of a duty is derived as of the day its leg was cited as of, and as of now; whoever says so now is named. *Tradeoff:* one matched otherwise later that same day has to be cited again. (3) *Reading:* what stands in no document, in whole or in part, is told to no reader outside. (4) A norm behind a duty is pinned as one that a leg names. *Tradeoff:* anything done to that norm has the case judged again. (5) An event canceled or put off is told with no day. *The main tradeoff:* a person written without capitals can stand in a case with no recorded basis, if the owner passes over the notice.

## What is left open

- Accents tell two names apart, as in the registry: "Jose Ruiz" isn't found where the registry holds "José Ruiz" alone. The contract says so; no promise fails by it.
- A spelling that the folding here doesn't match is asked of the registry run by run, up to 1,000 questions a page.
- A finding against an office, and which norms a document holds: `nnp66pceb`, below.

## Known faults

None of this unit's. The one open fault on this package, `nnp66pceb`, was on `main` before it.

## Notices

**Met, to close with this pull request:** `n6ks9bw8x` (`slice/case-evidence`, `reachOf`) and `nkt1v63kk` (`slice/case-checks`, `caseStates`).

**Passed, and why** (item 533): each is on something this branch doesn't change or make worse.

- `nnp66pceb`, `slice/case-checks`: unit B's, right after this one. (1) A finding against an office is stated as one against nobody: its form isn't kept anywhere yet. (2) A passage of a document that holds a standard that is sold carries that document whole where no leg names the standard: `substrate/norms` first needs a read of the norms that a document holds. The second would publish what can't be taken back, so **both parts must be met before `slice/case-signing` has code on `main`.** The notice is closed only then.
- The new words of `nh6ewp`, a finding against an office (item 904): `njtd3tgv7` (`slice/case-checks`), `npry4jngr`, `nzpfy7hjd`, `n3fd68j9k`, `n9xwqhfc7`. Raised while this branch waited to land. Unit B's, with the first part of `nnp66pceb`; nothing here states or changes that form.
- `intake/text` `ntcysax42` (a second document of the same bytes as a kept standard's), `substrate/ties` `nec5t75vb` (what the assistant is given of a connection's references), `substrate/obligations` `nkx9tt3h6` (a read of occurrences for the scheduler, which `slice/plans` needs): each its own package's, and nothing here answers the assistant such words or asks for occurrences so.
- `app/plane` `nskt0cra0`, `n05sr445d`, `neghax7v9`, `nyadcsz8p`: what is registered of an expunged document and of holds; the first waits for `claude/sm-22-j`, the others for `slice/litigation-holds`.
- `edge/words` `nh596912c`: the words "Corrects" and "Follows" of a norm wait for item 882's unit, which makes the fact.
- Telephone numbers (`vkn739`, item 881): each package's own words. `n04n9c37c`, `n5bvm445r`, `ny0rka9bc`, `nja4j5qwd`, `nwa6p886w`, `n9kde17j9`, `np0cg8nfd`, `nk7v8fv17`, `ndxj3sn5p`, `neh36vsrc`, `n63npa5s1`, `nb021mxsq`, `n990hegzh`, `n4v1a2xx0`, `nqtfgkrv0`, `nvvxm9m1n`, `nrbc6ntyd`.
- What the assistant is given of a text kept inside the team; nothing here answers the assistant such words: `nbnvd8dr9`, `nh2xfqeqs`, `nmsnp2n9k`, `ny5j1sk55`, `nb58f9g8b`, `nx447cpvx`, `nbxr4md9s`, `nt6mkta8w`, `ncve2fek9`, `nzhc4csvx`, `n4v6swqf7`, `n07h8sw8j`.
- What is kept of an expunged document, in the packages that keep it: `n0yvv2abf`, `nnkv475yw`, `nbpt7z43f`, `nm0cjpkhb`, `npgyc4c6c`, `nr991nqsq`, `nyf25jxyw`, `n3j4w5ps3`, `n8zddmx2v`, `nh6ngtmtb`.
- `slice/determinations` `nmv8bna9w`, `n21zcw8gs`, `nn1h913mj`, `nn54fvwh1`, `npddn0jnw`; `substrate/norms` `nyy9xds6b`; `substrate/organisations` `n9451g4j7`, `n6zrg9fhd`; `substrate/standards` `n9znwb0vy`; `substrate/time` `nea9st6mn`; `slice/watches` `n5fpf425m`: each its own package's, and none in what this branch reads anew.
- `substrate/norms` `nxh1d8dm8`: the feed of norms doesn't tell what a deleted document alone bore of a norm. A look at a held case goes by that feed, for a norm that a leg names as before and now for one behind a duty; the mend is in the feed (Port B's), and nothing here changes with it.
- `slice/filings`, which has no code on `main`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
