# The question at every removal: item 1439, notice nascd1dx1. A design, on paper

Read at claude/br-b2-joint 9a89afe3d0. Nothing is built, compiled or tested. It meets Arch's three points of 2 January: 2.1, 2.2 and 3.
**Read blind on 2 January, and put right where it says (reader).** Arch's two answers of that day are in it: one rule for whatever nobody answered for, and the repeated citations go.
**Section 1 replaces what I sent before:** `kernel/ops` and `tools/world` don't change after all.

## 1. The contract part, for the one joint

**The shape:** the page asks; the answer travels in the request beside the password; `app/plane` holds it for the length of that call; `kernel/store` notes it on the locked copy, if one is made. None of the acts of removal changes, nor any of the 128 places that ask about a hold.

| Package | Item | How it changes | Who uses it |
|---|---|---|---|
| `kernel/store` | `LockedRemoval` | gains `readonly told: number \| null`, which is `null` only where a member answered "No", and else one number for all of one act (reader: turned round, so that what is missing holds back); loses `by`, `ground` and `rows`, which only the store's own test reads | `slice/held-copies` alone |
| `kernel/store` | `RemovalSaid` | new: `{ readonly mayTell: boolean }`, true also where the member didn't say; one object for one act | `app/plane` |
| `kernel/store` | `registerRemovalSaid` | new: `(store: Store, said: () => RemovalSaid \| null) => void` | `app/plane`, `slice/held-copies`' test world |
| `edge/words` | `removesForGood` | new: `(op: Pick<OpDescription, "name">) => boolean` | `ui/shell` |
| `app/plane` | `Asked` | gains `readonly tellsSource?: "yes" \| "no" \| "unknown"` | `app/plane` alone |

**`HoldAsking`, `askHoldOf`, `askHold`, `Op`, `OpDescription`, `CallContext`, `DoorRequest` and `serve` don't change.**

**Order of the build (Arch):** first `kernel/store` and `slice/held-copies`, which somebody reads; only then `edge/words`, `ui/*` and `app/plane`. Between the two nothing registers a reader in the product, so every locked copy is held back: too much for a while, and never too little.

