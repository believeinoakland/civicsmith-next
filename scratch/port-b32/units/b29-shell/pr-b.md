# The screens say what is shown once, which of two people a tick means, and a refusal once (item 1398, part B)

## What people see now, by screen

- **Your account.** Beside a key just made: "Only this page has this key until you save its file or keep it in this browser. Do one of them before you leave." On a shared computer, where no browser keeps it: "... until you save its file. Save it before you leave." In the list, at a key with a file that this browser is known not to have: "This browser doesn't have this key. If you have no file of it, and kept it in no other browser, it is lost: make another one."
- **Leaving a page that shows something only now** is asked about first (part A's question): a new key, recovery codes, an invitation, a join link, a link to set a new password, a website key, and an outsider's secret phrase. The phrase stands for its receipt too; where no phrase was made, the receipt itself is asked about, since the page says that it is shown once.
- **Places and offices, and setup.** With no place chosen nothing is sent: "Your team has chosen no place yet.", and where to add one; setup also says to press “Add this place” first. Where the places chosen have none: "No offices were entered: Civicsmith held none for the places your team had chosen. Add them yourself.", and not "0 entered now, 0 already there."
- **Setup and the team's page.** Who kept the assistant away or chose it, when the team's website was checked, since when a stake is declared and when a case was published are told as moments in the team's zone (UTC, and named so, where none is known), and no longer as a day cut in UTC.
- **Joining.** A handle that the field says can't be had isn't sent: the button says "Choose another handle first.", and why stands at the field alone. Both wordings of the rule say "lower-case letters". A used or withdrawn link says that alone, without "This could not be read."
- **Ticks that name a person** (Your notes, Question, Project, Objective, the dashboard, Two documents in tension, Explore connections): beside each name what tells them from another of it, or that this is still being read, or couldn't be. Where more may be named than are listed, that is said. In Explore a person with no name in the record had a tick with no words.
- **Document, a wrong match.** Once a match is chosen, whom it is a match to is told apart beneath the list.
- **Watched addresses.** After a refusal the first field marked is lit and brought into view, the keyboard with it; at the next refusal again.

## Rulings

1. **A wrong match is told apart once it is chosen, and not in each row of the list.** Tradeoff: the list still shows the name alone, and a member sees which person it is one step later. A document may name hundreds of people, and telling each apart takes up to three reads.
2. **A case's day on the team's page is the instant it was published, as on the case itself and in the list of cases.** The notice asked to look first whether the signed text gives that day: it gives when an edition was prepared, and none of its publication. Tradeoff: the line is longer by an hour.
3. **The sentence of a key that isn't here is said only once what the browser keeps was read,** and never of a device's key, a revoked one, or the one just made on the page. Tradeoff: whoever did save a file reads it too, since nothing records that.
4. **The shared computer has a sentence of its own.** The one drawn for both would offer there to keep the key in the browser, which that page refuses.
5. **The field that is brought into view stands in the lit row with its mark.** The shell brings rows alone into view, and a mark alone would leave its field above the edge. Tradeoff: the field is drawn anew at a refusal; what was typed in it stays.
6. **A handle is held back only where the answer is of the handle typed.** While the field is still being checked the act is sent as before, and the program judges.
7. **Of a chain's two ends each that is a subject is asked about,** though only people are ticked: what is a person isn't known where the page asks. Two reads at most are spent for an organization, once a member asks a question from that chain.

## Notices, package by package

| Notice | Here | Elsewhere |
|---|---|---|
| ngg1kns3a | `ui/settings`, `ui/question`, `ui/projects`, `ui/document` (both), and `ui/find`, which it doesn't name | `ui/apart` in A; `ui/home`, `ui/action`, `ui/matter` left |
| ndb1bk05e | `ui/settings`, and `ui/entry`'s like places | the question itself in A; `ui/case` left |
| n324bj9j8 | met: F1 in `ui/entry` and `ui/settings`, and all five days | |
| n6f0x640p | met, both parts | |
| nmwaccbt5 | the first field, `ui/intake` | its words are on br-rest-after |

## Old cases changed

- `ui/projects` dashboard-objective: the made-up persons are `{ given, each }`, and the clock is given.
- `ui/document` document.test.ts: the same for the question it became.
- `ui/find` find.test.ts: the chain a question is asked from is kept with its path.
- `ui/intake` keeping.test.ts: a refusal is counted (`nth`).

New: `ui/settings` key-not-kept and no-place-yet, `ui/entry` said-once, `ui/find` tick-apart, `ui/document` wrong-match-apart, `ui/intake` first-fault. Each ran once and passed.

## Canon

No text for Arch. `ui/question` now rests on `ui/apart` (package.json, and one link in pnpm-lock.yaml).
