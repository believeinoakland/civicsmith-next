## `fl22-k`, `fl22-q`: a norm, a proceeding or a contract stands without the passages of a document that was expunged, in its history too

**What it does.** `substrate/norms`, `judgments` and `contracts` kept what they had read out of a document after it was expunged. Each now has a consumer made by `whenExpunged` of `kernel/passages`, at phases 32, 26 and 32, and `app/plane` registers all three at startup.

- `norms`: each passage of the document becomes the document's id alone, in eight tables and in `norm.json`. The dates it stated and the parts of a detail resting on it go. The norm's bundle is written anew, and its earlier versions that name the document go.
- `judgments`: the caption, the number and the description go from every version of a facet whose caption was in the document. Number and description then read empty, and are left out of the label, until a member corrects the facet.
- `contracts`: the same as norms in a contract's bundle, with the period's dates that such a clause states, and in what a subcontract cites. Nothing is added to the bundle.
- `kernel/record`: `expungeHistory` and a mechanical revision take `follows`, the document whose expunging they follow. Such a revision may only take something out of a file, never add or change anything there, a name written twice in one JSON object included: `fields_undeclared` otherwise (`src/removal.ts`). The record reads the ground and the member from the tombstone of that document's whole history, and finds the versions that name the document. `wholeExpunging` tells that act, after a purge of the document too.
- `kernel/record`, `focusOf`: asked through a team-wide package's hold, it now finds a bundle that a project's own scope holds and answers that project, so a litigation hold reaches only what is its project's. Where the projects can't be read it is `focus_unknown`, which a hold's check takes for covered. A hold opened on one project still finds nothing of another.
- `kernel/passages`: `whenExpunged` reads the act from `wholeExpunging`, so a document purged before the first firing loses its words as well.

No read of a norm or a contract answers otherwise than it has since the document was deleted: a portion so emptied is `portion_unknown`, never one that requires nothing.

**How it was checked.** `pnpm check` of `kernel/record`, `kernel/record-forms`, `kernel/record-declared`, `substrate/contracts` and `substrate/norms` passed on the last code; `kernel/passages` and `substrate/judgments` passed before and are unchanged since; the whole program type-checks. `app/plane`'s tests are left to `ci`. A blind check of the first part found seven faults, all mended. Those mends that came last, `focusOf`, that a write only removes, and what `substrate/contracts` changed for it were read by a second worker, who found one fault: a file of JSON could write a member's name twice, and the first, which parsing drops, said something new unseen. It is refused now, with a case, and `kernel/record` was checked again. After `main` (up to 903) was merged in, the whole program type-checks again. This lands before 888, which takes `main` in afterwards.

**Contract changes, and who must act**

- `norms`: `normsFollowExpunged` is new; `app/plane` calls it here. `NormsUnderHold` and `normsExpungedUnderHold` are new; `app/plane` gives the second to `registerRemovedUnderHold` once `slice/litigation-holds` has its code on `main`. `NORM_BUNDLE` changes in its comment; `NORMS_READINGS`, `startNorms`, `BesideNorms`, `registerBesideNorms`, `NormTaking`, `takeUpInNorms` and `relationToPropose` say the same in fewer words; nobody must act.
- `judgments`: `judgmentsFollowExpunged` is new; `app/plane` calls it here. `JudgmentsUnderHold` and `judgmentsExpungedUnderHold` are new; `app/plane` acts as for norms. `ProceedingFacet`, `ReporterCitation`, `RegistrationRefused` and `JUDGMENTS_PACKAGE` change in their comments; nobody must act.
- `contracts`: `contractsFollowExpunged` is new; `app/plane` calls it here. `ContractsUnderHold` and `contractsExpungedUnderHold` are new; `app/plane` acts as for norms.
- `kernel/record`: `wholeExpunging` is new; `kernel/passages` reads it here. Nobody must act.
- `kernel/record-forms`: `HistoryExpunging` and `Revising` may take `follows`; `ExpungingUnauthored` and `VersionUnknown` change in their comments. Every caller there was is answered as before; nobody must act.
- `kernel/record`: `focusOf` changes in its comment, to what it now does; nobody must act.
- `kernel/record-declared`: `EveryProjectReader`, `registerEveryProjectReader`, `FocusUnknown`, `MechanicalWriter` and `FieldsUndeclared` change in their comments; nobody must act.
- `kernel/passages`: `whenExpunged` changes in its comment; nobody must act.

`canon merged --dry-run` agrees: three contract notices, all to `app/plane`, for the three `...ExpungedUnderHold`.

**Technical decisions** (the text of a harvest map §6 item, decided by the session under Bob's delegation; none of it his words)

> Once a document is expunged, `substrate/norms`, `judgments` and `contracts` take out what they read from it, in their bundles' history too. (1) The document's id stays where a passage stood, so every read still judges its sight by it; the tradeoff is a row that still says, to nobody, which document it rested on. (2) `kernel/record` lets the scheduler do this only by naming the document (`follows`): it reads the ground and the member from the document's own tombstone, takes each version before the live one that names the document, and lets a mechanical write take something out of files, and only over a version that names it. The tradeoffs: a version naming the document by its id alone goes too, and which words came from the document is left to the owner. (3) A proceeding's number and description go with its caption, and nobody is told. (4) Where a passage is one field of a list's member in a norm's detail, the whole member goes; the tradeoff is that a judgment is no longer found by a citation that only the expunged text stated. (5) Reading of `5qbxm3`: rows of no bundle go by the whole store's hold; the tradeoff is that any hold in the team keeps them from a removal as confidential. (6) Rows added again keep their `place`, and are listed by it. (7) `focusOf` looks in every project's scope for a team-wide package's hold alone; the tradeoff is that an id held nowhere asks every project, not measured. (8) Contracts finds what it holds by reading every contract's terms, for each page of deletions; the tradeoff is speed with very many contracts, not measured.

**In the canon:** `ja743p` is folded (change crrhar3as): "One operation may do more, and only to remove". The code holds it to that: of a file that holds JSON, members and items may go, or `null` stand for a value; of any other, words may go.

**Notices met whole, to be closed by this pull request:** `nk29qkpb8` (norms), `n6x6sw42v` (judgments), `nmk948zbq` (contracts; its first half, the focus reader, is on `main` already), `ng4zddcz1` and `nqfe2g4ne` (`kernel/record`). The fold of `ja743p` raised `nfmzvtbd3` (`kernel/record`) and `n6nye132s` (`kernel/record-declared`), which this code meets too.

**Known faults:** none of its own.

**Left open**, and landed past:

- `nhekq2s1j` (norms, `NormChanged`): a flaw in what the feed tells of a relation, which this doesn't touch; mended on `claude/sm-22-b`.
- `n1jefq0qm`, `n3qty8m6p`, `nv4a1nm3n`, `nyy9xds6b` (norms, item 882): a new requirement, another unit's, which waits for this landing.
- `nskt0cra0` (`app/plane`): registers other packages' consumers; unit M's. This unit's own three are registered here.
- A clause of a contract held before files said who held it is no longer named by a search for a document once its history goes, as after any expunging. Reading: no store of this program holds one.
- `nxh1d8dm8` (norms, `normsChangedAfter`): what goes from a norm when its document is deleted is told by no feed; it was so before this, and Port B's second unit of `nn1h913mj` takes it.
- The norms contract is near its bound of 100,000 bytes, so it was brought down here from 96,491 to 94,595: shorter comments, and its own files taken by `import * as`, which changes no item and raises no notice.

**Questions for Bob:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018Bhceer4LJ92To82zpmQx6
