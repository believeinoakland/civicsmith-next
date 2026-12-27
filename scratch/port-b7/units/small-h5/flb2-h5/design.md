# nn54fvwh1 (with npddn0jnw): what the feed tells of a determination's rests

`DeterminationsChanged` gains `restsOnUnpublished: boolean | null`: whether, from this change on, the determination rests on a held finding not yet published, just as its `rests` reads then (`from: "held"`). `null` only on a row from before the column. Told on every row, so that no user must know which kinds bear on it. One place works it out: `tell` (feed.ts), in the change's own transaction, over the findings of the latest look, each read as `findingNow` reads it, not by the arm kept, which the consumer moves later.

| Written by | Row | The field then |
|---|---|---|
| determine | made | the new one's findings |
| supersede | superseded (earlier), made (new) | the earlier's own, unchanged by it; the new one's |
| reevaluate | settled | the findings of this look: they are kept BEFORE the row is told (today after: it would read the new look as resting on nothing) |
| consequence, addressed, cure, end of a cure, expunge, cure_moved | theirs | as it stands: a held case may be out already, with republished to come |
| consumer: takeEditions | republished | once, AFTER every pin of the determination moved: false, or true where another held case is still not out |
| consumer: noteStanding | unsettled, settled | as it stands, after takeEditions. A void check is not published: true |

Published later with no act: `republished` tells it, but not
- of a determination that another took the place of (npddn0jnw): told now;
- where a look or a superseding comes between the publishing and the round: the earlier look's finding is moved with no row, and `settled: true` on another held finding hides that it was out meanwhile. Both acts take the editions first, in their transaction, so republished is told before settled, superseded and made.

Table `changed`: step 2 adds the column, nullable, no default.
Contract: internal feed; whoever answers a member by the field judges first whether they may see the determination.
