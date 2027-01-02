# obligations-contract.diff, since save.sh copies pages alone
````diff
--- packages/substrate/obligations/contract.ts	2027-01-02 14:46:15.416703716 +0000
+++ /tmp/claude-0/s/176718746820/scratchpad/p19/units/landing-l/.ob-contract.ts	2027-01-02 15:17:58.338145433 +0000
@@ -129,6 +129,7 @@
   heldUses as heldUsesImpl,
   keySeen as keySeenImpl,
   liveDeadlines as liveDeadlinesImpl,
+  matchGoverning as matchGoverningImpl,
   normEnded as normEndedImpl,
   obligationKinds as obligationKindsImpl,
   obligationOf as obligationOfImpl,
@@ -842,8 +843,7 @@
   "look"
 > = occurrencesOfImpl;
 
-/** Takes the handle, the call's context and what `occurrencesOf` takes, and answers as that does, whatever the call's
- *  class. Internal: for packages that look whether an occurrence came. */
+/** Answers as `occurrencesOf` does, whatever the call's class. Internal. */
 // canon:4ahvgz — Every read of occurrences names the date it is read as of
 // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
 export const occurrencesFor: (
@@ -968,8 +968,8 @@
   readonly unread: readonly SourceUnread[];
 };
 
-/** Takes the handle, the call's context, the name a trigger source is registered under, the source's own id of one item
- *  (`TriggerItem.ref`) and the instant it is read as of, and answers at once, for each obligation the call may see whose
+/** Takes the name a trigger source is registered under, the source's own id of one item (`TriggerItem.ref`) and the
+ *  instant it is read as of, and answers at once, for each obligation the call may see whose
  *  current version that source sets running, the occurrence the item started, derived as `occurrenceAt` derives it; or
  *  refuses. Internal: read by `slice/action-dates`, which asks which adopted duty tells of a date, and whether what that
  *  rests on has ended.
@@ -1060,7 +1060,7 @@
   today: string,
 ) => SourceEnded | null = dutyEndedImpl;
 
-/** Takes the handle, the call's context, the name a trigger source is registered under, and a local day (YYYY-MM-DD), and
+/** Takes the name a trigger source is registered under and a local day (YYYY-MM-DD), and
  *  answers at once the obligations the call may see, not withdrawn, whose current version that source sets running and
  *  whose norm or order was over by that day: those of which alone an occurrence of `startedBy` can say `sourceEnded`. It
  *  derives nothing and asks the source nothing, so that whoever reads many items asks `startedBy` only where one is
@@ -1114,17 +1114,30 @@
   "authored"
 > = matchOccurrenceImpl;
 
+/** Answers at once the match that governs an occurrence now for the call, one to an exception too, whatever else decides
+ *  its state: as `occurrenceAt` has it in `match`, though nothing is owed for another reason, or a revision no longer
+ *  gives the occurrence. `null` where none governs, the last was taken back, or the call may not see the obligation, what
+ *  sets the occurrence off or what the match names. */
+// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
+// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
+export const matchGoverning: (
+  obligations: Obligations,
+  ctx: CallContext,
+  obligation: string,
+  occurrence: string,
+) => Match | null = matchGoverningImpl;
+
 /** Takes an obligation (or `null` for every one the call may see), an occurrence's key (or `null`), a calendar day (or
  *  `null` for every one), a position and a limit (at most 500), and answers a page of transitions recorded on or before
  *  that day, in the order recorded. A position is what the last transition answered says of itself, and one naming none
  *  the call may see is refused as one never made. A transition is answered only to a call that may see all it rests on:
- *  the obligation, the occurrence's trigger (for an event, the event, the attestation that governed the when recorded,
- *  and its naming the trigger's entity), the lines by which the calendar of its due date was found (one recorded before
- *  they were kept: every line above its office), the governing match's event or money facts, with the attestations that
- *  date it, and the measured evidence that counted; confidential material or a project's own thinking withholds it, never
- *  a public document that a hidden project captured. Each caller is told what the occurrence comes to by the day, the
- *  status, these lines, the source, the amounts, the match and the evidence that they see, once each, and nothing of what others are told: a change that says what the last told
- *  them says is left out, and its cause is one that they see. Who is told a change is settled as it is
+ *  the obligation, the trigger (for an event, the event, the attestation that governed the when recorded, and its naming
+ *  the trigger's entity), the lines by which the calendar of its due date was found (one recorded before they were kept:
+ *  every line above its office), the governing match's event or money facts, with the attestations that date it, and the
+ *  measured evidence that counted; never withheld for a public document that a hidden project captured. Each caller is
+ *  told what the occurrence comes to by what of these, of the source and of the amounts they see, once each, and nothing
+ *  of what others are told: a change that says what the last told them says is left out, and its cause is one that they
+ *  see. Who is told a change is settled as it is
  *  recorded: no later correction of the source takes it from them, and whoever comes to be in other projects is told
  *  what those in them were, as is whoever comes to see a match or a calculation, neither of which may tell whom it is limited to. One that was told to some alone goes from each whose answer turned on a document purged since.
  *  Where the documents are limited to more than four projects, whoever is in some of them and not in all goes by the
@@ -1149,10 +1162,8 @@
   "look"
 > = transitionsOfImpl;
 
-/** Takes the handle, the call's context and what `transitionsOf` takes, and answers as that does, whatever the call's
- *  class: only what that call may see. What was recorded of an occurrence is answered though the obligation, rewritten
- *  since, no longer gives it, when `occurrenceAt` answers it as unknown. Internal: read by packages that look by
- *  themselves for when an occurrence's state changed. */
+/** Answers as `transitionsOf` does, whatever the call's class. What was recorded of an occurrence is answered though the
+ *  obligation, rewritten since, no longer gives it, when `occurrenceAt` answers it as unknown. Internal. */
 // canon:p80hn5 — A fact from a public document follows that document's visibility
 // canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
 // canon:m3nb22 — A count is a disclosure
