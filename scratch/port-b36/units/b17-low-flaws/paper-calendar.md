# A due date by the lines that its reader sees (nsb2171rz)

On paper only, 30 December 2026, by reading `claude/sm-b17-low-flaws` (218305d88), which holds harvest map item 1265. Nothing was run. Paths without a package are in `packages/substrate/`. Canon: 8vc2p7, m3nb22, 6t0dsw, p80hn5, qe1kkf, swbmf2, 8ghvb1.

Words: Ann is in project A, Bo isn't. A **reading** is the projects that a member is in, of those that matter for one occurrence (`obligations/src/whom.ts`). A **line** says that an office is part of another (`organisations`).

## 1. The cause

1. An office with no calendar of its own is counted on that of the nearest office above it. `governingOffice` (`calendar/src/due.ts:122-161`) walks the lines **by the call's sight**.
2. A line read in a document limited to A is answered to A alone (`lineView`, `organisations/src/lines.ts:410-443`; `linesAt` and `neighboursOf` go through it).
3. So `dueDate` is right for whoever asks. A page asks as its reader.
4. The consumer of `obligations` records changes for all. It derives an occurrence with the whole record's sight, once, and once more for each reading that has **another day of its event** (`derivedFor`, `obligations/src/transitions.ts:380-396`). Lines make no reading (`readingsBy`, `:367-379`) and no other derivation.
5. Nothing recorded says which line the day came by (`Rests`, `obligations/src/rests.ts:90-113`), so no read can keep it from Bo, and `limitsBy` (`rests.ts:589`) can't name the line's document.

Example: a letter of A says that the Records Desk is part of the Port, closed on Friday. Ann's day is Monday. Bo's page says Friday, and "Overdue" on Saturday. What is recorded for him says Monday; he is told on Tuesday, dated by an office that he can't connect with the desk.

Others that count with the call's own sight are right: `slice/plans/src/option-dates.ts:59`, `slice/action-dates` (`basis.ts:100`, `stands.ts:17`), `slice/counsel-packets/src/profile.ts:45`, `obligations`' pages (`how-far.ts:150`). `slice/watches/src/meetings.ts:72-80` went round it: it counts at no office, "found through lines that not every member may see". It stays so.

## 2. The rule

> **The lines by which an office's calendar is found are part of what sets the day, as the paper that dates an event is. Whom they are limited to makes readings; each reading's day is counted by its own sight; and what is recorded rests on the lines that it was counted by.**

It adds no new device. Item 1265 has all three for the event's paper: limits that make readings (`dating`, `transitions.ts:363`), a derivation for each reading (`derivedFor`), a thing that the row rests on (`rests.governing`). A line goes the same three ways.

## 3. Who says what

`calendar` says **which** lines; `organisations` says **whom** each is limited to (`lineSeenBy`, `organisations/contract.ts:916`), which `obligations` has at hand already (`obligations/contract.ts:243`).

`calendar/contract.ts` gets one read beside `dueDate`. `dueDate`'s answer stays as it is: it goes out to pages, and its comment says that owners compare it.

```ts
/** By which lines the office's calendar is found, for the date counted from: `found`, those of the way to the office
 *  whose calendar governs for the call, or to each of those that are equally near, none where the office's own does or
 *  none is found; and `any`, every line of the kinds that leads up from the office, that far, for the call. Internal: a
 *  call that sees everything learns by `any` whose sight may find another calendar; it is told to nobody. */
export const governingLines: (calendar: Calendar, ctx: CallContext, ask: DueAsk | OwnDaysAsk) =>
  { readonly found: readonly RelationshipId[]; readonly any: readonly RelationshipId[] };
```

- **Asks that count at no office** answer both empty: a venue, `null`, a day stated, a window, a lead.
- **Where the date counted from is an event's,** its instant is read as `dueDateRun` reads it (`eventWhen`); a refusal answers both empty.
- **`found`** is the first path, in traverse's own order (by facts, `traverse/contract.ts`, `Walked`), to each nearest office. One path says enough: whoever sees it finds the same office.
- **`any` can't be read off one walk.** `walk` lists only lines on a shortest path (`traverse/src/walk.ts:149-150` passes over a line into a node reached before). With desk–Port hidden in A, desk–Clerk open and Clerk–Port hidden in B, the whole walk reaches the Port in one step and never tells of Clerk–Port, by which who is in B finds it. So `any` is gathered by walks of depth 1, node by node from the office upward, not going on from an office that has a calendar of its own: beyond one, all is farther for everybody.
- Which entry an office was made from, and which office is read in its place, hides nothing from anybody (`officeReadAs`, `officesReadAlike`, "it applies no sight"). So `officesReadAlikeSince` isn't needed here.
- `dueDateRun` and this share one function that finds the office (`governingOffice` returns the path with the entry), so that they can't part.

## 4. In `obligations`

