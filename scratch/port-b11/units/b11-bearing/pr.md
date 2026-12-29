# Private material is matched to questions by every name but a government's; the panel shows the day an act is counted by

Two small repairs, a commit each.

## What changed

**1. Item 1161, part 1 alone (`173kb6`).** Until now an institution named in limited material told its holder of a question only where the question was about nothing narrower. A company was so left out with the city.
- `slice/watches`: only a government's name is left out there. A company's, a nonprofit's and a court's count always, and so does that of an institution of which no sector is said (`src/bearing.ts`). Whether an institution is a government is asked through one new slot, `registerGovernmentReader`.
- `app/plane` fills it (`src/governments.ts`): an institution is a government where the profile of the team's place names it as one, or where its latest sector, by the holder's own sight, says so and it is no court.
- Part 2, by an AI, is not begun, and nothing here prepares it. The page `owed/bearing.md` says what is built.

**2. `ui/ai`.** Beside an act that an answer names, the assistant's panel shows the days that the act's rules count it by (`dated`), in place of an instant in UTC with its time.

## Decided by the session, with the tradeoffs

- **The profile's word goes before a sector.** The places it `covers`, and what its offices are `within`, are governments whatever a member set, and never a court. They are found by any name the registry holds. *Tradeoff:* a city registered as "Oakland" alone, with no such alias and no sector, counts as any other name: a poor match rather than a miss.
- **A court is one that the profile names, or the forum of a proceeding held whose kind the profile has heard by a court,** and not of any proceeding, as the page had it. `173kb6` says "a court", and a commission or a city hears administrative complaints too. *Tradeoff:* a court that the profile doesn't name and of which the team holds no case, once somebody set its sector to government, counts as a government until a case is held.
- **Other governments than the city are left out as the city is,** as the page has it.
- **Where the slot isn't filled every institution counts:** nothing is then known to be a government.
- **`app/plane` declares `substrate/judgments` among what it depends on,** since it asks for a forum's proceedings. If that read is refused, it stops as a defect, and isn't taken as "no court".
- **Rules that count the act by different days:** two rules may have lists of two places, and so two zones. Then each rule shows its own days and none stand beside the act, since one of them there would be wrong for the other rule. No zone is named.
- **Where no rule tells the days,** the event's own `when` stands as before, an instant in UTC with its time.
- **Days that aren't one day are shown as first – last,** which is what the outcome is worked out for. *Tradeoff:* a month reads "1 March 2026 – 31 March 2026".

## Texts asked of the canon

- `173kb6`, only for clearness: "that of the government itself, such as the city" → "that of a government, such as the city", since another government is left out alike.

## Notices

Closes `nxvyq8s4r` (`slice/watches`) and `nrz7egzvx` (`ui/ai`).

`n6t9q5qzj` and `n9m0sache` (`slice/watches`) and `n1m0kcvma` (`app/plane`) tell of the same fold, `c5dk4d3bb`: their half by names is met here, and they stay open for part 2, with `nhh7ff29p`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2Ry4TxseUR1TP3dhuf
