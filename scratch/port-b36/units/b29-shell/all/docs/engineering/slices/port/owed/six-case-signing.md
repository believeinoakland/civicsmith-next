# `six-case-signing`: `slice/case-signing` with its code

The contract is the paper of [`six-case-signing-contracts.md`](six-case-signing-contracts.md), word for word but for the changes below. The package is started in `app/plane`, over `slice/case-preparation` and `slice/projects` with their code.

## Met

- *Notices:* `nczn60sdx`, `nfkf51p9g`, `n83t174zr`, `ndjefycm8`, `nnkqn7m54`, `n9wn4akjs`, `ntnnz63wk`, all by the contract as the paper has it; and `n3ktxn40b`, by the words of `PUBLISHING_TRIED_HOURS`, which said that something deleted destroys a file, and say now that a document deleted from what is published does.
- *Notice* `n9v8ndzfs`, raised by `ui/case`: `askedToSign`, a look beside `askToSign`, says whether a draft's owners are asked to sign it now, by whom and since when, to a member who has joined the project. An owner on that screen is told so by it, and whoever asked can take it back.
- *"Owes" of the contracts' page,* point by point: the tables; the one function each for where a signing stands, for the last road and for what refuses a case; the digest of the signatures sent; `clearEdition` always given the recorded time.
- `OWED.md`: each document and its signature by the fingerprint the text gives (s-cover-hold); signatures passed on whole (s-device-signatures); `dropCarried` (p9-kernel); `asksPassword` for `signCase` and `goOnPublishing`. *Not met, and not promised:* fetching again the parts of a page that an earlier copy stood in for (521 (1) (d)).
- *Contract, two changes of what it says:* `CASE_SIGNING_PACKAGE` says that why a signing was stopped travels for administrators only. The reason may be that something was judged to tell of a source, which `SigningStands` tells to nobody but an owner who may see all of the case. And `askToSign`: an asking whose draft is set aside is told to nobody and stands again once the draft is taken up, where the paper had it ended for good. `slice/case-drafts` says whether a draft is set aside now, and not whether it was between two looks, so the paper's promise could not be kept.
- *Words:* `edge/words` has those of this package's acts, items, refusals, facts and codes. Those of `slice/case-checks` and `slice/case-preparation` told as facts (`check`, `want`, `state`) are those packages' own, unsoftened. For that, `refusalWords` looks for a fact's code first in its owner's vocabulary of what the fact is called (`case-checks.want`): the wants stand there, and one of their codes means something else in `case-checks`.
- *`slice/projects`:* the world of its tests gives `slice/network` a prepared case's readers too (`NetworkStart.worked.preparations`), which it asks for since `slice/case-preparation` has code; the two branches were each written without the other.
- *`slice/restore`:* its test names no table of this package or of its family, so nothing changes there.
- *`tools/world-stances`:* `leaveOpened`, for a world whose package fills `registerOpened` itself.

- *`app/plane`:* `startCaseSigning` with the handles of the three packages it joins, its package, readings, rebuild and items. `registerOpened` of `slice/project-stances` is filled by the start. Nothing else there calls `publishEdition` or what leads to it.
- *`slice/action-dates`,* "Owed by others" of [`w14-action-dates.md`](w14-action-dates.md): `openRequestsFor` is given to `registerOpenRequests` (`src/dates.ts` of `app/plane`), so `ToSign.requests` tells the requests for comment still open.
- *Harvest map item [925](../../../../harvest/rulings/925.md), the rule `qx9bnd`:* what a case withholds the source of, with a signing and with a judgment, was kept by the record's plain digest, for good. It is kept by a mark now, that digest keyed by a secret of the project's (`src/marks.ts`). The secret goes wherever the marks go, for administrators alone (item [936](../../../../harvest/rulings/936.md)), and no answer gives it. What a public edition states keeps its own fingerprints.
- *A text that is sold never travels whole* (item [940](../../../../harvest/rulings/940.md)): nothing to add here. This package carries only the files that the prepared text states, which `slice/case-checks` holds to the passages; and a case prepared before such a text was known is void by `standard_changed`, which `recheck` and `lastLook` find before the signing is recorded and again in the turn that publishes. Files carried until then are dropped.
- *A finding against an office that cites no rule* (`none_cited`, item [938](../../../../harvest/rulings/938.md)): nothing to add here. The statement a key signs over a finding is made by `writeFinding` of `slice/case-document`, which writes it.
- *A case held back for an answer on an office* (`office_answered`, [`fl23-b3.md`](fl23-b3.md)), *or for a file that a member has to open* (`sold_text_check`, [`flb2-docket.md`](flb2-docket.md)): nothing to add here. `recheck` finds what is missing before the signing is recorded and before the edition is made ready; `lastLook` finds an answer given again or removed, an office corrected, and a member's word on a file that changed or no longer holds, in the turn that records it and in the turn that publishes. The signing is stopped by it, and its files are dropped.
- *The tests* run over `slice/case-evidence`, `slice/case-checks`, `slice/case-preparation` and `slice/projects` for real, so a case is prepared, signed and published in them by the acts a member makes.

