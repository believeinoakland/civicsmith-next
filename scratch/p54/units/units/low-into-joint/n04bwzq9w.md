# n04bwzq9w: what an AI is told of a line whose start or end can't be told (for Arch, 2 January 2027)
Drawn, not built. Held against claude/br-b2-joint (substrate/organisations src/model-uses.ts, src/validity.ts, src/structure.ts). The notice holds: a start or end set by an event lost to the reader is answered as `{ event: "", at: null }`, and no op's words say what that means.

**The same gap is wider than the notice.** An event whose day isn't known now (put off, canceled, its day being worked out again, withdrawn) is answered with its id and `at: null`, and no words tell of that either. One sentence covers both. The pages say of both already "its end set by an event whose day isn't known" (edge/words `screen.subject.end-by-event`, `start-by-event`), and the new words follow them.

## Which ops
| Op | Parts of the AI that have it | Needs it |
|---|---|---|
| `lines_of_entity` | investigate, extract, explore | whole |
| `career_of` | case_account, which doesn't have `lines_of_entity` | whole |
| `read_line` | extract, which has both | points to `lines_of_entity` |
| `structure_at`, `staffing_at`, `parties_of`, `proceeding_links` | none | point to `lines_of_entity` |
| `holder_at` | ask, check, draft, case_account, investigate, extract | **no**: it hands on a line whole only where both its bounds are known, or where its start is known and no end is stated (src/structure.ts `holderFor`); any other it names by id alone |

So `ask` and `check`, which stand just under their 75 hundredths, aren't touched.

## The words
| Op | Old | New |
|---|---|---|
| `lines_of_entity` | List the lines of an entity: its posts, parts, funders, relations and the like. `removed` names a document from which a line read there was removed, and the day, here and in the reads below: say so. | List the lines of an entity: its posts, parts, funders, relations and the like. **Where `from` or `to` in a line's `valid` has an `event` and its `at` is null, that start or end is set by an event whose day isn't known: say so, never that none is stated; whether the line held can't be told where it turns on that. Where that `event` is empty, nothing more can be told of the event.** `removed` names a document from which a line read there was removed, and the day, here and in the reads below: say so. |
| `career_of` | Read a person's posts, memberships, education and credentials, in order. | Read a person's posts, memberships, education and credentials, in order. **(the same two sentences)** |
| `read_line` | Read one line between people and organizations, such as who holds an office, with its basis. | Read one line between people and organizations, such as who holds an office, with its basis. **A null `at` in its `valid` is told as in `lines_of_entity`.** |
| `structure_at` | Read an organization's structure on a date: what it is part of, reports to, oversees and the like. | The old text, and: **A null `at` in a line's `valid` is told as in `lines_of_entity`.** |
| `staffing_at` | Read who held the posts of an organization and its parts on a date. | The same addition |
| `parties_of` | Read the parties to a legal proceeding. | The same addition |
| `proceeding_links` | Read how a legal proceeding is linked to others, such as an appeal. | The same addition |

Room taken, in hundredths of a usual call's (told.mjs for the old, the new by counting the bytes): investigate 63.7 > 64.1, extract 68.9 > 69.6, explore 56.6 > 57.2, case_account 69.7 > 70.2. The bound is 75. The comment of `LOOKS_OF` (app/plane src/tools.ts) says that every part but ask and check stood at 70 or less: with case_account at 70.2 it becomes "at about 70 or less", a comment in a package that the joint opens anyway.

## What Arch decides
1. **The words as above (recommended).** They name no withdrawal and no joining, since that would tell of what the reader lost.
2. Only what the notice asks: the two sentences become "Where `from` or `to` in a line's `valid` has an empty `event`, that start or end is set by an event of which nothing can be told now: say so, never that none is stated; whether the line held can't be told where it turns on that." Shorter, and an event put off stays untold.

Either costs the suite of substrate/organisations alone, which is open in the joint by its comment. No contract changes.
