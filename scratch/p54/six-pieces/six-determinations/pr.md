Beside the waves: the package that judges an act against the norm that binds it (§6 items 482, 528, 529 and 555).

**What it does.** `slice/determinations` has its code: a member determines what an office did against each norm that bound it, with an outcome for each, on findings published, held or accepted. It is read as it stands: undetermined once a finding, a norm or a date under it moved, until a member looks again. It keeps what a breach did, to whom and how much, and the act that mended it. It takes comparisons with no outcome, tells whoever looked last through a To-do, and lets words be expunged. It starts in `app/plane`, and its acts, refusals and codes have their words in `edge/words`.

**How it was checked.** With main merged in (at 866), everything type-checks, and `pnpm check` of `slice/determinations`, `app/plane` and `edge/words` passed. The first run of `slice/determinations` failed two cases on timeouts of the storage alone, on a loaded machine; run again by itself, unchanged, it passed. Two blind checkers read it against its contract before that, and what they found of it is mended. No test shows an accepted finding through a real import, a real prepared case (its package has no code yet: tests stand in for both), or a norm whose text is kept inside the team (`tools/world` has no such kind yet).

**Contract changes, and who must act.** Nobody must.
- `NormShown`: `inForce` and `binds` may be `null`, where the event is withheld.
- `LookAgainCode`: `cause_withheld`.
- `DeterminationRefused`, `proposeComparison`: `portion_not_in_text`; the comment of `RowAsked` says when.
- `FindingAsked`: an accepted finding has `edition: number`.
- `openComparisons` answers `ComparisonShown`, new.
- Comments alone: `determinationsExpungedUnderHold`, `consequencesOf`.

**Decisions, as the text of a §6 item**

> **How a determination stands is worked out at each read, and every look pins what it was shown** (26 December 2026, decided by the session that built `slice/determinations`, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) A look pins the norms, dates, answers, figures and copies it was shown; whatever moved since is told until the next. *Tradeoff:* a copy that came before a look and wasn't compared yet is told of after it. (2) The consumer goes round all determinations when something moved by which any could fall, and once a day. *Tradeoff:* a change that reaches one looks at all, and a document captured anew is told of within a day. (3) *Reading:* a row's `requires` lies in the norm's held text. *Tradeoff:* a whole document of which one section is the norm is refused. (4) A norm that the member can't see to have been out of force is refused all the same, by the code alone. (5) A cure is no edge, since it would tell one project of another. *Tradeoff:* the weekly list of `slice/network` doesn't show it. (6) *Reading:* a person is harmed by the piece that names them alone, and no harm's period ends ahead. (7) Whoever may see none of the causes gets the To-do and learns only that the cause is withheld.

The rest, each with its tradeoff, is in `docs/engineering/slices/port/owed/six-determinations.md`.

**Known faults.** One, `nscep1k0p`: nothing here tells that what a live determination says has changed, such as the act's day. `claude/dt-1` mends it and lands with the code of `slice/success-records`, the one package that asks it, so nothing on main goes by it before. The three beneath that held this back (`n10tfk990`, `nsq30m5nw`, `n69amy59s`) were mended by 853.

**Left open.** `app/plane` stands in for the prepared cases until `slice/case-preparation` has code; a source of `registerRemovedUnderHold` waits for `slice/litigation-holds`; `determinationsForCases` and `registerOwnActs` are `slice/success-records`'.

**Notices.** Closes `np71q4whx`, `njqy49t7d`, `nep6pe2ba`, `ndts44z8h`, `na7x9y2ym`, `nm3wfs70r`, `nypm2pjmx`, `nq9f05t57`, `nh8xqa8bv`, `n307xd1gf`. Left on this package: `nvw7c5mk3`, `nxkdzv5js` (`slice/success-records`), `nmv8bna9w` (`slice/escalation`).

Landed past, each read, and none of what this branch changes:
- What an expunged document leaves in the dimensions, each its own package's to mend: `n0yvv2abf`, `nnkv475yw`, `nbpt7z43f`, `nm0cjpkhb`, `nk29qkpb8`, `nr991nqsq`, `n3j4w5ps3`, `npgyc4c6c`, `n8zddmx2v`, `nyf25jxyw`, `na311530b`, `n6x6sw42v`, `nh6ngtmtb`, `ntw3924qd`.
- What the mark of `nscep1k0p` will need, and nothing here before it: `n0cd7hk4d` (`slice/import`), `nehfdky7q` (`substrate/norm-binding`).
- No focus reader registered, met by a unit of its own: `nqry8tjqm`, `nmk948zbq`, `nh3fz228s`.
- `slice/case-preparation`, which has no code yet: `n6h98r47s`, `n1psj4xka`. `slice/filings`, whose code is on its own branch: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.
- Used by `app/plane` or `edge/words` alone, or a comment alone, and untouched here: `nrwqxkb0h`, `ne47fm3ct`, `nfgc61zfm`, `nf4ymd91k`, `n7frxafb7`, `n5fpf425m`, `naaxp5a7b`.

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
