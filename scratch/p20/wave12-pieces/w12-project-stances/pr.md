Wave 12 of the splits (§6 items 525, 528, 529 and 674).

**What it does.** `slice/project-stances` has its code: who may read a project (`gate`), its evidence bar, its stances with their record, conclusions and what would overturn them, a project's lens on its own reading, what is to be looked at again, and what it hands to the packages above. Every item of its contract is bound. It starts in `app/plane`, its acts and refusals have their words in `edge/words`, and `tools/world-stances` starts it for other packages' tests. A conclusion is refused on a question that the package which opened it alone concludes, as a contradiction's is (`concluded_elsewhere`).

**How it was checked.** `pnpm check` of `slice/project-stances`, `slice/inquiry`, `app/plane` and `edge/words`, all passed; the whole tree typechecks. Blind checkers read it against its contract, and what they found is mended, but the fault named below.

**Contract changes, and who must act**
- `slice/inquiry` `Question` gains `concludedBy` -> none: whoever reads a question and concludes nothing needs nothing of it.
- `slice/project-stances` `stanceFlags`, `stanceWords` gain `sourceWithheld`, as `registerOpened` promises -> none.
- `slice/project-journal` `journalFlags`, `journalWords` gain the same -> none; the package has no code yet.
- `slice/project-stances` `ProjectStancesStart`, `openToAll`: comments alone -> none.

`canon merged --dry-run` raises no notice.

**Decisions, as the text of a §6 item**

> **A project's stances are worked out from its acts, and each reader is told only what they may see of what moved** (DATE, decided by the session that built `slice/project-stances`, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) A stance is worked out from its acts at each reading and kept nowhere else; each act keeps its place in its own file, so a copy put back has the feed as it was. *Tradeoff:* a stance with many acts costs as many small reads. (2) The item is asked of the stances under which something may have moved, not of every conclusion. *Tradeoff:* it comes at the next firing, and the stance's page says it at once. (3) A stance with a settled cause that lasts, or on another team's finding, is read again at each reading of a queue, since another member may be told of it as another cause. (4) *Reading:* scrutiny lowers a letter or sets a leg aside, and an inference statement that blocks refuses the inference; licences and patterns do nothing. (5) A statement applied to a leg that somebody may not see is told to them only as something withheld; one on a leg since purged is told to nobody, and ends as the project leaves the question. (6) Until `slice/projects` says which projects are open, only a conclusion that a published case rests on is told of as to be looked at again.

The rest is in `docs/engineering/slices/port/owed/w12-project-stances.md`, "Decided".

**Known fault, open.** `nhz76abt1`, in `slice/question-keeping`: an act on a leg that names something limited sets the record's flag on whatever rests on the question. So a member who may see neither the document nor the hidden project is told by `readStance` and `stanceFlags` that the question moved, and when. `LookAgain` promises that a flag tells of nothing the caller may not see. This branch doesn't touch the cause, and builds no way round it.

**Left open.** That a stance on another team's finding stays among those the item asks of was read in the code, and no test shows it.

**Notices.** Closes `nt8wx8g3m` (`slice/inquiry`); `ntmdza55t`, `nw6w06rjn` (`slice/projects`); and, asking nothing of the code, `n4hr82v4d`, `nabg7kym7`, `nk35bb00p`, `nqdsbg4f1`, `nxkr7k89v`, `n5h8atqx1`. Met for this package alone, and left open for the others of the family: `np0pkbn1t`, `nn956x4st`.

Landed past, each on a package that this branch only uses, and none on what it changes:
- `slice/contradiction`: `njjmwtr9r`, `nwkk2zgnv`, on what `slice/reevaluation` is told.
- `slice/content`: `n344h1a9j`, on the file of an observation in a published case.
- NEXT WORKER: name the rest from a fresh `canon notices --below slice/project-stances,slice/project-journal,slice/inquiry,app/plane,edge/words`.

QUESTIONS FOR BOB: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