| Where | What |
|---|---|
| `transitions.ts:359`, `readBy` | `lining`: for each of `any` by the whole sight, the limits of its documents and, by `limitsOfEvent`, of the events that bound it, all by `lineSeenBy`. It stands with `dating`, before all else, since the day hangs on both |
| `:380`, `dated` | the projects of both. `derivedFor` reads the trigger by the sight only where it is an event; any other trigger is the one given |
| `:251`, `triggerKey` | with it `found` of that sight. Two readings with one trigger and one way share a derivation; the same day by another way is a row of its own, as the same day by another letter is now |
| `rests.ts:90`, `Rests` | `lines?: readonly string[]`, `found` of the derivation recorded, an empty list too; left out only where the due date counts at no office |
| `rests.ts:192`, `triggerSeen` | also asks each of `lines`: seen where `lineSeenBy` answers one not purged and the call sees each document and event of it |
| `transitions.ts:471`, `judge` | the same by the reading's sight; `:474` asks it beside `eventSeen` |
| `rests.ts:589`, `limitsBy` | the limits of `lines` among those of the change; a line of which nothing is kept: nobody |
| `transitions.ts:165`, `turnsOnStale` | the events that bound `lines` |

`readingsBy`, `changesTold`, `isChange`, `causeOf`, `lateStands` stay. No table or column changes: `rests` is JSON. `isDated` stays the event's alone: a line moves the due day, never the trigger's, so nothing falls out of the window by it (`MARGIN_DAYS` allows for "offices that close on other days").

A line has no notice of its own to be told by. As now, a change of one is met by the hourly pass.

## 5. What a member sees

D is the due day: Friday by the city's calendar, Monday by the Port's. "-" is nothing new.

| What happens | Ann | Bo |
|---|---|---|
| all lines open | one row to both, as today | the same row |
| desk–Port in a letter of A | pending; overdue on Tuesday, once | **pending; overdue on Saturday, once** |
| that letter opened to all on Sunday | - | pending again (his day is Monday now), then overdue on Tuesday: told again, as 6t0dsw has it |
| an open line limited to A later | as before | what rested on it goes; the next pass records his own |
| the line withdrawn (all see that) | what was told stays; the next pass goes by what stands | the same |
| the line's document expunged | what rested on it goes from everybody; the next pass records anew | the same |
| two ways to the Port, one in A, one open | by her nearer way, in her own row | the same state and day in his |
| two offices equally near, one by a line of A | undetermined, as neither is chosen | by the one that he sees |
| hidden in A and in B, each another office | by A's; who is in both, by the nearer, or undetermined | by the city's |
| desk–Clerk open, Clerk–Port in B, desk–Port in A | Port | Clerk or city; **who is in B: Port** |
| a line that ends with an event of A | by that end | by what he reads of the line: as `lineView` has it, none where the event hides it |

Neither learns of the other's: Bo's list is that of a record without the letter. `changeLimits` answers nobody more often, never fewer limits than now.

## 6. Rows recorded before

They have no `lines`, and nothing says whether a hidden line moved them. As for a row from before the word on its source was kept (`rests.ts:347-353`, `isNamedSeen`): a row without `lines`, of an obligation that counts at an office, is kept from a call that doesn't see each line of `any` by the whole sight. The first pass then records each reading's own.

## 7. Cost

`any` is read once for an office and a day in a pass, kept beside the readers. A desk has one or two lines upward. Where no line is limited, there is one reading and one derivation, as today. Limited projects of lines take places among the four told apart (`APART_MAX`), after the event's own.

## 8. Contract

- `calendar/contract.ts` (84,842 bytes): `governingLines` as above. "Must act": `obligations` alone.
- `obligations/contract.ts` (98,869 of 100,000 bytes): in `transitionsOf`, "the attestation that governed the when recorded" is followed by "and the lines by which its office's calendar was found"; about 80 bytes, taken from another sentence there. No type, no codes: `edge/words` isn't touched.

## 9. Found beside it, for the same build

`governingOffice` takes **a path of which it isn't known whether it holds** as one that does. `neighboursOf` answers lines "holding or undetermined at the moment" (`organisations/src/neighbours.ts:80-95`), a path says so (`Path.undetermined`, "never shown as holding"), and `due.ts:139-148` doesn't ask. A line whose end nobody knows so moves a due date for certain, against 8ghvb1 and swbmf2. Mend, in the same function: where the nearest office is reached only by such a path, the calendar is undetermined between it and what governs without that path (`office_cannot_read` names both). Beside it, `if (!walked.ok) return { entry: null }` (`:137`) and a walk that was cut short (`truncated`, `hubs`) fall back to the city's calendar and say nothing. The same answer is due. I haven't raised a notice for these: please say whether they are flaws, and whether they go in with this.

## 10. Cases, new ones in files of their own

- `calendar`: `found` and `any` for the office's own calendar, one line, two ways, two offices equally near, the desk–Clerk–Port case; by the whole sight and by Bo's; asks at no office. An undetermined line (part 9).
- `obligations` (`lines.cases.ts`): rows 2, 3, 4, 6 and 10 of part 5, for Ann, Bo and who is in B: `transitionsOf`, `overdueNoticed`, `changeLimits`. A pass repeated adds nothing.

**For the blind reader:** is there a row at every pass? A reading's last row must be judged by the sight that it was derived with: `lines` of a row told to several readings are `found` of one derivation, so all of them have that way. And: is a trigger that is no event (a date, a source's item) derived again rightly in `derivedFor`?

**Size:** calendar +70 -15, obligations +75 -15, tests +190.
