# `w10-docket`: `slice/docket`, what members file about a published case, written anew from its contract

The package is whole: every item of its contract has its code, and `src/later.ts` is gone. It lands with `slice/docket-inbox` and `slice/docket-signing`, by `claude/w10-docket-family`.

## Met

From [`w10-docket-contracts.md`](w10-docket-contracts.md), its rows on `slice/docket`:

- `slice/docket`: one way to file (`foreseeFiling`, `fileFor`), with `judgeOutline`, `filingOfItem` and `subjectsNamed`; the three tables of the head, each as data once, and a test that walks each; the two slots (`registerPlacings`, `registerFilingExpunged`); `pressureOf`; `over` in `docketExpungedUnderHold`; and in each refusal what it names.
- `n8yhy393x` (`FilingExpunged`): what goes with an expunged filing is handed `hold`, what the litigation hold's check answered, by which it is expunged with a tombstone.
- Notices of `slice/docket` met in what this piece judges, to be closed by the family's pull request, each with what `slice/docket-signing` or `slice/docket-inbox` still adds:
  - `naw8jef0m` (`37xj01`): a member is asked by which arrival a response came where several fit.
  - `nrfdfpwrn` (`39yen6`): a withdrawn response stays owed, is declined for nothing, and may go as `withdrawn` alone, with the day. The entry is signing's.
  - `nv5nq3h98` (`eft97f`), `ng6t9m0y6` (`71d1gb`): `senderUntold` on a filing and in `MayPublish`. Telling the owner before they sign is signing's.
  - `nw64wzkr0`, `nftkqxdkn` (`jp8djv`): a withdrawal given by a source's own secret holds the response and its receipt until a member records it.
  - `n5cqa3wqb` (`xxcn1b`): `mayPublish` tells of what was deleted as unlawful to hold (`unlawful`). The act that lets it in again is signing's.
  - `nwmx1y059` (`yq4kcs`): a response with a person's home address or telephone number goes as a receipt alone, the sender's own too.
  - `nc2c5ew9c`: `HomeDetailsPrinted`; `home_not_looked_for` and `home_to_cover` hold what the team adds.
  - `n0hpsbvde`, `nyfgf1s8y`, `ng4reptpa` (`k8jkfx`): a statement's file that a member supplied, and what the team adds, go as the copy a case would carry; a fingerprint is sealed where another file goes, and of a reaction where a case would seal it.
  - `n5e0wt0r1` (`j69h1r`): the tables' classes and readings.
- `slice/docket`, notices that ask nothing of the code: `nmkxs8sep`, `nc1h47c9t`, `nzbkxxm8v`; `n94a77hjq`, by the contracts' page; and `nab5ntm9r`, `ne7b6y98g`, about court orders, which are out (item 734).

## Owed by others

For `claude/w10-docket-family`:

- `app/plane`: `startDocket` takes what `DocketStart` names, and `tools/world-docket` gives all of it: `gives` with `publicDocket` as `docket`, the store, ops and record of `DOCKET_PACKAGE`. It draws its secret as it starts, so it is started inside no transaction. `restingReader(docket)` goes to `registerRestingReader` of `intake/withholding` under the package's name, before anything is served.
- `slice/docket-inbox`, `slice/docket-signing`: `foreseeFiling` and `fileFor` take one and the same context. `judgeOutline` refuses a reaction said to be the subject's or a holder's with `must_be_listed`, and a statement said to be anybody else's with `no_standing`.
- `slice/docket-inbox`: what it registers with `registerFilingExpunged` expunges the suggestion's words by `gone.hold`, and `suggestion_words` is only added to. That answer is of the document the filing was filed on where all its words were said on that one, and then covers only rows whose bundle column names it; else it is of the whole store.
- `slice/docket-signing`: `document` of `filingFor` is `null` too where a purge took the one in force. `mayPublish` answers `document_gone` of such a filing.
- `slice/docket-signing`: `registerPlacings` before the first `going_on`, which throws without it. What it registers calls `entryMoved` with `stopped` in the transaction it is given, and is called after the words are gone. `weigh` is asked before any transaction, since it may draw the secret of a sealed fingerprint; `mayPublish` writes nothing. A photo marked in the very millisecond in which it is weighed answers `weighAgain`, so a test lets its clock pass between.
- `edge/words`: a refusal's fact `field` comes as a code, one of `Field` in `packages/slice/docket/src/values.ts`: `because`, `case`, `copy`, `document`, `edition`, `from`, `in_place_of`, `note`, `on`, `origin`, `reason`, `received`, `says`, `summary`, `where`, `why`. The others are `size`, `bound`, `edition` and `entry`, each a number. The acts it has no words for: `arrivals_to_name` and `read_filing`, looks.
- `edge/words`: what a member can meet and has no words yet, each with a sentence proposed:

  | Code | Words |
  |---|---|
  | `arrival_unclear` | This document came to the team more than once, or in a way that isn't clear. Say which time this response came. |
  | `copy_not_fitting` | This is a redacted copy the team made, and this filing can't rest on it. |
  | `cause_not_so` | That isn't so of this filing. Choose the reason that applies. |
  | `text_malformed`, also | A reason that stays for good can't begin with a web address. |
  | `sender_withdrew` | Whoever sent this took it back. |
  | `home_not_looked_for` | Nobody has checked this document for a person's home address or phone number. |
  | `home_to_cover`, `to_cover` | A person's home address or phone number in this document still has to be covered. |
  | `photo_unchecked` | Nobody has checked this photo for areas to cover. |
  | `copy_being_made` | The copy that will be published is still being made. |
  | `copy_impossible` | No copy of this file can be published. Bring another file of the same thing. |
  | `not_withdrawn` | No withdrawal of this response stands, or the docket didn't owe it, so there is nothing to say of one. |
  | `withdrawal_listed` | The docket says that this response was withdrawn. |

- `edge/words`, what nobody meets, so types without words: `placings_registered`, `filing_expunged_registered`; and `weighAgain`, which signing answers by weighing again.

## Must act

- `slice/docket` `FilingExpunged` -> `slice/docket-inbox`: `gone` also has `hold`, by which it expunges the suggestion's words, leaving a tombstone.
- `slice/docket` `declineFiling`, `CauseNotSo` -> none: a new code, `cause_not_so`, which the family words in `edge/words`.
- `slice/docket` `FilingNow`, `FilingShown` -> `slice/docket-signing`: `document` is `null` too where a purge took the one in force.
- `slice/docket` `expungeFromDocket`, `fileToDocket` -> none: their comments say of which document the hold is asked, and that what was sent keeps its arrival when it is filed again as from the same.
- `slice/docket` `ExpungedPlace`, `PlacingBar` -> none: their comments say that a filing's expunging takes the notes of its marks, and that a link alone is `copy_impossible`.
- `slice/docket` * -> none: beyond these only comments' wrapping and what each item is bound to changed.
