# What a member is told has moved under a determination (notice `nn1h913mj`)

Read on `origin/main` a2572f515, `six-success-records` 7dba5165a, `dt-1` e62b4b4f7, `sm-22-g2` 132a4efff, 26 December 2026. Nothing was run. "By reading" means read in the code and not run; "unchecked" means neither.

**Words.** A *determination* is a member's judgment of one government act against one or more rules (*norms*). A *look* is not opening the page: it is the recorded act `reevaluate`, by which any member of the project says "I looked again, it stands". It begins the "since" for everybody. The *flag* is the record's own mark on anything that cites a thing that moved. Ann sees everything; Bo doesn't see what is limited to the project DUES.

## 1. What is really required

| Must be told | Words | Where |
|---|---|---|
| That a determination no longer holds, until a member looks | "reads 'undetermined' until a member re-evaluates it when" its findings are voided, withdrawn or revised, or a norm "is found not to have been in force on the day of the act or, where the act was found noncompliant with it, not to bind the office. So it does where the norm was changed more than once since and reads as it did." | `e2accy`; Bob, items 143, 717, 763 (a) |
| Why | "with the reason that its rule has changed" (the option Bob took); "Undetermined is … stated with its reason" | item 717; `8ghvb1` |
| That something it cites moved, and what | "A flag that a basis changed, naming its causes." "the flag says what set it, clears only by a recorded re-evaluation" | `cyhzyr` (the Matter screen); `e7h6gf`, `cqpe2q`, `a7tmjt` |
| Of the act's event: a moved day, a corrected participant | in the closed list of what sets a flag: "a moved date of an event a record rests on; the correction of a participant in such an event" | `aef3q8`, `fn7snk`, `vydbpq` |
| How each norm reads **now** on the act's day | "reads each norm it names as in force at the date of the act … Undetermined is … stated beside that norm with its reason" | `k1g17w` |
| To whoever may not see a thing: the same as if it weren't there | "Something hidden and something absent answer identically." A restricted policy "is answered exactly as an absent norm" | `8vc2p7`, `m3nb22`, `jppjc8`, `aqdamk` |

`z5zsfd` ("the system says which findings are affected and how"), the only entry that `Stirred` cites, speaks of findings, not of determinations.

**What nobody asked for.** I found no entry and no ruling for these; they came with the contract and item 866 (1), a session's reading:
- that a norm "reads otherwise" than at the last look, where that upsets no judgment (`norm_reads_otherwise`);
- that a reader be told *something hidden from you moved* (`withheld` set by a move);
- a comparison of two readings, then and now, for each reader. Only the flag, and "changed more than once" for a norm, ask for any memory at all.

One tension can't be designed away. Whether a determination holds is one answer for everybody (`e2accy`), so a hidden thing can turn it to "undetermined" for Bo too. Bob's own ruling makes that so. What can be had is that nothing *else* told to Bo turns on hidden things.

## 2. What a member sees today, and does with it

- **No screen shows it.** No package under `packages/ui` reads a determination, and the Matter page isn't built. The assistant and any caller of `readDetermination` or `determinations` get it. `edge/words` holds a sentence for each code.
- `standing.because` leads somewhere: a To-do to whoever looked last, resolved by `reevaluate` or `supersede`. With every cause withheld it says only that.
- `stirred` is for the page and the list, raises no To-do, and ends at the next look. `slice/success-records` borrows three of its codes, `flagged` among them.
- A flag older than 30 days should surface (`92rbqw`). By reading, nothing does that for determinations. It is a gap beside this one, not solved here.

## 3. Option A: what moved since the last look, for each reader, done rightly

**Not by comparing readings.** The blind reads show why that fails: the look keeps the whole record's reading, and what Bo *would* have read then can't be worked out later. It has to be asked of each change: *may this call be told of it?* Only the owner of the change knows. Item 839 settled the same question so for questions (`movesSeen`).

- **Kept, by the owners, once and not per reader:** with each change, who could tell it.
  - `substrate/time`: for each move of an event's day, for whom it moved. **It works this out already** (`movedSince`, `src/moved.ts`: it compares each reader's day before and after, by the limits they are let in by) and then throws it away.
  - `substrate/norms`, `substrate/norm-binding`: whether the call may see a fact recorded or withdrawn. Today their feeds "apply no sight". `substrate/organisations`: an office read as another.
- **Then:** `stirred` goes through the changes since the look that bear on the determination (`forces.ts` of `six-success-records` finds them) and tells each that its owner lets this call hear.
- **Cost.** State: a row for each moved event; for norms perhaps none, unless a withdrawn or purged fact can't be judged later (unchecked). Reads: one question to an owner for each change that bears on the determination. Code: new contract items in four substrate packages, and a second use of the hardest code here.
- **Still can't be told:** whether *Bo's own* answer about the norm changed, only that a fact Bo sees was changed. An open adoption withdrawn while a hidden one binds would be told as "something about whether it binds changed".

