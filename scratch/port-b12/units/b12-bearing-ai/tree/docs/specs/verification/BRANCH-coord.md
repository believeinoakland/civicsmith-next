# Step 3: branch `coord`, for spec 12

Read-only worker, 17 December 2026. Branch fetched shallow at `5393f63e`. Locations are in the old repository (main at `b356b42` unless named). Ruling ids are kept here because this is a working record; specs do not carry them.

## 1. What `coord` `QUEUE.md` is

The old build process's work ledger, 1,309 lines: the BOB INBOX, then 115 job rows (queued/running/blocked) owned by the old scheduler and conductor sessions (preamble L1-17; `DECISIONS.md` L1-12 on main agrees). **It holds no product design for the member's queue.** Searched for To do, Noticed, feed, mute, producer, NOTIFICATIONS, INBOX-GRAMMAR, requirements/queue. The only rows touching the member queue are build tasks implementing design held elsewhere: REC-202 (L409-419; take-up/set-aside at inquiry level; ruled by session BOB #32, narrowed by BOB #35, both delegated; design source `INVESTIGATIVE-SESSION.md` §8), D-623 (L89-99, translation for NO_PROJECT_SCOPE), M0-139 (L893-904, test control), D-641 (L618, `queuemute NO_KINDS` untranslated). The handoff's assumption that this file is "the queue's design" was wrong.

## 2. Where the member queue's design of record is

- `docs/development/NOTIFICATIONS.md`: Bob's rulings of 1 August 2026 verbatim; "doctrine settled and BUILT, most generators not". Spec 12 read it whole.
- `BIO_Interaction_Constructs_v0_1.md` Rev 0.2. Spec 12 read it whole.
- **`build/requirements/queue.md` (68 KB): the binding contract.** In force, approved by Bob 26 Sep 2026; every requirement met at T34; later amendments (T40, T41, T47, T48, T50, T51, fix round 9) marked not yet met. **Spec 12 read only its Purpose.**
- `DECISIONS.md`: DEC-107 "To do" (L1730, Bob); DEC-110 re-sort and fold (L1778, Bob); DEC-131 "Status" (L2110, design session under delegation); DEC-240 (L3807) and DEC-330 (L5136) muted list and receipts (design session, not Bob).
- Neighbouring requirements `queue-producers`, `notice-producers`, `action-producers`, `tasks`: spec 12 read only the `tasks` Purpose.
- `docs/development/INBOX-GRAMMAR.md` (171 lines): task inbox field grammar and routing, construct 14; built. Not read.
- ux-substrate `SCR.queue` mock screens (named in DEC-240). Not read.

## 3. Rules spec 12 omits, misstates or overstates (from `build/requirements/queue.md` unless named)

1. **Rule 15 overstated.** Any member who sees the case may resolve: true for findings only. A to-do is resolved by its assignee, by anyone if unassigned, or by an administrator (Satisfies, L173; Bob; built).
2. **Rule 30 misstated.** A set-aside removes the finding for the deciding project only; other project homes keep it (R13, R27). A question's set-aside never moves the question's state (R27; Bob). *Inferred:* code states are `dismissed`, `deferred` (R59, R61); "those three and no others" needs checking.
3. **Not every finding can be set aside** (omitted): no project home -> `available:false, reason:no_project_scope` (R12, R18); `standing-answer`, `watched-changed` go to one member and are quieted by mute (R50, R57); `member-left-items` takes mute only; a finding with a progression stage is decided per instance with its `definition_version` (R12, R61).
4. **An item's door belongs to its producer** (omitted): `disposition` separate from `options`; a to-do's `instead` door from producer's declared door, then a hand list, then `taskresolve` (R12, T51 amendment L36; not yet met). Concrete form of rules 22, 25.
5. **Homes walked mechanically** (omitted detail): ancestors via basis legs and `cites` edges; a severed edge is not a step; depth bound 6; stop at bound or unseen ancestor -> set `undetermined`; `terminal` null when the state machine does not name the state (R7; Bob; built).
6. **One bad item refuses the whole feed** (omitted): missing class, uncatalogued kind or wrong class -> whole feed refused `NO_CLASS` / `NO_SUCH_KIND` / `KIND_MISCLASSED` (R11). Fix round 7 found nine kinds refusing members' whole queues. With slices registering kinds, whether failure stays per producer is a contract question.
7. **The feed says which sources answered** (omitted): `feeds` row per producer answered/failed, `all_answered`, `classes_answered`, per-class `all_clear`; a failed feed never reads as "none"; "looked and found none" only when `all_clear` (R60, R91; DEC-330, design session; not yet met). The queue's form of "Undetermined".
8. **No whole-case mute.** Rule 32 "per case" is unclear: a mute is per kind within a case (R4), no wildcard, empty kinds refused `NO_KINDS` (R19, R55). DEC-240 (design session) drew "or a whole project", which R55 contradicts. Not settled.
9. **Snooze** (rule 10 only mentions it): per case, until a local-day date or instant (R21); the plane marks items `snoozed`, the surface holds them back (R40); known doubt: snoozing hides the case's other items (A58 note L112).
10. **What a member answered** (rule 13 partial): bounded `resolved` block names who and when; a to-do put aside undecided counts as resolved by that member (R39); receipts cover resolved, forwarded (recipient null when unknown), snoozed, set-aside, `join_answer` (R59, R95); set-aside list pages by cursor (R61). Design session; not yet met.
11. **Hidden material and the bell** (omitted): no answer names an unseen bundle and no count reveals one (R33); `count:true` serves the bell (R93, R94); `op=queue` uses the server's clock, ignoring a request's `now`, because options can gate an act (R53); subject title `null`, never missing (R56).
12. **Items outside any case**: `update-ready` filed under "Your group's Civicsmith", never "no case" (R54; not yet met).

Wording: the plane publishes `class_labels` (R48); each kind has one code-origin sentence; "the words members see are the design stream's", drawn as keys such as `queue.kind.<kind>` (R1, R55, R60). Supports (inferred) the 17 Dec position that words are bound at the edge.

## 4. Spec 12's Standing row for `QUEUE.md` should read

> `docs/development/QUEUE.md` (branch `coord`) | The old build process's work ledger: the BOB INBOX and job rows. Not product design. Its few queue rows are build tasks recording work as integrated | Preamble read; the rest searched for the member queue; nothing taken from it |

And add rows for `build/requirements/queue.md` (in force, approved by Bob; to be read whole), the DECISIONS entries above (with their authority), and `queue-producers`, `notice-producers`, `tasks`, `INBOX-GRAMMAR.md` as owed.
