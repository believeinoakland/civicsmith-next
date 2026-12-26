Closes the flaw notices `n9mqv0s0c` (`slice/looks`, with `slice/steps`) and `ng824g28q` (`slice/register-imports`). The log of looks, the steps of a run and the imports of registers told an assistant words out of documents whose text is kept inside the team, such as a standard that may only be read in a reading room or is sold (`5cajqx`).

**What it does**
- `slice/looks`: a look at a reference in a document of which anything is kept reads, for whoever is no member, without the reference's words and without what it was found to be, and says so by `membersOnly`. How the look came out, when, and how many there are, are still told. Asking by guessed words is answered neither yes nor no. A look drawn from such a document that names an entity otherwise is withheld whole. The rule is `keptFrom` of `intake/text`, through a slot that `app/plane` fills; unfilled, or where it throws, everything counts as kept.
- `slice/steps`: hands on what the log answers. A look that still waits for the log, and later finds, are held to the same.
- `slice/register-imports`: asks `keptFrom` itself. What a file says of its period, date and standing goes without its words, and its headings aren't named; counts and codes are told.
- What the assistant is told of `read_frontier`, `step_finds`, `register_imports` and `register_import_readings` says what `membersOnly` means.
- Members, signed in or away, and the scheduler are answered as before.

**How it was checked:** `pnpm check` on `slice/looks`, `slice/steps`, `slice/register-imports`, `slice/case-checks`, `app/plane` and `edge/words`, and, after main was merged in, on the three that both sides changed: `slice/steps`, `app/plane` and `edge/words`. The merge had no conflicts. New: one case each in `slice/looks`, `slice/steps` and `slice/register-imports`. The existing cases of `slice/looks` now fill the slot with "nothing kept"; no assertion was changed. A look that names an entity from a kept document has no test: no package gives one today.

**Contract changes, and who must act: nobody**
- `slice/looks`: the head's new rule "what is kept inside the team"; `SubjectSeen` and `SubjectNotLooked` (`membersOnly`); the comments of `Look`, `FrontierLooked` and `FrontierSource`; new `KeptReader`, `KeptReaderRegistered` and `registerKeptReader`, taken up here by `app/plane`.
- `slice/steps`: the comment of `StepLook`.
- `slice/register-imports`: `RegisterImportsStart.text`, required, given here by `app/plane` and by the tests of `slice/case-checks`; `ImportReading.membersOnly`.

The page, with why nobody must act on each, is `docs/engineering/slices/port/owed/flb2-kept2.md`.

**Decisions, as the text of a §6 item** (technical, by a session under Bob's delegation, items 208 and 243; readings, none of it Bob's words)

> **A look or an import gives an assistant no words of a kept text, and confirms no guess of them** (26 December 2026). For `5cajqx`, after item 906. (1) A look holds no place in its document, so all of a document counts where anything of it is kept. *Tradeoff:* an open name in such a document is withheld too. (2) *Reading:* what a reference was found to be is the entity that the text names, so it goes with the words; an address isn't the text (906 (8)) and is told. (3) Whoever asks by a reference's words is told neither yes nor no, and a run's own look at one is read by its id and under its run alone, and moves no count. *Tradeoff:* a run doesn't find its own such looks in the frontier. (4) While a look waits for the log, each reference reads as kept to whoever is no member. *Tradeoff:* for that moment an open document's does too; else `slice/steps` would need the rule a second time. (5) An import is judged whole, by the document it reads from and those that keep its rows. *Tradeoff:* a file's period reads `null` where it could have been told, since its type has words that can't be `null`.

**Left open**
- `openRegisterProposals` of `slice/register-imports` must ask too once the assisted part is built. Until then it refuses every proposal, so none is held. It is on the page under "Owes".

**A known fault of another package, older than this and not touched here**
- `nnp66pceb`, its third report (`slice/case-checks`, `composeCase`): a published case, and a draft's review copy, state the words of a reference whose look a sentence cites, though they lie in a text kept inside the team. It asks in a member's session, so the log rightly gives them; the mend is in `slice/case-checks` alone.

**Other open notices, not met here (item 533)**

On packages that this changes:
- `n63npa5s1` (`slice/register-imports`): the changed words of `vkn739` on telephone numbers written as figures. What is found is decided beneath this package; nothing here bears on it.
- `nnp66pceb` (its other two reports), `njtd3tgv7`, `n9v8469zv` (`slice/case-checks`): findings against an office, standards that are sold, digests and telephone numbers in review copies. This changes one line there, in a test's world.

On packages beneath, or that these use:
- What `keptFrom` answers: `nzyzy66w2` (`intake/text`) and `nydta7erw` (`intake/capture`), on copies made from a kept document. This goes by whatever `keptFrom` answers, so their mend reaches it with no change here.
- What goes, or is told, once a document is expunged or a passage taken out: `nzqt6b68z`, `nzxggwxxq`, `nesz30c95`, `nd40xjwgh`, `npcgem4bx`, `nedtcxjvg`, `n4fh9ga3g`. Each is a job of its own package.
- The changed words of `5871np` on a team's copy: `nfrv3a7h8`, `ndtz921bd`, `nf8wpzdf7`, `n0djzesdy`, `nz0rwrx20`. No table or export changes here.
- Telephone numbers, `vkn739`: `n990hegzh`, `nk34awmqs`, `nqh5zx0ct`, `n4v1a2xx0`, `nb021mxsq`, `nvvxm9m1n`, `n04n9c37c`, `nqtfgkrv0`, `nja4j5qwd`, `nrbc6ntyd`, `nq7gh8sab`, `n5bvm445r`, `ny0rka9bc`. Another subject.
- Cases, determinations, the docket and norms: `nxh1d8dm8`, `nmv8bna9w`, `nn1h913mj`, `n9xwqhfc7`, `nteejx6fw`, `n45k6r0ge`, `npry4jngr`, `nzpfy7hjd`, `n3fd68j9k`, `n43xr942b`. Another subject.
- Closed days of offices: `nnnrew9xp`. Another subject.
- The text of letters, `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`. They wait for the job that writes that package's contract.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcecCfEwXP3qA4Usms1a
