# flb2-f: the feed of what is done to stages

substrate/calendar: `stagesChangedAfter(calendar, after, limit)` -> { changes: StageChanged[], next }. StageChanged:
position, progression, at, did, and entity + stage (null for `declared`, which touches every instance of the flow).
Own table `stage_change` (append-only, exported, key position), one row an act, written in the act's transaction
(as substrate/norms and obligations; on the rows, as money, would need two places per placing and moves with it).
Position = max(last + 1, now in ms * 1000). It names no document, event or member: an expunging finds nothing in it;
a purge of the store clears it; a complete copy carries it, so positions go on. What was done before the feed is not
told: a consumer that starts later reads the instances themselves first (instancesFor), then follows.

slice/projects: project-moves keeps a position `stages` per project; a change concerns a project if a flow need has its
progression and (declared, or `followed(need)`, the entities the reading itself asks for, holds its entity): then
READING.moved + 1, and project-gaps reads again in the same firing. Rebuild: read on from the feed's end.
No arming needed: the root heals the alarm after each request by every consumer's wake.

| what changes instancesFor's answer | told by the feed | else how slice/projects learns of it |
|---|---|---|
| an item placed | `placed` | |
| an item taken out | `taken_out` | |
| a stage discharged | `discharged` | |
| a discharge withdrawn | no act does it | - |
| a flow declared (first or anew) | `declared` | |
| a flow withdrawn | no act does it | - |
| a decision on a question | no: `decisions` alone, no stage | reads none of it |
| the same placed again, a flow declared the same, a refused act | no: nothing changed | - |
| an event dated, canceled, put off, merged; a proposal in time accepted | no: time's act | the day's reading |
| a connection's letter (a resolution raised/withdrawn) | no: entities' act | the day's reading |
| a source expunged, limited, purged (a placed document or an event's attestation unseen) | no: the record's act | the day's reading |
| a definition's basis withheld after an expunging | no: moves no stage (a document's basis judges none) | - |
| the local calendar corrected, a norm's force | no | the day's reading |
| time alone | no | the day's reading |
(not of instancesFor: an amount, a relation -> the day's reading, as before)