**Dropping `by`, `ground` and `rows` (reader):** hurts nothing. In P2 (40e253ee96's tree, as in the joint of B2) `slice/held-copies` reads `removal`, `at`, `project`, `ids` and `files`. Landing S (origin/claude/sm-b35-s) has the type, the store's own cases and the name in `unmet-types.ts`, and no reader; where S meets this, the same case and list are mended, no more.

**Suites due beyond the packages opened:** the 39 whose tests take the contract of `kernel/store` whole. Ten of these have no change of their own in B2 or S: intake/attestations, intake/captured-files, intake/fetch, intake/file-safety, slice/ai-catalog, slice/case-signing, slice/inquiry, slice/operations, slice/public-docket, slice/publication. Most are due by S in any case, which changes `Sight`. None for `edge/words` or `app/plane`.

**Bytes (reader, counted anew by `fit.py`):** `kernel/store` has 99,997 and the change, with the one rule stated, brings 100,730. Four of the five citations of 5qbxm3 (149 bytes each) and two of the nine of j69h1r (113 each) go, as Arch allowed: 99,908. Each stays cited where it is first needed. No sentence is lost and no split is due. `edge/words` 16,785, `app/plane` 22,978 and `slice/held-copies` 47,310 have room. `ui/shell` (99,973) doesn't change: its contract doesn't mention the like question on disputes either.

**What other shapes cost:**

| Shape | Why not |
|---|---|
| An optional field in `HoldAsking` | `askHoldOf` refers to it: 48 packages due, some 50 opened. One caller that forgets it sends a source to the lawyer, unseen |
| An argument of each act | 46 contracts, several full (`slice/filings`, `intake/sources`) |
| A field of the op's description | every `Op` refers to it: 139 packages |
| A refusal at the door of `kernel/ops` | `tools/world` has to answer in every test: 36 packages, and four kernel test worlds |
| An act of its own sent before, as `sayItBears` is | nothing ties it surely to the rows that went |

## 2. What the member meets

**2.1 Where.** In the one dialog that `ui/shell` opens for an act, above the reason and the password. It stands at every act of section 5, for everybody, before anything is sent, with the same words whether or not a hold stands. Nothing about it is read from the program, so no answer, delay or wording can tell of a hold. Nothing is chosen beforehand (jszacq).

> **Does this tell who a source is?**
> ○ Yes  ○ No  ○ I don't know
> *If you remove several things, answer for all of them together. You are asked this at every removal, whether or not your team has to keep things for a legal dispute. If a locked copy stays, your team's file for a lawyer can have it only if you say "No". Otherwise that file says only how many things were held back, and it may be that nobody can look at this one any more. No screen shows your answer.*

(Reader) What was wrong in the sentences before: "they aren't given this one" isn't true of what a person gave, which a member who could see it may hand over themselves (1366); "a lawyer may be given it" promised too much for a "No", which brings nothing in that stays out anyway; and that nobody can look at it any more was said nowhere. "For good" isn't claimed of a copy: it goes only as the last hold ends.

Without an answer the button says: "Answer this first."

(Reader) `frictionOf` in `ui/shell` lets an act without password or weight go at once, so the question has to count there as the password does: with it, always the dialog. Else `remove_step_cost` would be sent unasked, and whatever is added to the list later.

**2.2 What each answer does.**

| Answer | If a locked copy is made | If none is |
|---|---|---|
| Yes | it stays kept and locked, out of the team's file, and is counted | nothing is kept of the answer; what follows later and is locked then counts as not answered for, and is held back (reader) |
| I don't know, or no answer | the same as yes, and nothing tells them apart | the same |
| No | it goes as today: in, unless its ids already keep it out | the same |

A "No" never brings in what stays out already (a source's record, an item of the inbox, a document that a person gave).

**2.3 The other sentence,** "Call them by another name in your notes.", isn't for the removal. By the option that Bob agreed to, it stands "where a member marks a person as a protected source". It is a sentence and no act. Two places: who gave a document (`ui/document`, record.ts, beside `recordGiver`), and the source's own page where what became known is recorded (`ui/intake`, source.ts, beside `recordDisclosure`).

## 3. Where no answer came

**One rule everywhere (Arch, 2 January):** what nobody answered for is like "I don't know": it stays out of the lawyer's file and is counted there. Only a member's "No" lets a locked copy go in, and only one that nothing else keeps out.

`kernel/store` notes it as the commit that locks something ends. The first line that fits:

| The removal | What is noted |
|---|---|
| it follows another removal (`follows`), and something is locked by that one's id | "No" only if every locked removal by that id has a "No"; else held back, under the number of the first that is (reader: a passage answered "No" and later the whole document answered "Yes" share the id) |
| it is made in a member's call | what they answered; without an answer, held back |
| anything else: the program finishing what a member's act left, or clearing on its day; what follows a removal that left no locked copy; a program or a start in which no reader is registered | held back |

**How it is written, so that a gap can only hold back (reader).** The column `told` of `store__locked` is `0` for a "No", the number of the act's first removal where it is held back in a member's call, and empty for all else. The reader gives `null` for `0` alone; for empty, the removal's own number. As drawn before, empty meant "goes in", and each of these would have gone to the lawyer:

| What exists without an answer | What is read |
|---|---|
| a copy locked before this landing, in a table that has no such column | the reader finds no value: held back |
| the same table, when something is locked next | the column is added where it is missing, looked for as `areMade` looks for the tables (never remembered from a commit that may be undone); the old lines stay empty: held back |
| a commit that locks between the start of the store and `registerRemovalSaid`, or while packages start | empty: held back |
| a store where nobody registers a reader (other programs; the product between the two parts of the build) | empty: held back |
| what an asking without a ground removed (a step, a note, a standing question, a discarded knock) | as its line above; a ground plays no part any more |

**What the blind reading found lost in the draft, all met by the one rule:** a question that its member cleared with "Yes" while a hold covered it is only kept from sight, and removed a later day by the program, without a ground; `clearAsWent` of `slice/review-copies` and `clearGone` of `slice/norm-answers` follow a removal without a ground where the way isn't known; a hold placed between a removal and what follows it.

**Within one act (reader):**
- The answer is read before the first wait of `askHoldOf`, and kept with the asking, in that call's own variables. `state.asked` is set and cleared within one turn, so two acts at once can't meet in it.
- The act's number is taken from its first removal **only once that commit has stood**. Taken in `settleGoing`, a commit that is then undone gives its number back to the engine, and the next act would get the same: two acts counted as one.
- An act that goes on in the same call after its first commit, or asks again after something changed, has the same object and so the same answer. One that a stop cut off goes on without it: held back. No package needs to keep the answer in a table of its own, and none may: such a row could leave with a copy of the team.

**`AsyncLocalStorage` (reader, by reading and not tried):** it holds across what a call waits for, `transactionSync` (one turn) and timers. An alarm, and the healing of it after the answer, run outside it, since it is put round `instance.answers` in `ask` of door.ts alone. An input gate delivers other events, each with its own. What a call begins without waiting for keeps the call's answer: nothing found in such a place removes anything, the alarm being only set there. So case 4 of section 8 is needed, and no more.

## 4. Where the answer is kept, and who learns of it

- **Kept:** as one number on the line of that locked copy, in the store's own table of locked copies (`store__locked`), as section 3 has it, so that an act in several commits counts once. Nothing else is written: no tombstone, history, feed, log or receipt, and nothing in `store__locked_told`, by which whoever placed a hold is told of removals.
- **Goes:** with the locked copy: a day after the last hold ended, or once the copy is destroyed or the store purged. A "No" goes with it too (reader).
- **Who may read it:** `slice/held-copies` alone, as the one reader of locked copies, and only to sort. No member can read it: not whoever answered, not an administrator, not whoever placed the hold.
- **The lawyer** reads one count, "Things that stayed out", with these among the rest. What a member answered, who, and of what, isn't said, nor whether any answered. The line that explains the count stands in every file, whatever is in it (reader).
- **AI:** none is told. None can call an act of removal, no op returns the answer, and no op shows a locked copy. Item 1427 holds as it is.
- **Copies of the team:** neither kind carries locked copies, so neither carries this.
- **Left as it is:** whoever holds the hosting account can read the storage, the mark beside the copy too. The page on holds says so of the copies already.
- **Nothing tells of a hold (reader):** the question, its refusal and its words are the page's, the same always. No number, count, wait or error of this reaches a caller: `told` and its counts are read for the sealed file alone; the act's answer is unchanged; the column that is added and the number taken happen only where something is locked anyway, whose own cost is there today. A request without an answer isn't refused, and is answered as any other.
- **The members' own files** (1366) don't change: what only somebody's own words tell, no member can hand over that way, as the lawyer's page says. Of what a person gave the members who could see it still can, whatever was answered. A document that no person gave and that is held back goes to nobody, and no member is told of it (reader).

## 5. Every removal for good

Listed from the ops' own declarations (1,547 ops, 876 of them acts) by rung, `neverUndone` and password, then from every caller of `askHold`, `askHoldOf`, `expunge` and `destroyLocked`. `who.mjs` prints each act with its contract's own account of who may.

**What a hold does is one rule for all** (head of `slice/litigation-holds`). As confidential: refused where a hold covers it openly; gone for good where its owner alone ever saw it and was told of no dispute, or says no; else out of sight, with a locked copy. Unlawful to hold, a court's order, a listed demand: gone for good, with no copy. *Waits* in some contracts means the first of these.

**Who acts:** unless said otherwise, a member who contributes and may see the thing, in their own session, with their password.

| What goes | Acts | Screen |
|---|---|---|
| Documents, observations, rows of tables | `expunge_document`, `expunge_observation`, `remove_row`, `expunge_register_words` | document, intake, find |
| What came from outside | `expunge_item` (inbox), `expunge_detail` (a source's), `mark_paid_result` (cuts a web address; whoever captured it; no password) | intake, document |
| Reasons and words on projects and members | `expunge_words`, `expunge_member_words`, `expunge_from_project`, `expunge_from_aspirations` | projects; none for members' words |
| Questions, hypotheses, steps, notes | `expunge_from_question`, `expunge_from_hypotheses`, `expunge_from_step`, `expunge_step_proposal`, `delete_step` and `remove_step_cost` (no password), `delete_note` (one's own) | question, settings; none for hypotheses and steps |
| Looks, follows, sweeps, standing questions | `expunge_look_words`, `expunge_follow_words`, `expunge_standing_words`, `expunge_second_look_notes`, `clear_standing` (one's own) | find for the last; none for the rest |
| Plans, actions, letters, holds | `expunge_from_plan`, `expunge_option_proposal`, `expunge_from_escalation`, `expunge_from_action`, `expunge_from_filings`, `expunge_from_packets`, `expunge_from_holds`, `expunge_from_taking`, `expunge_from_success_records` | matter, action; none for filings, packets and holds |
| Judgments | `expunge_from_determinations`, `expunge_from_candidate`, `expunge_from_reevaluations` | matter for the first |
| Cases and dockets | `expunge_from_case_draft`, `expunge_from_evidence`, `expunge_my_credit` (one's own), `expunge_from_checks`, `expunge_from_preparation`, `expunge_from_docket`, `expunge_from_docket_inbox`, `expunge_reasons` | case; none for preparation |
| What was imported | `expunge_imported`, `expunge_docket_entry`, `expunge_applied_words` | case for the first two |
| Organizations and people | `expunge_organisations_item`, `expunge_people_item` | subjects |
| Requests, the assistant, guides, wizards | `expunge_asked_words` and `expunge_from_assistant` (one's own), `expunge_guide_words`, `expunge_wizard_script_words` | shell, wizards; none for guides |

The list of these names stands already in `edge/words`, `removing.ts`: by it each such act says that a locked copy may stay. `removesForGood` is that list, with `delete_step` and `remove_step_cost` added (reader: a cost goes by the same `actRemoving`, and a locked copy may stay of it, which its page would have to say already; unasked, every one would be held back). So what says the sentence asks the question, from one place. An act with no screen asks as soon as one offers it.

**Not asked:**
- `discard_items`: it takes nothing away; the item is cleared a week later by the program, and stays out of the file by its id and by the one rule.
- `destroy_locked_copy` and `delete_for_cause`: neither can leave a locked copy. (Reader: `screen.docket.delete-locked` says of the second that one may stay. That sentence is true only of the removal on the document's own page, where the question is asked; the builder says it there and no more here.)
- Members' accounts: none is removed, only deactivated. Withdrawing, retiring and closing remove nothing.

## 6. The packages, from the lowest

1. **`kernel/store`** holds the rule (section 3), and nothing but `0` lets a copy in. `askHoldOf` reads the answer before it waits; `settleGoing` writes the column, which its `INSERT OR REPLACE` has to name; `transact` takes the act's number once the commit stands. An act is known by the object it is given. A second registration is a defect and throws.
2. **`slice/held-copies`**, goes-in.ts: a removal with `told` stays out whole, its files too, as `outWhole` has it today, and counts once: under the id of the source or document that it was of, else under `told`. (Reader) Put into `outWhole` itself and not as a `continue` before the rows: the first walk over them still reads how a document came, on which other removals rest, and a row that can't be read still sets `unread`. A key under `told` has to differ in form from a row's own (`12/3`). `outWhole` goes first also for the tables that leave only locked. Its contract: one row more in the table "what goes in", before "else"; the head's sentence that a source named only in words "isn't found"; and the same in `slice/litigation-holds` if it says so. Its test world registers a reader that answers "No", or every older case loses its copies; what goes there with no call (a cleared knock) stays out already.
3. **`edge/words`**: `removesForGood`; `delete_step` and `remove_step_cost` in the list, and `delete_step`'s own copy of the sentence taken out of acts.ts; the question's words; "Call them by another name in your notes."; and three texts that say such a source "isn't found" (locked-copies.ts, taking-screens.ts, lawyer-page.ts). They change so (reader, with Arch's rule):
   - where the file is asked for and agreed to: "A thing goes in only if whoever removed it said that it doesn't tell who a source is. They may have been wrong, so a source may still be named in the file. What nobody answered for stays out, as what Civicsmith cleared by itself. The file says how many things stayed out. Some of those nobody can look at any more, and no member can hand them over.";
   - the lawyer's count, instead of "wasn't found, and may be named in this file": "A thing also stayed out if whoever removed it said that it may tell who a source is, or didn't know, or if nobody was asked, as with what Civicsmith cleared by itself. Nobody of the team can look at such a thing in Civicsmith any more. So a court may have to be told that it exists. A member may also have been wrong: somebody may still name a source in this file. So take care whom you show it to.";
   - "Things that stayed out because they came from a person, or may tell …" gains "or because nobody said that they don't";
   - `hold.unchosen`, "Nobody … chose among them for this file", stays true: they answered as they removed, for no file.
   "Can look at" says "in Civicsmith", since whoever holds the hosting account can read the storage.
4. **`ui/shell`**, acts.ts and reach.ts: the question, kept with the open act as the password is; kept after a refusal, since the act is sent again; forgotten once it is done or left.
5. **`ui/document`, `ui/intake`**: the one sentence.
6. **`app/plane`**: reads the field in door.ts (only the word "no" says that it doesn't tell; anything else, and nothing, may); runs `instance.answers` with one new object for each request in an `AsyncLocalStorage`; (reader) no file of `app/plane/src` imports from `node:` yet, and its tsconfig takes no types of Node's, so the builder states that one class for the compiler or adds the types, and looks that `setTimeout` still compiles; the bundler lets `node:` through where the flag stands; registers the reader beside `registerLocks`. It has `nodejs_compat` already. That is why the store asks a reader and doesn't carry the answer itself: `dist/installer` takes in `kernel/store` without that flag. The assistant's way in gives none. `reach.ts` of `ui/shell` writes the request in two forms, with a file and without: the field goes in both (reader).

`found/lawyer-file`, `slice/litigation-holds`, `kernel/ops` and the packages of the acts stay as they are. About 200 lines and as many of tests.

**The three lists of BUILDERS.md:**
- *Branded types:* none is new.
- *Codes:* no new code. `LockedRemoval` loses its one code, so its name goes from `between_packages` in `edge/words` `test/unmet-types.ts`. `tellsSource` has three values in `app/plane`, which that test doesn't list today; the builder reads `test/bound.test.ts` for it before the first run.
- *Ops a screen asks:* none is new.
- New words with placeholders, for `say.test.ts`: none.

## 7. The canon

Folded with the landing; drafted here, not raised.

| Entry | What it gains | Who owes |
|---|---|---|
| `5qbxm3` | Whoever removes something is asked each time, hold or none, whether it tells who a source is. A locked copy goes into the lawyer's file only where they said no. Else it stays out and is counted there, and so does whatever nobody answered for: what the program clears on its day or finishes later, and what was locked before this was asked. Where nobody can look at it any more, the pages and the file say so. Nobody is shown the answer. | nobody, once built in this landing |
| `5md28d` | Beside a locked copy stands only whether it may tell who a source is, and that goes with it. | nobody |
| `b4dqn5` | Where a member records a source, the page says to call them by another name in notes. | nobody |

`yt47r5` and `m99y27` stay: nothing of a source is shown to anybody, and nothing leaves. Notice `nascd1dx1` is closed by this landing's pull request.

## 8. The cases

Four new files, each run first by itself.

1. **`kernel/store`, workers:** the lines of section 3 in one table, with them (reader) a copy locked in a table without the column, one before a reader is registered, a commit undone before the act's next one, and a document's follow-on after a passage's "No" and the document's "Yes"; and the mark gone with its copy.
2. **`slice/held-copies`, workers:** a note and a document answered with yes, in two commits of one act, stay out with their files and count once each; the same with "no" go in; what the program cleared stays out and is counted (reader); what the two members are answered is alike in both.
3. **`ui/shell`:** the question stands before anything is sent, with none chosen; nothing goes without an answer; the request carries it; it stays after a refusal. The act used is `delete_note`.
4. **`app/plane`, workers:** two removals under way at once, one yes and one no, each keep their own. Only this shows that the carrying holds across waiting.

Older cases to mend: `kernel/store` locks.cases.ts, line 383, reads `by`, `ground` and `rows`. I found no test of another `ui` package that sends a removal, by a search for it and not by reading each; whoever builds looks again before the first run.

## 9. Readings, for Bob to overturn

None of it his words. His are "As recommended.", on the option that item 1439 quotes.

1. **"I don't know" is offered, and counts as a yes** (Arch). *Tradeoff:* whoever is in a hurry picks it, and more stays from the lawyer than has to.
2. **What nobody answered for is held back everywhere** (Arch): what the program clears on its day, what it finishes after a stop, what follows a removal at which no copy was locked, and what was locked before this landing. *Tradeoff:* more stays from the lawyer than has to, also things answered with no; and of much of it nobody can say any more what it was. The file says how many, and that nobody can look.
3. **What was removed before the question came is held back too** (reader). Bob was told "what was removed before isn't asked about", and not which way it then goes. *Tradeoff:* as above; no team has such a copy yet.
4. **One answer for all that one act removes.** *Tradeoff:* one yes holds back the rest.
5. **The question stands also where it is beside the point,** as at a source's own detail. *Tradeoff:* one press for nothing; in return it is the same everywhere.
6. **The yes is of that removal alone.** The same text elsewhere, removed with a no, goes in.

## 10. Questions

**For Arch:** both answered on 2 January. (1) What goes by the calendar doesn't go in: section 3's one rule. (2) The repeated citations may go from the contract of `kernel/store`: section 1.

**For Bob:** none. What only he decides, he has decided; the readings above go to him with the landing.

**The notice:** the canon command lets a notice be added to (the same package and subject join the open one). The second line stands in `nascd1dx1` since 14:59 UTC on 2 January, with Bob's answer, the other sentence and the true number of acts.
