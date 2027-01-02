substrate/event-forms: what an event says stands beneath substrate/time, which passes it on

`substrate/time`'s contract stood at 99,991 bytes of 100,000, and several changes wait to add to it. 14 types go beneath it into a new package that holds types alone.

| `contract.ts` of | Before | After |
|---|---|---|
| `substrate/time` | 99,991 | 91,045 |
| `substrate/event-forms` | none | 10,942 |

- **What goes:** `DatedFactId`, `EventId`, `EventKind`, `EventStatus`, `AttestationId`, `AttestedBy`, `Attestation`, `Role`, `ParticipantId`, `Participant`, `EventRelationKind`, `EventRelation`, `Event`, `Where`, with their comments and cites. A script compared every exported type and value of the old contract: each stands in exactly one of the two, word for word.
- **No importer changes:** `substrate/time` exports them again under their names.
- **`DatedFactId` goes along** because an attestation names it; left behind, it would close a cycle. The dated facts themselves stay, as do `EVENT_ID` (a value) and every refusal.
- **`edge/words` takes one dependency:** its test loads every contract by its package's name. So the lockfile has one link more than time's, there. Its words don't change; `test/read.ts` says that the forms are told as `substrate/time`. `app/plane`'s test lists the package among those that aren't started.
- **The cost:** a third contract to look in beside `time` and `calendar`. Comments in the forms tell how `substrate/time` behaves; both heads say that they change together.

**Checked:** the types of both packages and of `substrate/calendar`, `substrate/obligations` and `ui/subjects`, with all they stand on (206 tasks, none failed); biome. No test was run.

**For the folds (Arch), before this merges:** the entry of `substrate/event-forms` beneath `prhh8k`, a sentence in `y74wrq`, and the levels in `q74d9r`: the text is in `entry.md`. Until the entry is there, `canon package-keys --check` refuses the new package, whose list of keys is empty; then `canon package-keys packages/substrate/event-forms` writes it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5en3Cer3S7AAxNCyXrW
