Closes `n43xr942b` (`slice/case-judging`) and `n45k6r0ge` (`slice/renditions`), and meets the second report of `nnp66pceb` (`slice/case-checks`), which stays open for the others. A case published the whole text of a standard that is sold where a leg cited a passage of the document that holds it and none named the standard (`z2ae71`, `rjqgja`); and once the standard's own document was expunged, every other copy could go out whole.

**What it does**
- `substrate/norms` answers whose texts each document holds, or may (`normsByDocument`): one it was declared from; the same bytes; a redacted copy or its original; an archive or a file of one; the same text as read; half of its text or more; or one served at the same address. It knows these again after an expunging, by marks kept from the declaring on, without a word of the text.
- `slice/case-checks` asks it of every document that a case states, by whatever way that came in: a leg, a side, a calculation, a money fact, a connection, a duty. One that holds the text of a standard not known to be free goes along as the passages relied on, its citation and its fingerprint. An archive stays behind where a file in it, however deep, holds such a text or can't be told, whether it travels with a document or is relied on itself.
- The owner is told of each such document (notice `passages_only`, with words in `edge/words`). A prepared case is void once such a standard is declared from what it brings, or a file that holds one comes in or is read since.
- Every mark kept is keyed by a secret of `substrate/norms` (`qx9bnd`, item 925), and so is what a prepared case is pinned to, by the project's secret. The case never says that a file matches something expunged: it is cited as itself, its access undetermined.
- `heldToPassages` gives the same judgment of one document to whoever else publishes one; it goes by all that stands behind the document, whoever asks, and gives no reason.
- `slice/case-judging`: a document that goes along as its passages for a text that no leg names is no longer refused where each standard named in it is free.
- `slice/case-evidence`: `materialBehind`, what stands behind a document that is in no case.

**How it was checked:** each stage was read against both contracts and `z2ae71`, `rjqgja`, `qx9bnd`, `d5kpaf`, `8ghvb1` by a session that hadn't written it, and what those reads found is mended here. The last found one fault: `heldToPassages` went by the asker's sight, so that a picture served with a standard's page was free to go where they may not see the page, or it was expunged; that mend was read by the coordinator. `pnpm check` on `substrate/norms`, `slice/case-judging`, `slice/case-checks`, `slice/case-evidence` and `edge/words`; after main was merged in, on the last three. New cases: each way in and each kind of copy; the correction that frees them; the expunging, with the secret there and gone; an archive relied on itself; the picture of a page. One assertion was turned round on purpose: a copy of an expunged standard is now undetermined and cited as itself.

**Contract changes, and who must act: nobody**
- `substrate/norms`: `normsByDocument`, `TextIn`, `TextsRead` and `registerTextsRead` are new, all for `slice/case-checks`, which fills the slot at its own start. `RelationWrite` is the same type, written shorter. Every other comment says the same in fewer words, to make room.
- `slice/case-checks`: `heldToPassages` is new (`slice/docket` has its notice, `nteejx6fw`); `CaseNotice` has `passages_only`; `standard_misstated` of `CHECKED` is found by the pins too; the comments of `MovedCause`, `composeCase` and `startCaseChecks`.
- `slice/case-judging`: the comment of `DocumentCheck`; it refuses less.
- `slice/case-evidence`: `materialBehind` is new, for `slice/case-checks`.

Why, on each: `docs/engineering/slices/port/owed/fl23-e.md`, `fl23-e2.md` and `fl23-e3.md`.

**Decisions, as the text of a §6 item** (technical, by a session under Bob's delegation, items 208 and 243; readings, none of it Bob's words)