## 4. Option B: how it stands now, and the record's flag for each reader (recommended)

One sentence: **a determination says whether it holds and what kind of thing upset it, how each rule reads to you now, and which of the things it cites moved since the last look, as far as the move was one for you.** The only memory is the flag, which the canon demands anyway and which a look already clears.

1. **Why it fell.** A cause is told to whoever sees the *thing the cause is about*: the finding, as today, or the norm. The second test, "reads exactly what the whole record reads" (`readsAsItIs`), goes. *Tradeoff:* Bo may read "a rule was found not to apply, or was changed" where they see no change. They are told "undetermined" already, and item 717 has the reason told.
2. **Norms.** `norm_reads_otherwise` goes. Each norm still shows whether it was in force and whether it binds, as this reader reads it now (after `sm-22-g2`, by `normTold`).
3. **The act's event.** `event_moved` is no longer a comparison. It is told where the flag holds a moved day or a corrected participant of that event, and `substrate/time` says that this call may hear of that move. The flag alone is then not told a second time as `flagged`.
4. **`flagged`** is told of any other thing cited that moved and that the call sees. Where that is a question, `movesSeen` of `slice/question-reading` is asked too (item 839), which `main` doesn't do.
5. **`withheld` is never set by a move.** It is set by what the determination names and the call may not see, which stays the same whether that moved or not.
6. The other codes (`finding_reopened`, `newer_edition`, `piece_moved`, `figure_moved`) stay: each is judged by what the call sees, once 5 holds.

**What it takes.**
- `substrate/time`: one item in the form of `movesSeen`: takes the handle, the call, an event and the instants at which its moves were told; answers of each `seen` or `withheld`. It keeps with each move for which sets of projects the day moved ("everyone" in most). No day, no word, no document's id is needed, except a purged document's own id, by which its limit is judged today. For a participant it keeps who could see the attestation that named them.
- `kernel/record`: nothing. The flag gives each event its instant.
- `slice/determinations`: `slice/question-reading` becomes a dependency (only its tests have it now). The event's pin, `readsAsItIs` and the norm comparison in `stirred` go. The norms' pins stay, for "changed more than once".

**Cost.** State: one small row for each moved event. Reads: nothing unless a flag stands; then one lookup for each event under it. The 2.7 s of the tried mend can't recur, since no feed is walked. Code: less in `slice/determinations`, one table and one item in `substrate/time`.

**What a member loses against today.** One line, for a judgment that still stands: "Whether a rule was in force that day, or binds the office, reads otherwise now." They see how it reads now, not that this is new. Example: the office "complied" with a rule that later proves not to bind it. The page says "doesn't bind the office", with no mark of a change.

**What stays as on `main`, and is a hole.** A look by Bo clears the flag though Ann alone could be told of one event under it. `slice/project-journal` solved that: a look settles by name what the member was shown, and the flag stands for the rest. Doing so here is a small addition, wanted for `a7tmjt`; I would take it in the same unit. And `DeterminationSeen` moves with hidden things, as its contract says: Bo's look may be refused once with "read it again". `343836` wants that.

## 5. The cases

| Case | `main` | A | B |
|---|---|---|---|
| Moved and seen: an open statement moves the day | told | told | told |
| Moved and hidden: the governing hidden paper gives way, Bo reads the 3rd throughout | Bo told: a leak | Ann told, Bo nothing | the same as A |
| Moved and came back, before a look | `flagged` to whoever sees the event, Bo too | told to those for whom it moved | the same as A. The norms fell as well (`e2accy`), so all who see the norm read "undetermined", with that cause |
| Visible to one and not another: a hidden adoption is recorded | Bo: `withheld` becomes true | Bo nothing | Bo nothing |
| Hidden adoption added after an open one was withdrawn | what Bo was told vanishes | stays told | nothing to vanish; Bo reads `benchmark` throughout. If it fell, the cause stays told |
| A pin from before this change | read as it is | moves told before it have no row: say nothing of them | the same. No migration needed for pins; none is installed (item 637 (6)) |
| A source expunged | its day stays in the pin, in plain | "for whom" is kept, no content | the same, and the event's pin with its day is gone |
| A member who first looks later, or joins DUES later | told against the last recorded look, whoever made it | told by what they may see at the reading | the same |

