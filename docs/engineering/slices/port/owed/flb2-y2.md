# `flb2-y2`: whom a changed rule is told to

The second of the two units of [`flb2-y-what-moved.md`](flb2-y-what-moved.md), after [`flb2-y1.md`](flb2-y1.md). It takes the notices `nn1h913mj` and `njyba7fef` (`slice/determinations`) and `nxh1d8dm8` (`substrate/norms`).

- `substrate/norms` and `substrate/norm-binding` answer of each change of their feeds, by its position, whether a call may be told of it (`normChangesSeen`, `bindingChangesSeen`, in the form `ChangesSeen` of `substrate/time`). Norms tells once, from its consumer's run, of what goes with an expunged document: a relation, an override or a known-through record as withdrawn, and a norm whose period, copy or basis rested on it as expunged. Each counts towards a determination's fall.
- `slice/determinations` marks a norm beside itself (`NormShown.changed`), and says `norm_reads_otherwise`, for whoever may be told of a change since the last look: found by all on which the norm's application turns, the other versions of its instrument among it, as that reads now and as the look pinned it. A move never sets `withheld`. A cause of a fall is told to whoever sees its finding or its norm; what goes with one document counts as one change towards a fall. A look settles by name what its member was told; the rest stays told to others, also where another determination takes the place of this one.
- `slice/success-records` asks the same owners for its `flagged`.
- `substrate/time` answers by which documents an event was attested, those gone among them (`eventAttestedOnce`), so that who could once see an event is judged by the record alone.

Otherwise than the design says:

- `substrate/norms`, `substrate/norm-binding`: nothing is kept with a change of how its events were seen. Time keeps the document of every attestation though it is expunged or purged, so whoever could see an event as it went is told, whoever made the change.
- `substrate/norms`: a change that an expunging made names the document (`NormChanged.expunged`). A norm whose period, copy or basis rested on two that went is told of twice, and only to who could see all of the bound, the copy's statement or the basis that it lost.
- `substrate/time`: with each cascade is kept by the going of which documents it was set off, if by any (`eventMovesGone`). So a move of an event is a removal's only where it is its own, and two changes are never counted as one.
- `slice/determinations`: an adoption or an imposition whose document is gone is found by what the look pinned, and is told and counted at once, since `bindingsChangedAfter` tells nothing of it until `claude/sm-22-l` lands. Once that feed tells of one, it is told by the feed alone; and of one that was gone by a look, what the feed tells after it is passed over. So it holds with #940 and without.
- `slice/determinations`: no day is kept that a document may state. A look pins, by id, the known-through records that had a version known in force on the act's day, and what the norms' answers name. The day of the act isn't pinned either.
- `slice/determinations`, `slice/success-records`: what somebody wasn't told of outlives their act, whichever: a look, a determination, a part of the harm or a success in another's place; of a norm, a flag, a figure, a question, an edition and a copy alike (`src/shown.ts` of determinations). What moved under a question is told by its causes, by name, so that one settled isn't told again when a hidden one moves.
- `slice/determinations`: a flag under which nobody can be told of anything more is cleared by the consumer, as `slice/project-journal` does.

## Must act

- `substrate/norms` * -> none: `slice/determinations` is brought into step here; whoever else reads `normsChangedAfter` goes by the ids of the norms alone, or by declarations, and so takes an expunged one in as any other change, and passes over `expunged`, which no package makes up.
- `substrate/norm-binding` * -> none: only the comment of `bindingsChangedAfter` changes, and `bindingChangesSeen` is new.
- `substrate/time` * -> none: `eventAttestedOnce` and `eventMovesGone` are new.
- `substrate/organisations` * -> none: a sentence of `officesReadFor` says that how an office is read is hidden from nobody.
- `slice/determinations` * -> none: `NormShown` gains `changed`, which no package makes up; a moved day of the act is told as `event_moved` alone, and nobody goes by `flagged` for it; `DeterminationsStart` gains `reading`, which `app/plane` and `tools/world-actions` give here; `figureNow`, given what stood, answers as `pin` what this member's look settles, and only `slice/success-records`, brought into step here, asks for it.
- `slice/success-records` * -> none: a sentence of `SuccessShown` says that another in its place settles what its member was told.