> **A document that holds a sold standard travels only as the passages relied on, whatever leads the case to it** (26 December 2026). For `z2ae71` and `rjqgja`, on item 925. (1) *Reading:* whose text a document holds is asked of the document, never of the leg. Another edition at one address, or a file with half of the text, may hold it: held back, undetermined, cited as itself. *Tradeoff:* a page that said something else on an earlier day is quoted and not carried. (2) Of a text not known to be free, marks keyed by a secret stay after an expunging: a digest of the whole, and numbers of some runs of 16 letters, none sharing a letter. *Tradeoff:* whoever holds the team's copy with its secret can test a guess of the whole or of 16 letters. *Turned down:* the digest alone, since a paged or partly quoted copy would go out whole. (3) Where nothing kept can be read, every document may hold the text, until the standard is declared again from a document it names whole, or as free. *Tradeoff:* until then that team's cases carry passages only. (4) The owner is told that a document is held to its passages, never that it matches something expunged. *Tradeoff:* they may guess why. (5) An archive stays behind for one file that holds such a text, or that can't be told.

**What stays so**
- A file that holds others which intake doesn't open, an e-mail with attachments or a PDF with files embedded in it, is judged by its own text alone, so a sold text attached to one goes out with it. It is the last report of `nnp66pceb`, on `composeCase`, older than this branch, and a unit of its own: nothing yet knows that such a file carries others.
- A text of some 200 letters or fewer is known only by the digest of the whole; of a short file, half of which is out of a longer text, some 50 letters may be missed, which is a passage.
- That a prepared case which cited a copy as the standard is void once the standard's document is expunged was read, not tested.

No question for Bob is open. `qgf7cw0kv`, whether the key of these marks goes along in a team's copy, he answered: "As recommended." (item 936).

**Other open notices, not met here (item 533)**

On packages that this changes:
- `nnp66pceb`, its other reports (`slice/case-checks`): findings against an office; the words of a reference whose look a sentence cites; files within an e-mail or a PDF. None is touched.
- `n9v8469zv` (`slice/case-checks`): what a review copy rests on, and telephone numbers in its quotations. `src/copied.ts` isn't changed.
- `njtd3tgv7`, `n3fd68j9k` (`nh6ewp`), `ny0rka9bc` (`vkn739`): the published form of a finding against an office, and telephone numbers. Another subject.
- `nxh1d8dm8` (`substrate/norms`, `normsChangedAfter`): what the feed tells once a document is deleted. Pull request 941 meets it.

On packages beneath, or that these use:
- What is kept, or told, once a document is expunged or a passage taken out: `nxxtarr6c` (`kernel/passages`; another session takes it), `nyvvgkc2t`, `nedtcxjvg`, `nzqt6b68z`, `nzxggwxxq`, `nesz30c95`, `nd40xjwgh`, `npcgem4bx`, `n4fh9ga3g`, `ndy655zg6`. Each is a job of its own package.
- `nteejx6fw` (`slice/docket`): another session's, by `heldToPassages`.
- What `keptFrom` answers of copies: `nzyzy66w2`, `nydta7erw`. Not asked here.
- The changed words of `5871np` on a team's copy: `nfrv3a7h8`, `ndtz921bd`, `nf8wpzdf7`, `n0djzesdy`, `nz0rwrx20`. The table of the secret is exported by its class, as item 936 has it.
- Telephone numbers, `vkn739`: `n990hegzh`, `nk34awmqs`, `nqh5zx0ct`, `n4v1a2xx0`, `nb021mxsq`, `nvvxm9m1n`, `n04n9c37c`, `nqtfgkrv0`, `nja4j5qwd`, `nrbc6ntyd`, `nq7gh8sab`, `n5bvm445r`, `n63npa5s1`. Another subject.
- Findings against an office, and determinations: `npry4jngr`, `nzpfy7hjd`, `n9xwqhfc7`, `nmv8bna9w`, `nn1h913mj`. Another subject.
- A kept text's words given to the assistant: `n9mqv0s0c`, `ng824g28q`. Met by pull request 947.
- Closed days of offices: `nnnrew9xp`. The text of letters: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`. Another subject.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceezHvZxr4SZu7TpQ5m
