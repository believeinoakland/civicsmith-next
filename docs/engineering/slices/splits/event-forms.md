# How what an event says is parted from `substrate/time`

*Built on 1 January 2027. Sizes are measured from the contracts.*

- **Two packages:** `substrate/time` **91,045 bytes** (from 99,991, of 100,000), every act, read, refusal and table; and beneath it `substrate/event-forms` **10,942**, what an event says. Types alone go, 14 of them, word for word with their comments and cites. No code moves, no table, no handle.
- **Nobody who uses time changes a line,** for it passes the forms on, as `substrate/datasets` and `substrate/obligations` do theirs. The lists in the tests of `edge/words` and `app/plane` name the new package.
- **Why now:** nine bytes were left, and several changes wait to add to the contract.
- **Worst cost:** a third contract to look in beside `time` and `calendar`, and an entry in the canon.

**What goes:** `DatedFactId`, `EventId`, `EventKind`, `EventStatus`, `AttestationId`, `AttestedBy`, `Attestation`, `Role`, `ParticipantId`, `Participant`, `EventRelationKind`, `EventRelation`, `Event`, `Where`. `DatedFactId` goes along because an attestation names it: left in `time`, it would close a cycle.

**What stays:** dated facts themselves, `EVENT_ID`, every refusal, what an act takes (`AttestationGiven`) and what one read alone tells. Where a new item goes: what an event, an attestation, a participant or a relation says of itself goes to the forms; anything else to `time`.
