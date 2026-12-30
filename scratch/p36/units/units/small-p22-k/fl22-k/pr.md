## `fl22-k`: a norm, a proceeding or a contract stands without the passages of a document that was expunged, in its history too

**What it does.** `substrate/norms`, `judgments` and `contracts` kept what they had read out of a document after it was expunged. Each now has a consumer made by `whenExpunged` of `kernel/passages`, at phases 32, 26 and 32, and `app/plane` registers all three at startup.

- `norms`: each passage of the document becomes the document's id alone, in eight tables and in `norm.json`. The dates it stated and the parts of a detail resting on it go. The norm's bundle is written anew, and its earlier versions that name the document go.
- `judgments`: the caption, the number and the description go from every version of a facet whose caption was in the document. Number and description then read empty, and are left out of the label, until a member corrects the facet.
- `contracts`: the same as norms in a contract's bundle, with the period's dates that such a clause states, and in what a subcontract cites. Who held an old clause is written with it first.
- `kernel/record`: `expungeHistory` and a mechanical revision take `follows`, the document whose expunging they follow. The record reads the ground and the member from the tombstone of that document's whole history, and finds the versions that name the document. `wholeExpunging` tells that act, after a purge of the document too.
- `kernel/passages`: `whenExpunged` reads the act from `wholeExpunging`, so a document purged before the first firing loses its words as well.

No read of a norm or a contract answers otherwise than it has since the document was deleted: a portion so emptied is `portion_unknown`, never one that requires nothing.

**How it was checked.** `pnpm check` of `kernel/record`, `kernel/passages`, `substrate/contracts`, `substrate/judgments` and `app/plane` passed on the last code, and `kernel/record-forms` type-checks (it has no tests). In `substrate/norms` one case first met a storage timeout under load; the package then passed whole when run alone. `main` was merged in twice afterwards without a conflict. Of this unit's packages it had changed `app/plane` alone, which type-checks since; its tests were not run again and are left to `ci`. A blind check found seven faults, all mended. The mends (`1658c7280`) were read once more by the worker that landed the branch, which found no fault in them; they had no second blind check.

**Contract changes, and who must act**

- `norms`: `normsFollowExpunged` is new; `app/plane` calls it here. `NormsUnderHold` and `normsExpungedUnderHold` are new; `app/plane` gives the second to `registerRemovedUnderHold` once `slice/litigation-holds` has its code on `main`. `NORM_BUNDLE` changes in its comment; nobody must act.
- `judgments`: `judgmentsFollowExpunged` is new; `app/plane` calls it here. `JudgmentsUnderHold` and `judgmentsExpungedUnderHold` are new; `app/plane` acts as for norms. `ProceedingFacet`, `ReporterCitation`, `RegistrationRefused` and `JUDGMENTS_PACKAGE` change in their comments; nobody must act.
- `contracts`: `contractsFollowExpunged` is new; `app/plane` calls it here. `ContractsUnderHold` and `contractsExpungedUnderHold` are new; `app/plane` acts as for norms.
- `kernel/record`: `wholeExpunging` is new; `kernel/passages` reads it here. Nobody must act.
- `kernel/record-forms`: `HistoryExpunging` and `Revising` may take `follows`; `ExpungingUnauthored` and `VersionUnknown` change in their comments. Every caller there was is answered as before; nobody must act.
- `kernel/passages`: `whenExpunged` changes in its comment; nobody must act.

`canon merged --dry-run` agrees: three contract notices, all to `app/plane`, for the three `...ExpungedUnderHold`.

**Technical decisions** (the text of a harvest map §6 item, decided by the session under Bob's delegation; none of it his words)

> Once a document is expunged, `substrate/norms`, `judgments` and `contracts` take out what they read from it, in their bundles' history too. (1) The document's id stays where a passage stood, so every read still judges its sight by it; the tradeoff is a row that still says, to nobody, which document it rested on. (2) `kernel/record` lets the scheduler do this only by naming the document (`follows`): it reads the ground and the member from the document's own tombstone, takes each version before the live one that names the document, and lets a mechanical write change files only over a version that names it. The tradeoffs: a version naming the document by its id alone goes too, and which words came from the document is left to the owner. (3) A proceeding's number and description go with its caption, and nobody is told. (4) Where a passage is one field of a list's member in a norm's detail, the whole member goes; the tradeoff is that a judgment is no longer found by a citation that only the expunged text stated. (5) Reading of `5qbxm3`: rows of no bundle go by the whole store's hold; the tradeoff is that any hold in the team keeps them from a removal as confidential. (6) Rows added again keep their `place`, and are listed by it. (7) Contracts finds what it holds by reading every contract's terms, for each page of deletions; the tradeoff is speed with very many contracts, not measured.

**In the canon:** `ja743p` is folded (change crrhar3as), and gains: "One operation may do more, and only to remove: where a member has expunged a document, the operation that takes out of a bundle what was read from that document, which the bundle names, may take it out of the bundle's files too." [LANDER, from the coordinator: so it may only remove, never rewrite. See in kernel/record and kernel/record-forms that the code holds it to that; mend it if it doesn't, and take this bracket out. If 888 is not on main yet when you are ready, this one goes first.]

**Notices met whole, to be closed by this pull request:** `nk29qkpb8` (norms), `n6x6sw42v` (judgments), `nmk948zbq` (contracts; its first half, the focus reader, is on `main` already), `ng4zddcz1` (`kernel/record`).

**Known faults:** none of its own.

**Left open:** on this unit's packages, `nhekq2s1j` (norms) is mended on `claude/sm-22-b`; `nqfe2g4ne` (`kernel/record`, `focusOf`) and, on norms, `n1jefq0qm`, `n3qty8m6p`, `nv4a1nm3n` and `nyy9xds6b` (item 882) were raised since it began and are not met. The norms contract is 96,491 bytes, over the 95,300 aimed at and under the bound of 100,000.

**Questions for Bob:** none.
