**27 December 2026, claude/sm-b4-docket (965, the second mend):** `textsTogether` answers more, so taken as well: of the reserve `zpzwpr` and `p49erd` of `recordKnownThrough` and `q8750j` of `writeOverride` and `overridesAt` (as claude/sm-b4-p2 has them); and, not in the list, the cites `aj7pvs` of `TextIn` (it stays on `keptTexts` just above) and `5cajqx` of `normsByDocument` (it stays on `keptTexts`), and `5cajqx` and `7twzkr` of `versionInForce` (they stay on `inForce`). Merged by trial with claude/sm-b4-p2 (99,180 bytes) that gives about 99,890: whoever merges second counts again.

**26 December 2026, claude/sm-b4-docket (965, the mends):** taken there, word for word as claude/sm-b4-p2 has taken them, so that the two merge: `TemporalRole`, `RoleClaim` (its first line), `Target`, `SourceMatch`, `Copy`, `ForceHeld`, `inForce` (a hidden version), `declareNorm` ("never edited"), and of the reserve the cites `rp75ea` of `isMeasure` and `vnn0g9` of `withdrawFact`. Added: `textsTogether` and `kept` of `NormChanged`. With both branches merged by trial the contract has about 99849 bytes, so claude/sm-b4-p2 has no more than 151 left; two comments conflict (`inForceAt`, whose cite `z17m3g` goes, and `NormChanged`, which takes both sentences).

**As of 26 December 2026, 22:11 UTC:** pull request 941 took about 244 bytes of section 1: `NORM_ID` (order of declaring), `NormKind` (no contracts source), `RoleClaim` (its second line alone), `withdrawFact` (two repeats), `BesideHold` (held by that package alone). With 952 and 941 the contract stands at 99,900 bytes. The rest of this list is untouched: about 790 bytes, and the reserve of 1,340. Of it the docket's unit needs about 200 to 300, the unit on norms and time about 900: each takes only what it needs and names it here below the line.

# How `substrate/norms`' contract is shortened for the second half of unit P

## The answer

**Yes, it is enough, and no cut of the package need be drawn.** The sentences below give 1,036 bytes; the unit adds about 900 (an estimate, from the sentences drafted below; the note's name isn't known yet).

| Contract the unit starts from | Bytes | After the cuts | With what the unit adds | Free under 100,000 |
|---|---|---|---|---|
| claude/sm-b3-p1 today (as `main` and claude/sm-b3-k) | 98,237 | 97,201 | about 98,100 | 1,900 |
| **with 941** (claude/sm-b3-y2), which the unit waits for | 99,383 | 98,347 | **about 99,250** | **about 750** |
| with 941 and claude/sm-23-e, should that land first | 99,929 | 98,900 | about 99,800 | about 200 |

- 99,383 is the contract of 941, not of claude/sm-b3-p1: 941 isn't in that branch yet.
- claude/sm-23-e has shortened many comments itself and added items. Merged by trial with 941, one comment conflicts (`normsChangedAfter`); 99,929 is with 941's words there. Each sentence below stands in both, so the list holds either way.
- **In the third case take the reserve too** (1,340 bytes, below): 200 free is too little for mends after the blind check.
- If the unit's own text comes to more than 1,300 bytes in the second case, take the reserve as well. Only if both together don't do, write to Arch before a cut is drawn.

Bytes are what the file loses once the comment is wrapped again at 120 columns, measured by a script on 941's contract, one after another. Nothing was changed on a branch, and no check was run on the shortened text.

## 1. Said by another comment of the contract: 660 bytes

| Item | Sentence as it stands | What is left of it | Who else says it | Bytes |
|---|---|---|---|---|
| `NORM_ID` | "An id orders nothing: norms are listed in the order they were declared." | "An id orders nothing." | `normsOfKinds`, `normsIn` and `openNorms`: "in the order they were declared" | 50 |
| `NormKind` | "A contracts source in the profiles is no kind of norm." | nothing | `SourceMatch`: "a contracts source is never matched"; and the closed list just before names none | 59 |
| `RoleClaim` | "A role a layer claims: only the claiming layer's acts write relations of it." | "A role a layer claims." | `writeRelation`: "the kind must be one the hold's layer claimed or added", and "A relation of a claimed role is written only so, or as a proposal of one is taken up" | 54 |
| `RoleClaim` | "; a relation outside them is refused" | nothing | `RelationEndsRefused`: "An end's kind is not one the kind's registration allows" | 40 |
| `declareNorm` | "`corrects` is `true` for a correction of the norm superseded, which opens the passages of that one it keeps no more (`keptTexts`), and `false` for a later edition or a newer copy, which opens nothing. It is said where that norm holds a text kept inside the team, and only there (`CorrectionRefused`); left out, it is `null`." | "`corrects` is `true` for a correction of the norm superseded and `false` for a later edition or a newer copy; `keptTexts` says what each opens, and `CorrectionRefused` where it is said. Left out, it is `null`." | `keptTexts`, second paragraph; `CorrectionRefused`; the title of `aj7pvs` | 119 |
| `inForce` | "A version or an overriding norm the call may not see is neither read, applied nor named (`NormUnknown`)." | nothing | `NormUnknown`: every row that names a hidden norm "is neither answered, applied nor counted by any read or act" | 109 |
| `versionInForce` | "A known-through record whose source lies in a text kept inside the team is read in the scheduler's call as in a member's (`portionOf`)." | "A text kept inside the team is read as `inForce` reads it." | `inForce`, whose sentence on the scheduler's call names known-through records | 77 |
| `inForceAt` | "Takes a norm or an instrument's key, a portion's path or `null`, and a date, and answers what was in force." | "Answers as `inForce` does, of a norm or an instrument." | `InForceAsk` and `inForce` | 53 |
| `withdrawFact` | ", and withdraws it, kept with who, when and why, as the caller's act. Nothing about norms is edited or removed." | ", and withdraws it, as the caller's act." | `Withdrawal`, the item before; and the title of `vnn0g9`, cited on the item | 71 |
| `BesideHold` | "Held by that package alone." | nothing | `registerBesideNorms`: "answers the one hold. Filled once, by `substrate/norm-binding`'s own start" | 28 |
| | | | **together** | **660** |