@@ -1170,9 +1181,8 @@
 ) => Promise<Outcome<Page<Transition>, ArgumentsMalformed | DateMalformed | ObligationUnknown | PositionMalformed>> =
   transitionsForImpl;
 
-/** Takes the handle, the call's context, an obligation, an occurrence's key and a calendar day, and answers the state
- *  recorded as known on that day (the latest transition recorded on or before it that the call may see), or `null`
- *  when none was recorded. A plan step in a project can wait on it by date; no write crosses scopes. */
+/** Answers the state of an occurrence recorded as known on a calendar day (the latest transition recorded on or before it
+ *  that the call may see), or `null` when none was. A plan step can wait on it by date; no write crosses scopes. */
 // canon:3w3fb6 — A recorded change of state commits in the obligations' own scope, and a plan step reads it by date
 // canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
 export const stateKnownOn: (
@@ -1183,10 +1193,8 @@
   day: string,
 ) => Outcome<Transition | null, DateMalformed | ObligationUnknown | OccurrenceUnknown> = stateKnownOnImpl;
 
-/** Takes the handle, the call's context and one recorded change, by its obligation, its occurrence, the state it came to
- *  and the instant that was derived as of, and answers whether the call may see it, by all it rests on as `transitionsOf`
- *  says. One never recorded, or gone since, answers as one the call may not see. It answers at once, whatever the call's
- *  class. */
+/** Answers at once, whatever the call's class, whether the call may see one recorded change, by all it rests on as
+ *  `transitionsOf` says. One never recorded, or gone since, answers as one the call may not see. */
 // canon:p80hn5 — A fact from a public document follows that document's visibility
 // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
 export const changeSeen: (
@@ -1195,8 +1203,7 @@
   change: Pick<Transition, "obligation" | "occurrence" | "state" | "asOf">,
 ) => boolean = changeSeenImpl;
 
-/** Takes the handle, an obligation and an occurrence's key, and answers at once every instant at which a change of its state
- *  was recorded, whoever is told of it, in order. For a consumer that keeps where to look: a member is shown none of them but
+/** Answers at once every instant at which a change of an occurrence's state was recorded, whoever is told of it, in order. For a consumer that keeps where to look: a member is shown none of them but
  *  their own (`transitionsFor`). */
 // canon:m3nb22 — A count is a disclosure
 export const changesAt: (obligations: Obligations, obligation: string, occurrence: string) => readonly Instant[] =
@@ -1299,10 +1306,9 @@
   readonly at: Instant;
 };
 
-/** Takes the handle, a position to read after (`null` for the start) and a limit, of which at most 500 count, and returns
- *  in order what was done to obligations: revised, or withdrawn; and each change recorded of an occurrence's state, by
- *  the obligation and the occurrence's key; and `next`, the position to read after: the one given where nothing
- *  followed. What was done before the feed was kept comes first in it, once the consumer's next pass begins or the next
+/** Takes a position to read after (`null` for the start) and a limit, of which at most 500 count, and returns in order
+ *  what was done to obligations (`ObligationChanged`); and `next`, the position to read after: the one given where
+ *  nothing followed. What was done before the feed was kept comes first in it, once the consumer's next pass begins or the next
  *  act is told; of that, what was done in one second comes in an order that stays, which need not be the one it was done
  *  in. Internal: it applies no sight. Read by `slice/reevaluation`. */
 // canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change

````