## Owed by others

- `slice/case-preparation`, `preparedWithheld`: it kept the same plain digests of what a case withholds for good, of a void case too, against `qx9bnd`. Notice: `nwkk4nxer`, met on `main` by [`fl24-c.md`](fl24-c.md).

## Owes

- *Publishing at a set time* is out (item 82), and nothing is made ready for it; [`six-case-signing-contracts.md`](six-case-signing-contracts.md) keeps the list for the day it comes back.

## Decided

Technical (harvest map §6 items 208 and 243), each with its tradeoff.

- *A call carries files for 10 minutes at most,* besides 2 GiB and 5,000 files, and claims the signing for 15. A claim must outlast its holder (`amzw46`), and nothing else bounds how long a slow store takes. *Tradeoff:* over a slow store a large case takes one more call, with the password.
- *A press answers as another one's signing stands wherever a refusal comes after a wait,* since that signing may have ended the check. *Tradeoff:* none known.
- *The last day an unnamed source's material came in* is the latest day by which `hour_told` of `slice/case-judging` judges the case: receipts, custody, the project's record, a member's word, the day of an undetermined author. *Tradeoff:* a later hop of custody or a member's later word puts the day later than the material came, so a time is told by its day where it need not be.
- *A file that the store lost is carried anew in the same call, twice at most in one,* since a store that loses it again needs a while (`dropCarried` of `slice/publication` says a minute). The edition is made ready again after it while the call stays under 45,000 requests to the stores, of the 50,000 it has. *Tradeoff:* each round asks for every file of the case again, so one of 20,000 files goes round twice a call at most; each round finds one file that was lost, so where it lost more, the next call goes on, with the password.
- *Whether an id is the record's* is told by its form (a kind, a year, a core), since the record tells no package which kinds it holds; an entity is a row it answers for. Two kinds have that form, are named in a project's thinking and are nothing the record holds: a project's id and that of an action's date. They are named in `src/thinking.ts` and judged by the id alone. *Tradeoff:* a further kind of that sort stays back until it is named there too. Having the record tell its kinds would end that, and would touch the kernel for two names.
- *A thing is judged at its bundle's version,* which any write to the bundle moves. *Tradeoff:* a question that was only cited to is judged again, though its words are the same.
- *A held reference is linked to the edition in which the other question first came out,* withdrawn since or not, so that a run repeated links to the same one. *Tradeoff:* a reader may come first to an edition that has later ones, which it says itself.
- *What is judged is an id of at most 200 characters with no space,* so that no words are kept. *Tradeoff:* none known.
- *A question that was divided can be in no case after it,* since `slice/citing` closes it for good and refuses to divide one that is published. So a link to the question a finding was divided from comes about only where that question was published by another road, and what is held of one is, as things stand, held for good, told to nobody. The findings beside it are linked. *Tradeoff:* a row for each such finding is looked at after each edition; leaving them out would break the contract the day a divided question can be published.
- *A thing once judged to tell of a source, since a case was prepared, has that case prepared again, whatever was judged of it after.* A later judgment may have been made over another case, or of other words than the case's text has. *Tradeoff:* a judgment made by mistake and taken back costs one more preparing.
- *A case of which it can't be told whether its check is held* is judged by `whatToSign` and `signCase` themselves, over the text that its preparer may read (`readPrepared` of `slice/case-preparation`), so that they say what stands in the way, as a file on its way out. *Tradeoff:* such a case is judged twice in that call.
- *What was published before what follows it was noted* is found by `case-publishing` within the hour, and at once by its signer's next call. *Tradeoff:* a call cut off in that very instant leaves the prepared case open for that long, though its edition is public and reads so.

- *The digest of a signed case's whole text* goes as its signing is stopped, and stays only of an edition that is public. That text quotes documents, and goes itself once something it quotes is expunged; whoever knows the rest of it could test a guess at the words removed (item 925). For the same reason it goes into neither `SigningRef` nor `SigningStamp`: a prepared case has one text for good, so its id and the number say as much. *Tradeoff:* a stopped signing no longer tells which text it was over, but by its prepared case.
- *The files of a signing under way, and its signatures,* name each file by the plain digest that the text states, since the public store and the signature do. Both go with the publishing or the stop, a file's as soon as the store gave it up. *Tradeoff:* a file expunged meanwhile is named here until then.

## Must act

- `edge/words` refusalWords -> none: whoever tells a fact goes on as before, and one whose code has words under the fact's own name now reads in them.
- `slice/case-signing` * -> none: no package on `main` uses an item of it.
