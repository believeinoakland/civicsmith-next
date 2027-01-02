# P2, F: reading e41ee52609 and 8b6cf29475 with fresh eyes
NO TEST WAS RUN. **One flaw of weight 2, in (1), mended in 8628d36556, which nobody but its writer has read.** Nothing of weight 1 or 2 in (2). My tables, drawn before any account: read-f-5.blind.md.

## (1) Figures by race
| # | Found | Weight | Now |
|---|---|---|---|
| 1 | Beneath a heading for people only a BARE number was refused. So "R/S/A / Arrests: W/F/34, B/M/27" and "Race / Age / Stops: Black 34 yrs, Black 27 yrs" were offered as figures: lists of people with their single ages | 2 | a number stands there only in a band: "18-24", "25+", "under 18", "65 and over", "2 or more races" |
| 2 | "Race / Total pay", "Total ($)", "Salary 2023", "Earnings": each offered, though the contract says that money makes a list; likewise "Mins", "Points" | 3 | words of pay, money signs, short units, scores and tags are refused |
| 3 | "Years" ("12", how long somebody served) counted as a group of years | 3 | beneath a year's heading stand years |

Held against my table, by hand, after the mend:
| Table | Offered | Right |
|---|---|---|
| race and stops; with a total first or last; percentages; a column for each year; year x race, whole | yes | yes |
| blank counts, "-", "<10" | yes | yes |
| roster with race and age, races repeated or each once | no | yes |
| officer number and race; case number, also 2019, 2020, 2021; name; supervisor; notes; date or phone number | no | yes |
| a blank race; a heading merged over two rows; cells merged over groups; race alone; race and year alone | no | yes |
| one of two tables a roster, both with a heading of race; a column unread; marked by a member | no | yes |
| race codes ("W", "B") over counts | "It lists nobody", as before | known, in folds-f.md |
| race x district with one missing | no | safe side |
| three people, each of another race, with one count each; "Race / Cases" over numbers of cases of four digits | yes | can't be told by the table; the member's word stands for it |

The word kept, its reason, the keys of the columns, who reads it, and a table changed since: traced through `lists.ts`, clean.

## (2) A packet's To-do
| Moment | Owner who sees the count | Anybody else |
|---|---|---|
| made; sight gained | comes, by that owner's own sight | nothing |
| count or sight gone, no longer an owner, project closed to them | goes, without a word | nothing |
| a next version | goes; a new one where it still says so | nothing |
| file of the latest version taken out, by anybody | goes for all; that of an older version ends nothing | `taken_out` is read by the To-do alone |
| done | theirs alone, until the next version | nothing |
| words expunged | goes | nothing |
| a hold | stays; its three ends stay open | nothing |
| an owner who can't read the whole version | nothing, since it would tell of words withheld | - |
What it looks through (`saidNow`) is field for field what the file is held to (`saidIn`). Its key has the act and the caller; its address is that member alone; its words name no count. The write in a look is the package's own, as others there are. The way in, `/app/brief-counsel/<packet>`, is opened by the screen.

## The acts of the new cases, against their ops
- `figures.test.ts`: pure; each old and new table traced through `areFigures`.
- `table-of-figures`, `lists-nobody`: the refusal of what isn't offered comes from `refusedFor` before the word is judged; `says` is compared with `maySay` (`nobodySaid`). They pass.
- `owners-told`: bo sees neither count nor table, so `assemblePacket` passes `smallIn`; `exportPacket` takes any version that stands, an older one too, and has no refusal for that; `next` gives `packet` and `seen`, and `seen` isn't moved by a file taken out.

Type check of filing-facts with its tests, biome and the key lists (since origin/main as last fetched) are clean. Main wasn't merged in. No flaw outside, so no notice. `ui/action` wasn't touched, and 4d and 4e of left-f.md stand unchanged.
