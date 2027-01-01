# `sm-b28-split`: what an event says stands beneath `substrate/time`, in `substrate/event-forms`

By [`event-forms.md`](../../splits/event-forms.md).

## Must act

- `substrate/time` `Attestation`, `AttestationId`, `AttestedBy`, `DatedFactId`, `EventId`, `EventKind`, `EventRelation`, `EventRelationKind`, `EventStatus`, `Participant`, `ParticipantId`, `Role`, `Where` -> none: with `Event` they are passed on from `substrate/event-forms` under their names, word for word.
- `substrate/time` `EventDetails` -> none: its comment alone.
- `substrate/time` `EventPutRight`, `EventBefore` -> none: `undone` is new, what was withdrawn of an event that had reversed or amended this one; `withdrawn` has the shape it had, under a name. `ui/subjects` alone reads them, and is changed here.
- `substrate/time` `EventWithdrawal` -> none: `documents` is new, those that the withdrawn attestation rested on. `substrate/time` alone makes one.
- `substrate/time` `knownBy`, `eventKnownAs`, `keptAt`, `eventsBefore` -> none: new. A package that keeps something by an event's id writes it by `eventKnownAs` and `keptAt`, and tells it by `knownBy`; those that do are changed in the same pull request.
- `substrate/event-forms` * -> none: the types came from `substrate/time`, and whoever uses them takes them from there.
