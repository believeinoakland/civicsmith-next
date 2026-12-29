# Asking each thing once

*Decided by the discussion session (item [993](../../../../harvest/rulings/993.md)), on Bob's words, and for him to overturn. The aim is his (27 December 2026, on `q53y30t9f`): "q53y30t9f says that when ending an escalation, to check that everything still holds, Civicsmith asks its database some 59,000 questions. Really? If that scale of work is necessary, then we need to make sure that the process is optimized to not repeat checks unnecessarily." Written from the code on `main` at `9bcca260c`; nothing was run or measured for it. Paths are under `packages/slice/`.*

**In short:** that scale isn't necessary; some 2,000 to 5,000 would do. The rest is the same few determinations worked out again, about fifty times in one ending. Each is to be worked out once, and again only if something was written since.

## What the 59,000 is

- **Its source** is one line in the text of pull request 959, from the test records of `escalation`. It says neither which ending was counted nor whether anything beside the act was.
- **Those records are small:** one to six determinations in a line, each naming one or two norms, and at most a few attached actions.
- **It is more than the check.** With two determinations and two actions, the code works out a determination in full 14 times before the write, 14 times within it, and 22 times for the page shown afterwards: 50 times, where there are two. Reading the page alone takes 20. At about 1,000 statements each, that fits the 59,000 and the 16,000.
- **It grows by multiplying.** Each attached action works out again every determination it rests on, with all its norms and cures, and each part of the act does all of that again. Asked once, it would grow by adding. The ending took 1.2 seconds, and the standard for any act is 2 (`pnhkh1`).
- **What is necessary** (reckoned, not measured): 1,000 to 2,500 for one look at a record of that size, and two looks, since the act itself changes the record.

## The repeats

| Repeat | Why it is there | How it goes | Package |
|---|---|---|---|
| An action asks three times about each determination it rests on (`action-keeping/src/eyes.ts:79`, `shown.ts:36`, `:52`) | Even to learn whether the caller may see it, it is worked out in full | A read that answers sight alone; the rest handed on | `determinations`, `action-keeping` |
| Each attached action is read whole three times for the page (`escalation/src/attached.ts:48`, `:49`, `courses.ts:33`) | Its dates and the list of actions each read it again | Kept for the call | `action-keeping` |
| An escalation asks three or four times for each determination of its line (`line.ts:11`, `eyes.ts:101`, `exit.ts:62`) | Each file asks for itself | One ask for the whole line, handed on | `escalation` |
| What a norm said on the day is worked out four times in one answer (`determinations/src/standing.ts:261`, `:264`, `norms.ts:199`, `:200`) | Twice for how it stands, twice for what is shown | Once for the record, once for the caller; shared by determinations of one act | `determinations` |
| Four lists of changes are opened anew for each norm (`standing.ts:182`), five more for its marks (`changed.ts:39`) | Each function opens its own | Once for each look they start from | `determinations` |
| All is checked again within the write (`escalation/src/acts.ts:74`, `pursuing.ts:105`) | Another member may have changed something | Only if something was written since | `kernel/store`, `kernel/ops` |
| A case's parts and checks ask for the same calculation (`case-checks/src/calculations.ts:59`, `:144`, `office.ts:152`, `seen.ts:111`) | Each asks for itself | Kept with the case being put together | `case-checks` |

## What is built

1. **`kernel/store` says whether anything was written since a moment.** It counts in memory, so asking costs no statement. The rows of `commitsOf` don't serve, since some writes leave none.
2. **`kernel/ops` gives each call one place for what was worked out in it,** which goes with the call that every package is already handed. Its one rule: any write since, by anybody, empties it.
3. **The packages of the table keep their answers there,** and stop asking for more than they need.

That is one place for every act that checks and then checks again as it writes. The act needn't be changed: its second check finds the first one's answers if nothing was written, as far as the packages it asks keep them.

**Remembering rows,** my first proposal, isn't the answer: everything would still be worked out fifty times. It can be added if the targets below are missed.

## What stays asked twice, and why

- **The page after the act:** the record is another by then.
- **For the caller and for the whole record:** what this member may see and what is so are two questions.
- **A prepared case, put together again from the record** (`judge.ts:191`): that is the check itself.

## What must stay safe

1. **Any write empties it:** also an expunging, a purge, a copy put back, and a write that is undone.
2. **Answers belong to one call and one caller,** and end with it (`kr2j97`). Nothing is kept under the scheduler's own context, which many calls use.
3. **What turns on the time of day isn't kept,** and what is kept can't be altered.

**The main risk** is an answer kept too long: a determination would read "live" with no error shown, and a member could act on it. One rule in one place limits that; a second reader checks it.

## Work and order

| Job | Contract | Waits for |
|---|---|---|
| 1. `kernel/store` | One item added | Nothing |
| 2. `kernel/ops` | One item added | 1 |
| 3. `determinations` | Two added: sight alone; many ids in one ask | 2 |
| 4. `action-keeping`, 5. `escalation` | None | 3 |
| 6. `case-checks` | None | 2 |

- **Jobs 1 and 2 are built** ([`b6-once.md`](b6-once.md)): `writesSoFar` of `kernel/store`; `registerWriteCount` and `onceInCall` of `kernel/ops`.
- **Jobs 1 and 2 go to Port B #6 now,** beside the main chain. **Jobs 3 to 6 go into the rebuild of [`civicsmith-states-breach.md`](civicsmith-states-breach.md)**, right after `slice/filings` (item [995](../../../../harvest/rulings/995.md)): 3 with its job 3, 4 and 5 with its job 8, 6 with its job 6, so that each package is opened once. All of it before the trial installation.
- **For jobs 1 and 2 no package is cut first:** both contracts have room (93,683 and 55,823 bytes of 100,000).
- **Its price in `ci`:** nearly 150 packages rest on the first two, so their tests run again. Those two are best merged together.
- **One measurement,** read as approved by Bob, for him to overturn: the statements of three acts, before and after, on the same test records. Targets: ending an escalation at most 6,000, reading one 2,000, judging a case 1,000 (7,900 today, some 97% repeats).

## What is not known

- The true cost of one working-out: the 1,000, and what is reckoned from it, come from reading code.
- How often, in a busy team, another write falls between the two checks and empties what was kept.
- How much of a case's 7,900 is its calculations.
