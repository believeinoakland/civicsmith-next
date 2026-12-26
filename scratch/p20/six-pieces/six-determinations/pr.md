<!-- NEXT WORKER: mend the lines marked NEXT. -->
Beside the waves: the package that judges an act against the norm that binds it (§6 items 482, 528, 529 and 555).

**What it does.** `slice/determinations` has its code: a member determines what an office did against each norm that bound it, with an outcome for each, on findings published, held or accepted. It is read as it stands: undetermined once a finding, a norm or a date under it moved, until a member looks again. It keeps what a breach did, to whom and how much, and the act that mended it. It takes comparisons with no outcome, tells whoever looked last through a To-do, and lets words be expunged. It starts in `app/plane`, and its acts, refusals and codes have their words in `edge/words`.

**How it was checked.** `pnpm check` of `slice/determinations`, `app/plane` and `edge/words` passed; the packages above type-check. Two blind checkers read it against its contract, and all they found is mended, but what lies beneath it. NEXT: what was checked after the last merge of main. No test shows an accepted finding through a real import, nor a real prepared case, whose package has no code yet: tests stand in for both.

**Contract changes, and who must act.** Nobody must.
- `NormShown`: `inForce` and `binds` may be `null`, where the event is withheld.
- `LookAgainCode`: `cause_withheld`.
- `DeterminationRefused`, `proposeComparison`: `portion_not_in_text`; the comment of `RowAsked` says when.
- `FindingAsked`: an accepted finding has `edition: number`.
- `openComparisons` answers `ComparisonShown`, new.
- Comments alone: `determinationsExpungedUnderHold`, `consequencesOf`.

**Decisions, as the text of a §6 item**

> **How a determination stands is worked out at each read, and every look pins what it was shown** (DATE, decided by the session that built `slice/determinations`, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) A look pins the norms, dates, answers, figures and copies it was shown; whatever moved since is told until the next. *Tradeoff:* a copy that came before a look and wasn't compared yet is told of after it. (2) The consumer goes round all determinations when something moved by which any could fall, and once a day. *Tradeoff:* a change that reaches one looks at all, and a document captured anew is told of within a day. (3) *Reading:* a row's `requires` lies in the norm's held text. *Tradeoff:* a whole document of which one section is the norm is refused. (4) A norm that the member can't see to have been out of force is refused all the same, by the code alone. (5) A cure is no edge, since it would tell one project of another. *Tradeoff:* the weekly list of `slice/network` doesn't show it. (6) *Reading:* a person is harmed by the piece that names them alone, and no harm's period ends ahead. (7) Whoever may see none of the causes gets the To-do and learns only that the cause is withheld.

The rest, each with its tradeoff, is in `docs/engineering/slices/port/owed/six-determinations.md`.

**Known faults.** NEXT: none may stand here at the landing. Both lie beneath, and nothing changes here once they are mended: `n10tfk990` (`substrate/time`, `setStatus`) and `nsq30m5nw` with `n69amy59s` (`substrate/norms`, `portionOf` and `inForce`).

**Left open.** `app/plane` stands in for the prepared cases until `slice/case-preparation` has code; a source of `registerRemovedUnderHold` waits for `slice/litigation-holds`; `determinationsForCases` and `registerOwnActs` are `slice/success-records`'.

**Notices.** Closes `np71q4whx`, `njqy49t7d`, `nep6pe2ba`, `ndts44z8h`, `na7x9y2ym`, `nm3wfs70r`, `nypm2pjmx`, `nq9f05t57`, `nh8xqa8bv`, `n307xd1gf`. Left on this package: `nvw7c5mk3`, `nxkdzv5js` (`slice/success-records`), `nmv8bna9w` (`slice/escalation`).

NEXT: those landed past, from a fresh `canon notices --below slice/determinations,app/plane,edge/words`, each package with why.

QUESTIONS FOR BOB: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
