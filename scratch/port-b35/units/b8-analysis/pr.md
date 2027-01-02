What is proposed in analysis, and how a member takes it up or sets it aside, leaves `substrate/analysis` for `substrate/analysis-proposals`, which stands above it (canon `6gwj7y`). `substrate/analysis` stood at 99,992 bytes and could take nothing more. Two flaws are mended with it; but for these no member is told, offered or refused anything else than before.

**The two flaws**
- `n58czv8kk`: a call of the assistant's to `openAnalysisProposals` was answered nothing, ever, so a run that was stopped would have sent its proposals twice. It is now told the open ones that it sent itself. A member is answered as before.
- `nwd92j0qk`: what a run over a project proposes is kept with that project, by the run and never by what the assistant says. Only a call that sees the project is told of it or decides it. What a member takes up is their own from then on. This is how #1096 does it in nine other packages.

**What moved:** `AnalysisProposal`, `ANALYSIS_WORK_KINDS`, `SuggestionsReader`, `registerSuggestionsReader`, `SuggestionsOff`, `proposeToAnalysis`, `openAnalysisProposals`, `ProposalUnknown`, `acceptAnalysisProposal`, `setAsideAnalysisProposal`, with their code, tables and tests. `app/plane` starts the package, `edge/words` has its words, and it stands in the list of `slice/restore`.

**What `substrate/analysis` promises to it:** `judgeRecipe` (a recipe judged without being made), `takeUpInAnalysis` (a calculation or a note made with the caller's mark in the same transaction), `sheetHeldAs`, `standsBehind`, and two constants, `RECIPE_SHAPE` and `LINT_KINDS`.

**Decided**
- *The proposals follow an expunging before analysis does* (phase 26 before 27), as each package does before those it rests on. *Why:* what a proposal rested on can't be asked once the rows beneath have gone. *Tradeoff:* a file that gave way while a hold stood is told of by each of the two packages that held something of it, as with any two packages.
- *A refusal of this package's own names itself as the owner of the word it tells* (`ProposalPart`); the words shown are the same.
- *The tests' world is that of `substrate/analysis`,* taken by its path and not copied. *Why:* it is 45,000 bytes, and one copy more would drift.
- *Analysis takes no hold on work any more,* since it asks for none. `tools/world-analysis` changes by that, so `ci` runs again the tests of the packages that name it.

**Bytes:** `substrate/analysis` 96,630, about 6,000 of them what it promises above, some 4,000 more than the paper reckoned; `substrate/analysis-proposals` 17,465. More room in analysis would come from its workbooks.

**For Arch, once this has landed:** `substrate/analysis` is linked to the whole group `7xjgn8`. Of its entries, take `vq7txc` and `fahg3b` off it, which `substrate/analysis-proposals` keeps. `mm1ddk` stays with both: analysis says what a model is told of a recipe, with no figure among its inputs. `8xbhx6`, `fwyep3`, `ks9kfh` and `cyvf25` stay with analysis. The key lists are as the canon has them now.

**Like cases, unit 4** (`like-cases-units-3-4.md` on `claude/sm-b8-like`) rests on `createCalculation` and `trialEvaluation`: neither moved, and no item that it names did.

**Mended beside it:** the tests' world of `slice/question-reading` called `registerEntitiesExpunged` without its randomness, which its type check doesn't look at.

**Mended by the blind reading,** both older than the cut:
- What names a document that is deleted while the proposal is being judged is refused. It was written with nothing noted behind it, after the pass on the deletion had run, so its words would never have gone.
- Reading on after a proposal since decided, whose words went with a document, is refused as a wrong position; it failed as a defect.
- A model is told that the list holds what it sent itself.

**Checked:** `pnpm check` of the five changed packages and of `slice/question-reading`, with `main` merged in.

**Not in this:** the assistant's tool `proposeToAnalysis` and its three kinds of work, since the assistant isn't on `main`.

Closes on merge: `n58czv8kk`, `nwd92j0qk`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