**The notice's ten.** B meets 1, 2, 6, 7, 8 and 9 by `substrate/time`'s answer: it goes by Bo's first visible day before and after, whatever hidden paper governed. It meets 3, 5 and 10 by telling no comparison of norms; there the open withdrawal is seen in how the norm reads now, and as the cause where the judgment fell. It meets 4 by point 1: the assistant sees the norm, so it is told the cause. A meets all ten too; for 5 and 10 it also tells that an open fact changed, which B doesn't.

**A third option?** None is better. Telling one bare mark, "look again", breaks "naming its causes" (`cyhzyr`). Telling `flagged` only where a reader sees every statement of the event (the notice's first text) makes the answer turn on whether a hidden one exists. Pinning each reader's own reading needs a pin for each set of projects at every look, and still loses what came back.

## 6. Recommendation

**Take B.** It tells everything that the canon and Bob's rulings ask, to exactly those it concerns, from memory that the record must keep anyway. A costs three more substrate contracts for one line that nobody asked for. B doesn't close the way: A is B plus the norms' owners.

**Is it Bob's?** Who may be told of a move is a reading of `8vc2p7` and `e2accy`, and is technical: decide it (items 208, 243). Dropping the line about a rule that changed without upsetting the judgment changes what a member will see, and he was never asked about it: 717 and 763 (a) settle only when a judgment *falls*. That one is his. The rest needn't wait for it.

> **On `e2accy`: when a rule changes but the judgment still stands, should the page say that it changed?**
> Your rulings say when a judgment must be looked at again because its rule changed. Some changes don't go that far. A member judged that an office kept a rule; later it turns out that the rule never bound that office. The judgment still stands, since the office did keep it.
> **(a) Show how the rule reads now, and nothing more.** The page says beside the judgment "this rule doesn't bind the office". *Cost:* a member who read it last month isn't told that this is new.
> **(b) Also mark that it changed since somebody last looked.** *Cost:* more work in three of the parts beneath, since each must say who may be told of each change; and one more mark that asks for nothing to be done.
> **Recommended: (a).** The fact is on the page either way, and every change that upsets a judgment is still marked and put before a member. (b) can be added later.

Until he answers, build (a), and say so in the question ("Do you agree, Bob?", his go-ahead of 24 December for when he is away; from the memory notes).

**What changes, and who must act.**

| Package | Item | Change |
|---|---|---|
| `substrate/time` | new, beside `CascadeReach` | who may be told of a move; a table; `setOff` keeps it |
| `slice/determinations` | `Stirred` | loses `norm_reads_otherwise`; its comment: told by the call's own sight, never sets `withheld` |
| | `Standing`, head rule "what is withheld" | a cause is told to whoever sees its finding or norm |
| `edge/words` | `determinations` | one sentence goes. It must act, since the codes are checked by type |
| `slice/success-records` | `SuccessShown.stirred` | no type changes; its `flagged` has the same faults for an event or a question (`src/successes.ts`, by reading), and asks the same two items |
| `slice/plans`, `slice/counsel-packets` | `Standing` | nothing: the type is the same |

The contract stands at 89,918 bytes on `six-success-records`, near the size at which it must be cut and Bob sees the cut (528, 818). B should shorten it; A would lengthen it.

**Closes:** `nn1h913mj`, whole. Not `nscep1k0p` (the mark for held cases: `dt-1`'s, with no reader), nor `n21zcw8gs`. The gap under `92rbqw` and the flag's unnamed causes (`flagged` says "something it cites has changed", where `cyhzyr` wants the cause named) are to be raised when the Matter page is drawn.

**To look at again once `slice/success-records` with `dt-1` is on `main`:**
- `NormPin` there keeps the day, the forces and the bindings: which of `then` and the event's pin does anything still need? `DeterminationSeen` and the norms' count do; `markOf` reads the event itself.
- Whether "changed more than once" still counts a hidden day that moved and came back.
- Neither branch changes `src/stirred.ts`, `readsAsItIs` or `substrate/time`, so B lies beside them. `sm-22-g2` leaves both files as on `main`; its `normTold` is what point 2 shows.
- Whether the flag and the new table travel together in a copy put back (unchecked), and who sees a move once a paper is released or limited later: by who could see it then, as I propose, or by things as in 839 (2).

## 7. Where this departs from the notice

- It says the order of an event's statements must be exported (`datedInOrder`). It needn't be: `substrate/time` already works out for whom a day moved.
- It says `dt-1` meets the same question. It doesn't: its mark is the whole record's and is shown to nobody.
- Two leaks of the same kind that it doesn't name, by reading: `finding_reopened` sets `withheld` where only something hidden moved under a question; and `flagged` tells Bo of an act on evidence of a question that Bo may not see, against item 839.
