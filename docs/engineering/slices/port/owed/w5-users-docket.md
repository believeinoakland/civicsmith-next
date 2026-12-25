# `w5-users-docket`: `slice/docket`, `public-read` and `case-drafts` take the public docket and the inbox, and their worlds the three starters of wave 5

## Met

Of "Owed by others" in [`w5-publication-contracts.md`](w5-publication-contracts.md) and [`w5-sources-contracts.md`](w5-sources-contracts.md), of the second job in the first of them, and of the table under "Owes" in [`w5-starts.md`](w5-starts.md):

- `slice/docket`: `DocketStart.docket` and `DocketStart.inbox`; `src/cases.ts`, `prepare.ts` and `placing.ts` give the first to the eight items of an entry, and `src/inbox.ts` the second to both `bindInboxKind`. `sources` stays for `restsOf` and `withdrawalsWaiting`.
- `slice/public-read`: `PublicReadStart.docket`; `src/pages.ts` gives it to `docketOf`, `docketEntryAt`, `nextDocketEntry` and `anyFindingWithheld`.
- `slice/public-docket`: passes on `anyFindingWithheld` too, which its paper has and `w5-starts` had left with `slice/publication`.
- `slice/case-drafts`: `CaseDraftsStart.inbox`, for `bindInboxKind`. `sources` stays for `attributionsChanged`.
- `slice/docket`, `slice/case-drafts`: a kind of inbox item refused at the start is said to be refused by `intake/inbox`, no longer by `intake/sources`; `dependsOn` names the package of each new handle beside the old.
- `app/plane`: `docket: publicDocket` to the starts of the docket and the public door, `inbox` to those of the docket and the drafts.
- The worlds of `slice/docket`, `case-drafts` and `contradiction` start the three families by their starters, and that of `public-read` the published one. The publishers of `case-drafts` and `public-read` go through `tools/world-published`, each entry with the document it brings.
- Six cases that need an edition deleted, and aren't about the ground, delete it for an order that names it whole: one of `slice/case-drafts` (`moving`), two of `slice/public-read` (`deleted`), three of `slice/docket` (`going-on`, `orders`, `told`).

## Owes

- `slice/docket`, `slice/case-drafts`, `slice/contradiction`: this landed before `claude/w4-capture-users-slices`, `w4-capture-users-rest` and `w4-organisations`, by the coordinator's word. Each of the three merges it in, and makes the three worlds, `test/workers/world.ts` in each package, give every family its own handles:
  - *Capture* (the two branches of its users): `const capturing = value(startCapture({ ... }))` becomes `startCaptureFamily`. In the call of `startSourcesFamily`, the line `capture: { capturing, gathering: capturing, withholding: capturing, waitingFiles: waitingFiles(capturing) }` becomes what that starter answered, and the import of `waitingFiles` goes. Those are the only places that this unit added; the others that take capture's handle in these worlds are as they were.
  - *Organisations* (`claude/w4-organisations`): the call of `startOrganisations` gets what the landing asks and loses what it drops, `contribute` among it; `startAnalysisFamily`, just below it, is given `organisations` as it is, until the landing of `substrate/analysis` drops that field.
- `slice/restore`: its world gives the public door `docket: publication`, one line, since main would not compile without it. It takes `startPublishedFamily` with the next unit, `w5-users-rest`, and gives the family's own `docket` then.
- `slice/docket`, `slice/case-drafts`: the `seen` of their kinds of inbox item, asked for a member who is away too ([`w5-sources-contracts.md`](w5-sources-contracts.md)), is a change of a promise, and stays owed before `intake/source-parts` lands.
- `slice/public-read`, `test/workers/deleted.cases.ts`: the first case still deletes an edition as unlawful to hold and looks at the ground its stamp gives. It goes over to an order with the second landing of publication, when that ground goes.

## Must act

- `slice/docket` `DocketStart`, `startDocket` -> none: `app/plane` and its own world give both handles here.
- `slice/docket` * -> none: the declaration names two dependencies more, and the citations of `mtb4xp` have its title of today; both promise the same.
- `slice/public-read` `PublicReadStart`, `startPublicRead` -> none: `app/plane` and the worlds of `slice/public-read`, `case-drafts` and `restore` give the handle here.
- `slice/public-read` * -> none: the declaration names one dependency more, and the citations of `mtb4xp` have its title of today; both promise the same.
- `slice/case-drafts` `CaseDraftsStart`, `startCaseDrafts` -> none: `app/plane` and its own world give the handle here.
- `slice/case-drafts` * -> none: the declaration names one dependency more, and promises the same.
- `slice/public-docket` `anyFindingWithheld` -> none: it is passed on besides what was, and its one user takes it from here.