## 2. Said by the title of an entry cited on the same item: 376 bytes

The titles stay, and the entries bind; so nothing is taken from what is promised. These are the weaker cuts: a reader finds the words in the line of the cite alone.

| Item | Sentence as it stands | What is left of it | Who else says it | Bytes |
|---|---|---|---|---|
| `TemporalRole` | "Each bounds the version it acts on at its effective date." | nothing | the title of `pegwa2`, cited on the item | 58 |
| `Target` | "The norm never computes whether it was met." | nothing | the title of `xxjdjy`, cited on the item | 47 |
| `Copy` | "A difference between the two is answered, never resolved." | nothing | the title of `tzbdcr`, cited on the item | 58 |
| `SourceMatch` | "A declared kind or issuer that differs from the source's is kept as declared, and the difference named here." | nothing | the title of `wxcd3j`, cited on the item, and the field `differs` | 113 |
| `declareNorm` | "A declaration is never edited: a correction is a new norm superseding the old." | nothing | the title of `d369t4`, cited on the item | 81 |
| `ForceHeld` | "; withdraw it first" | nothing | the title of `kz2nzc`, cited on the item | 19 |
| | | | **together** | **376** |

## Looked at, and left

- "A portion, an override and a known-through record of a text kept inside the team are read in the scheduler's call as in a member's" (`inForce`): once that of `versionInForce` is shortened, it is the only one that says so.
- "it is never revised, but to take out what an expunged document said" (`NORM_BUNDLE`): the one place that names the exception.
- The second paragraph of `keptTexts`: every case in it is a promise of its own.
- "What rests on a passage or an event the call may not see is answered as if not held" (`Norm`): the reads rest on it.
- `normsOfKinds` and `relationsOf` on positions: each names its own refusal.

## 3. Reserve: 1,340 bytes, cite lines that repeat

An act and the type it answers, or two neighbours, cite the same entry. The entry stays cited on the first, and in `src/`. Not sentences, so only if needed; `canon package-keys` keeps its list, since no key goes.

| Taken from | Key | Stays on | Bytes |
|---|---|---|---|
| `isMeasure` | `rp75ea` | `Measure` | 138 |
| `withdrawFact` | `vnn0g9` | `Withdrawal` | 104 |
| `recordKnownThrough` | `zpzwpr`, `p49erd` | `KnownThrough` | 99, 138 |
| `holdPortion` | `7vq4xv` | `HeldPortion` | 106 |
| `holdPortion` | `fgppdq` | `PortionNotInText` | 77 |
| `recordForce` | `kz2nzc` | `ForceHeld` | 108 |
| `recordForce` | `knmvac` | `TextNotHeld` | 105 |
| `InForceAnswer`, `inForceAt` | `z17m3g` | `InForceReason` | 84, 84 |
| `writeOverride`, `overridesAt` | `q8750j` | `Override` | 128, 128 |
| `Period` | `wa4gnv` | `PeriodBound` | 41 |

The cuts of section 2 lean on titles: `xxjdjy`, `tzbdcr`, `wxcd3j`, `d369t4`, `pegwa2` and `kz2nzc` must stay on the items named there. `kz2nzc` stays on `ForceHeld`, as the table has it. `vnn0g9` goes from `withdrawFact` only here, and then `Withdrawal` just above says it.

## What the unit adds, as drafted

| Where | Words | Bytes |
|---|---|---|
| imports | the note's type, from `kernel/passages` | 19 |
| `Norm` | the field `removed` | 44 |
| `Norm` | "`removed` tells that something read in a file that its document has no more was removed, and the day, of the norm's own or of a fact beside it, to whoever sees that document." | 179 |
| `PeriodBound`, `InForceReason` | an optional `removed` on "not stated", and a sentence | about 170 |
| `normsFollowExpunged` | "What was read in a file that gave way while its document stays is shown to nobody from that moment, and goes so too; what is read in the copy stays." | 153 |
| `NormChanged` | "or its file gave way" | 23 |
| `keptTexts` | "So does a passage read in a file that its document has no more." | 64 |
| `openNorms` (search) | "What went with a file leaves the norm to be found by the rest." | 63 |
| cites | `tnxf4b`, `xr88q9` | 175 |
