diff --git a/packages/intake/inbox/contract.ts b/packages/intake/inbox/contract.ts
index 59f333a..a4019a6 100644
--- a/packages/intake/inbox/contract.ts
+++ b/packages/intake/inbox/contract.ts
@@ -857,8 +857,9 @@ export const setGatekeeper: Op<
 
 // ---- expunging ----
 
-/** What an expunging here or in `intake/sources` removed: what it was; the ground; whether a litigation hold stood; and
- *  what still holds an item's file, of what the caller may see: another item with the same bytes, or a document, the
+/** What an expunging here or in `intake/sources` removed: what it was; the ground; whether a litigation hold covered
+ *  it, or none could be asked; and what still holds an item's file, of what the caller may see: another item with the
+ *  same bytes, or a document, the
  *  one a pulled item became among them. Both are empty for a detail. That others hold it is not told here, but by
  *  `SOURCES_ITEMS`. */
 // canon:d5kpaf — An expunging leaves a tombstone, never the content
@@ -878,9 +879,10 @@ export type SourceExpunged = {
  *  document a pulled one became stays, and is expunged by itself; when a document is expunged, its item loses the same
  *  by itself. A source's answer cannot be expunged. The reason is kept for good, so it never holds what was removed.
  *
- *  While any litigation hold stands in the team, or none can be asked about (`kernel/store`'s `askHold`, of the whole
- *  store, since a hold cannot be matched to an inbox item), the confidential ground is refused; the other three proceed
- *  and record it, a lawful demand only where its kind is one an active profile lists. Its rung is terminal, and it can
+ *  What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is
+ *  locked"); it is asked of the whole store (`kernel/store`'s `askHold`), since a hold cannot be matched to an inbox
+ *  item. The other three proceed and record what was answered, a lawful demand only where its kind is one an active
+ *  profile lists. Its rung is terminal, and it can
  *  never be undone, by a part of a team's copy opened later either (rule: a copy put back). Admitted to a session of a
  *  member who holds contribute and may see the item. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
@@ -958,8 +960,8 @@ export const SOURCES_ITEMS: readonly [ItemKind<FileHeldCode>] = SOURCES_ITEMSImp
 export const SOURCE_ID: IdKind<"SRC"> = SOURCE_IDImpl;
 /** A source's id. A source is the person behind something given to the team: one for each secret presented at the
  *  doorbell, and one more where a part of a team's copy brings a sender back whose secret had made another here
- *  (`Sender.same`), one for each knock without one, and one for each giver a member states (`recordGiver` of
- *  `intake/sources`). */
+ *  (`Sender.same`), one for each knock without one, and one for each person a member states as a giver (`recordGiver`
+ *  of `intake/sources`): an office that gave something is none. */
 // canon:d5fzkw — Source and disclosure
 // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
 export type SourceId = Id<"SRC">;
diff --git a/packages/intake/sources/contract.ts b/packages/intake/sources/contract.ts
index 46e8c4b..22f07cd 100644
--- a/packages/intake/sources/contract.ts
+++ b/packages/intake/sources/contract.ts
@@ -1421,9 +1421,9 @@ export type PaidMark = {
  *  again may cut it further; one taken back brings nothing back, nor does a part of a team's copy opened later (rule: a
  *  copy put back). What was searched for is not asked, and is not to be written: so no reason is taken but the service.
  *
- *  While any litigation hold stands in the team, or none can be asked about, no service can be named, since that
- *  destroys what a hold keeps, and the arrival, where it was signed in, stays lowered as it is; a mark can be taken
- *  back. Its rung is terminal, and what it destroys can never be brought back. Admitted to a session of the member who
+ *  A litigation hold does what `slice/litigation-holds` says, "what is covered, and what is locked". Where none can be
+ *  asked about no service can be named, and the arrival, if signed in, stays lowered; a mark can be taken back. Its
+ *  rung is terminal, and what it destroys can never be brought back. Admitted to a session of the member who
  *  captured it, holding contribute. */
 // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
 // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
diff --git a/packages/kernel/members/contract.ts b/packages/kernel/members/contract.ts
index 3d8a993..77720ee 100644
--- a/packages/kernel/members/contract.ts
+++ b/packages/kernel/members/contract.ts
@@ -1568,9 +1568,10 @@ export type MemberWordsExpungedPosition = Branded<number, "MemberWordsExpungedPo
  *  nobody's vote counts, or the one it is on administers no more. A vote on the founder, or on whoever is the last
  *  administrator, is not open (`voteAdministratorRemoval`).
  *
- *  Admitted to the session of an administrator, who holds contribute always. It asks for the member's password. While
- *  any litigation hold stands in the team, or it can't be told whether one does, the confidential ground is refused
- *  and the other three go on. A lawful demand is only of a kind an active profile lists. An export already taken is
+ *  Admitted to the session of an administrator, who holds contribute always. It asks for the member's password. Any
+ *  litigation hold in the team is asked about. What it does to the confidential ground `slice/litigation-holds` says
+ *  ("what is covered, and what is locked"); the other three go on. A lawful demand is only of a kind an active profile
+ *  lists. An export already taken is
  *  beyond reach. Rung: terminal; it can never be undone. */
 // canon:2fvj3r — Expunging
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
diff --git a/packages/kernel/provenance/contract.ts b/packages/kernel/provenance/contract.ts
index 32aacb4..10aeb9d 100644
--- a/packages/kernel/provenance/contract.ts
+++ b/packages/kernel/provenance/contract.ts
@@ -832,8 +832,9 @@ export const beginsWithAddress: (reason: string) => boolean = beginsWithAddressI
  *  and only what it was fetched from is cut and what says from which address a run made it taken out: so is an arrival
  *  given whose own address keeps its words, but was made from the one cut back.
  *
- *  The longer address is destroyed as an expunging on the confidential ground destroys, so while a hold stands, or it
- *  cannot be told whether one does, it is refused; and it is made through the store's `expunge`, so a tombstone of that
+ *  The longer address is destroyed as an expunging on the confidential ground destroys, so a hold does to it what
+ *  `slice/litigation-holds` says ("what is covered, and what is locked"); and it is made through the store's `expunge`,
+ *  so a tombstone of that
  *  ground names each receipt or determination by its number, beside the row that took its place. A shorter address that
  *  is not the receipt's own cut back (`isCutBack`) is a defect and throws, so nothing lengthens one already cut; and so
  *  is an answer asked of one bundle when a receipt of another is given.
@@ -1141,8 +1142,9 @@ export type AuthorityRaised = {
 
 /** Takes provenance's handle, a position to read after (`null` for the start) and a limit, and returns, in the order
  *  they committed, the undetermined authorities raised at capture, each written in the transaction of its receipt,
- *  with the position to read the next page after. This is the queue the task inbox reads to create each task; a
- *  reader keeps its own position. In a copy put back from an export without the record's key it answers none until the
+ *  with the position to read the next page after. This is the queue the task inbox reads to create each task, but for a
+ *  receipt of the route `in_person`, which raises none: what a member made or got themself nobody issued. A reader
+ *  keeps its own position. In a copy put back from an export without the record's key it answers none until the
  *  scope records a change, and a position kept from before names no place there, both as `receiptsAt` states, so a
  *  reader begins again from the start. Where the task is stored and who sees it is not provenance's (`qxqtgv`, open). */
 // canon:y0cd3w — An undetermined authority raises a task
@@ -1202,8 +1204,9 @@ export type DocumentUnheld = "document_unheld";
  *  receipts with their givers and directing acts, its determinations and what it raised, leaving a tombstone for each
  *  table, which names the document alone; or refuses, and writes nothing. The caller's own op admits the act and asks
  *  the litigation hold of the document, inside whose answer it opens the transaction; an answer asked of another
- *  document is a defect and throws. Under a hold, or where it cannot be told whether one stands, the confidential
- *  ground is refused; the other three proceed, and each tombstone says what was answered, from which the package that
+ *  document is a defect and throws. What a litigation hold does to the confidential ground `slice/litigation-holds`
+ *  says ("what is covered, and what is locked"); the other three proceed, and each tombstone says what was answered,
+ *  from which the package that
  *  keeps the holds tells those owed word of it (`kernel/store`'s `expunge`): neither this nor the caller's op does. A
  *  file cut from the document as a container is a document of its own: its receipts, which state the container's hops
  *  and giver, go only when it is expunged itself, and the answer names it. A redacted copy of the document stays too. The
diff --git a/packages/slice/aspirations/contract.ts b/packages/slice/aspirations/contract.ts
index 18ba8b0..12acde5 100644
--- a/packages/slice/aspirations/contract.ts
+++ b/packages/slice/aspirations/contract.ts
@@ -690,8 +690,9 @@ export const aspirationWords: Op<
 
 /** Takes the acts whose words are to go, the ground and why; and removes those words for good wherever they show,
  *  leaving that the act was done, by whom and when, and a tombstone. An aspiration or a goal whose present words went
- *  has none until it is revised. While a litigation hold stands the confidential ground waits, and the other three go
- *  on: a hold on the project, where all that is named was done for one project, and otherwise any in the team. It asks
+ *  has none until it is revised. What a litigation hold does to the confidential ground `slice/litigation-holds` says
+ *  ("what is covered, and what is locked"); the other three go on. It is asked of the project, where all that is named
+ *  was done for one project, and otherwise of any in the team. It asks
  *  for the password. The reason is kept where nothing can cut it later, so one that begins with a web address is
  *  `text_malformed`. Rung: terminal; it can never be undone. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
diff --git a/packages/slice/contradiction/contract.ts b/packages/slice/contradiction/contract.ts
index edf5be7..9416b59 100644
--- a/packages/slice/contradiction/contract.ts
+++ b/packages/slice/contradiction/contract.ts
@@ -20,7 +20,7 @@
 // A machine's own words, why it judged a pair so or recommended a respect, are told only to a call that may see all that
 // its run had read (rule: on what a machine's words rest, `kernel/work`). To any other a text of nothing stands there, as
 // where the machine gave none; and `null` for why a recommendation was set aside, but to whoever wrote that. Once
-// something the run had read is expunged, those words and that reason go for good; all else stays.
+// something the run had read is expunged, those words and that reason go as it did; all else stays.
 //
 // What a refusal names is told in its facts, an id in its items, with what a package beneath told; and nothing in either
 // tells of a thing hidden from the caller.
@@ -245,8 +245,8 @@ export type RegistrationRefused = "registration_refused";
  *  a side of which is a passage of it, an amount read from it, by any declaration of its table, or a rule whose words
  *  are its, with all that is on it, since any may repeat it; and it from what shows a difference; leaving a tombstone
  *  for each table, all in one transaction. Nobody is answered any of it once the thing is gone; a member who saw both
- *  sides is told so at one that stands. Where it was confidential and a litigation hold stands by then, the removal
- *  waits for its release. A document taken out of use, or an observation only withdrawn, removes nothing: its candidates
+ *  sides is told so at one that stands. All of it goes as the thing went, for good or into a locked copy. A document
+ *  taken out of use, or an observation only withdrawn, removes nothing: its candidates
  *  stay, the side held no longer.
  *
  *  **A letter that stays while its file gives way** (`originalsOf` of `kernel/record`): its candidates stay as they
@@ -1149,7 +1149,7 @@ export const recommendationsOpen: (
 
 /** Takes the hold and a limit, and returns the questions to be handed back by `handBack` of `slice/citing`, since a
  *  side of the candidate each was taken up as was expunged or purged, so nobody is answered it again: listed from
- *  the turn that hears of it, though the candidate's removal waits for a litigation hold, and until noted, so a
+ *  the turn that hears of it, before the candidate goes, and until noted, so a
  *  turn which was stopped loses none. Until then nobody can conclude it. Internal: no sight. */
 export const questionsToHandBack: (acting: CandidatesHold, limit: number) => readonly QuestionId[] =
   questionsToHandBackImpl;
@@ -1352,8 +1352,8 @@ export type DemandKindUnlisted = "demand_kind_unlisted";
  *  other projects only that it was. What a side says goes with the side. A project's asking or response is removed only by
  *  a member taking part in it, who need see no more of the candidate than `conflictResponses` answers them, whether or not
  *  the conflict still stands. All other words need both sides seen; those of a judgment of no conflict are named by its
- *  id. Under a litigation hold the confidential ground waits; of one project's own words alone that is a hold on the
- *  project, else any in the team. It asks for the password. Rung: terminal; it can never be undone. */
+ *  id. Of one project's own words alone a hold on it is asked, else any: `slice/litigation-holds`, "what is covered,
+ *  and what is locked". It asks for the password. Rung: terminal; it can never be undone. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
 // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
 // canon:d5kpaf — An expunging leaves a tombstone, never the content
diff --git a/packages/slice/following/contract.ts b/packages/slice/following/contract.ts
index e849b92..0e82bcc 100644
--- a/packages/slice/following/contract.ts
+++ b/packages/slice/following/contract.ts
@@ -18,7 +18,7 @@
 // for why another member set it aside, and for why they did themself once another removed the rest. What a member took
 // as it was proposed, or left as it was, is theirs; what they weren't told isn't. Nobody expunges by itself a proposal
 // of which they are told no word. Once something that the run had read is expunged, the words of an AI's that are left
-// go for good, with why one was set aside, by a litigation hold on anything in the team: one that was those words goes
+// go the way that it went, for good or into a locked copy, with why one was set aside: one that was those words goes
 // whole. What is followed stays.
 
 import type { Capturing, InformationId } from "@civicsmith/intake-capture";
@@ -630,13 +630,14 @@ export type FollowWordsExpunged = { readonly expunged: true; readonly remains: F
  *  But of one of an AI's all of whose words the caller may not be told, the words alone go, and the rest stands, hold or
  *  none, since that it went would tell them what else stood there.
  *
- *  Any member who contributes may expunge what they may read, their own words or another's. While a litigation hold
- *  stands, or it cannot be told, the confidential ground is refused: a hold on the follow, or on the project of a
- *  proposal, and any hold in the team for what belongs to no project, a follow for the team at large among it, and for
- *  an AI's own words that no member made theirs, with why such a proposal was set aside, whether they are named or lie
- *  beneath a follow. Where the caller isn't told all of that, it stays by itself, and nothing says so; it goes for good
- *  once no hold stands (`LeftWordsTaker` of `kernel/work`). The other grounds proceed, the tombstone saying that a hold
- *  stood; a lawful demand only of a kind an active profile lists. Admitted to a member's session. Rung: terminal; it
+ *  Any member who contributes may expunge what they may read, their own words or another's. What a litigation hold does
+ *  to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"). It is asked of the
+ *  follow, or of the project of a proposal; and of any in the team for what belongs to no project, a follow for the
+ *  team at large among it, and for an AI's own words that no member made theirs, with why such a proposal was set
+ *  aside, whether they are named or lie beneath a follow. Where the caller isn't told all of that and the holds can't
+ *  be read, it stays by itself, and nothing says so; it goes for good once no hold stands (`LeftWordsTaker` of
+ *  `kernel/work`). The other grounds proceed; a lawful demand only of a kind an active profile lists. Admitted to a
+ *  member's session. Rung: terminal; it
  *  can never be undone. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
 // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
diff --git a/packages/slice/guides/contract.ts b/packages/slice/guides/contract.ts
index af51ca3..8d4d51e 100644
--- a/packages/slice/guides/contract.ts
+++ b/packages/slice/guides/contract.ts
@@ -11,8 +11,8 @@
 // one that a member took up as it was, with every word left as it was: that is theirs. Why one was set aside is told as
 // the AI's words are, and always to whoever set it aside, wherever the proposal is told at all; but once its text is gone
 // to nobody who may not see all that the run had read, whoever wrote it. Once something that the run had read is expunged,
-// the text goes for good, but for one that a member made theirs, and so does why it was set aside, by a litigation hold on
-// anything in the team. The guide that a member wrote of one stays.
+// the text goes the way that it went, for good or into a locked copy, but for one that a member made theirs, and so
+// does why it was set aside. The guide that a member wrote of one stays.
 
 import type { Conflict, ProfileId, View } from "@civicsmith/found-jurisdictions";
 import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
@@ -745,10 +745,11 @@ export type WordsExpunged = {
  *
  *  Any member who contributes may expunge what they may read, their own or another's: a guide, its reviews and its
  *  reasons, or a proposal, decided or not, in the call's sight and told it (rule: whose words an AI's are), for which
- *  `proposal_unknown` says that alone. While a litigation hold stands, or it cannot be told, the confidential ground is
- *  refused: a hold on the project for a proposal from a run over one that a member made or made theirs, any hold in the
- *  team for the rest, since they belong to no project, or rest on what an AI's run had read, as why an AI's was set aside
- *  may too. Where the caller isn't told why another set one aside, that alone stays until no hold stands, and neither
+ *  `proposal_unknown` says that alone. What a litigation hold does to the confidential ground `slice/litigation-holds`
+ *  says ("what is covered, and what is locked"). It is asked of the project for a proposal from a run over one that a
+ *  member made or made theirs, and of any in the team for the rest, since they belong to no project, or rest on what an
+ *  AI's run had read, as why an AI's was set aside may too. Where the caller isn't told why another set one aside and
+ *  the holds can't be read, that alone stays until no hold stands, and neither
  *  whether it stands nor what keeps it is said. The other grounds proceed; a lawful demand only of a kind an active profile lists, though the profiles differ on what that kind
  *  covers. Admitted to a member's session. Rung: terminal; it can never be undone. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
diff --git a/packages/slice/import-arrivals/contract.ts b/packages/slice/import-arrivals/contract.ts
index c49d7c5..ac14b37 100644
--- a/packages/slice/import-arrivals/contract.ts
+++ b/packages/slice/import-arrivals/contract.ts
@@ -670,8 +670,9 @@ export const docketSeen: Op<
  *  the publisher did by it: an acceptance it raised stays raised, and an edition it withdrew stays withdrawn. The words
  *  are not kept again when the docket or a page is next read, and an entry first read after this is kept as expunged.
  *  Where neither what it says nor a reason listed for it is held, there is nothing to remove. No hold is asked of a
- *  project, since an imported case belongs to none: while any stands in the team the confidential ground waits, and the
- *  other three go on. Any member who holds contribute may. Rung: terminal; it can never be undone. */
+ *  project, since an imported case belongs to none, but any in the team. What it does to the confidential ground
+ *  `slice/litigation-holds` says ("what is covered, and what is locked"); the other three go on. Any member who holds
+ *  contribute may. Rung: terminal; it can never be undone. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
 // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
 // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
diff --git a/packages/slice/import-lens/contract.ts b/packages/slice/import-lens/contract.ts
index 65e3f23..25f6786 100644
--- a/packages/slice/import-lens/contract.ts
+++ b/packages/slice/import-lens/contract.ts
@@ -335,8 +335,9 @@ export const takeOffStatement: Op<
 /** Takes an application, one taken off too, by the id it was answered with, the ground and a reason, and removes for
  *  good why it was made, and why it was taken off, leaving that this was done, by whom, when and on what ground. The
  *  application itself stays as it is, and bears as it did (`AppliedHere`); the case's history tells nothing of it. A
- *  litigation hold is asked of the project whose application it is, or, of one of the team's, of any in the team: while
- *  one covers it the confidential ground waits, and the other three go on. Any contributing member may, of one of the
+ *  litigation hold is asked of the project whose application it is, or, of one of the team's, of any in the team. What
+ *  it does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other
+ *  three go on. Any contributing member may, of one of the
  *  team's; of a project's, one who sees the project. The reason given here goes with the edition alone, so one that
  *  begins with a web address is refused (`TextMalformed`). Rung: terminal; it can never be undone. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
diff --git a/packages/slice/looks/contract.ts b/packages/slice/looks/contract.ts
index a98e810..66d1387 100644
--- a/packages/slice/looks/contract.ts
+++ b/packages/slice/looks/contract.ts
@@ -693,8 +693,9 @@ export type LookCut = { readonly address: string; readonly kept: string; readonl
  *  two addresses apart, save where that alone is cut: then only looks at what followed it are. A cut address can be cut further, by its shorter form; every look
  *  that is kept under that form is then cut.
  *
- *  The longer address is destroyed as an expunging on the confidential ground destroys, so while a hold stands, or it
- *  cannot be told whether one does, it is refused; and it is made through the store's `expunge`, so a tombstone of that
+ *  The longer address is destroyed as an expunging on the confidential ground destroys, so a hold does to it what
+ *  `slice/litigation-holds` says ("what is covered, and what is locked"); and it is made through the store's `expunge`,
+ *  so a tombstone of that
  *  ground names each row by its key, beside the one that took its place. An answer asked of one bundle is a defect and
  *  throws, and so is a shorter address that is not the longer one cut back (`kernel/provenance`'s `isCutBack`). Internal: it applies no sight, and answers nothing of what it reached; whether somebody's public look at the
  *  address keeps it whole is the caller's to weigh first. It works only when the caller's transaction is open in the
@@ -1128,14 +1129,16 @@ export type DemandKindUnlisted = "demand_kind_unlisted";
  *  words then kept through `kernel/store`, leaving a tombstone and never the words, as the act of a named member in
  *  their own session. The rows that say who looked, when, why and what the look found stay, since the log loses a row
  *  only to a purge of the whole store. A reason for sharing written after a lead's words were expunged is expunged by
- *  calling again. The words belong to no bundle, so the litigation hold is asked of the whole store: while any stands,
- *  or it cannot be told, the confidential ground is refused for a lead or a look.
+ *  calling again. The words belong to no bundle, so the litigation hold is asked of the whole store, and of a lead that
+ *  its author never shared as of what is theirs alone. What it does to the confidential ground `slice/litigation-holds`
+ *  says ("what is covered, and what is locked").
  *
  *  By something purged, any member may ask, whoever could see the looks before: nobody can read those words any more,
  *  so expunging them takes nothing from anyone. It reaches no look that names only what is still held, and a capture
  *  counts as purged when every document that was its home at the look was. It answers `WordsNotSaid` whatever it did, and
- *  neither `look_unknown`, `nothing_to_expunge`, `hold_in_place` nor `hold_unknown`: words a hold keeps stay, and the
- *  answer does not say so. Where it did nothing, no tombstone is left. Admits the interface alone. Rung: terminal;
+ *  neither `look_unknown`, `nothing_to_expunge`, `hold_in_place` nor `hold_unknown`: where the holds can't be read the
+ *  words stay, and the answer does not say so. Where it did nothing, no tombstone is left. Admits the interface alone.
+ *  Rung: terminal;
  *  it can never be undone. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
 // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
@@ -1162,8 +1165,9 @@ export const expungeWords: Op<
  *  source), leaving a tombstone for each table, which names the source alone; or refuses, and the caller then removes
  *  nothing. A look not made on its account keeps its words and its address, though it be at the same one. Where nothing
  *  is held it answers the same, and a look handed over later is still recorded without what was taken from it; called
- *  again it does nothing. While a hold stands, or it cannot be told, the confidential ground is refused. It tells no
- *  one: `wordsExpungedUnderHold` has no word of it, since the package whose act it is tells of that act. The composition
+ *  again it does nothing. Where the answer given is that a hold covers it, or can't be told, the confidential ground is
+ *  refused. It tells no one: `wordsExpungedUnderHold` has no word of it, since the package whose act it is tells of
+ *  that act. The composition
  *  root gives it to `intake/withholding` (`registerDocumentForgetter`), where a refusal is thrown. Nothing calls it for
  *  an act, whose addresses stay. Internal: it applies no sight and judges no caller. It works only when the caller's
  *  transaction is open in the corpus scope: passing any other is a defect and throws. */
diff --git a/packages/slice/plan-replies/contract.ts b/packages/slice/plan-replies/contract.ts
index e0c1d54..425531a 100644
--- a/packages/slice/plan-replies/contract.ts
+++ b/packages/slice/plan-replies/contract.ts
@@ -475,10 +475,11 @@ export const planTimeline: Op<
  *  why, and why it was set aside, leaving a tombstone. That one was proposed, by whom and when, stays, and so do the
  *  ids of what it named, so that whom it was withheld from is told no more of it. One that was adopted has no words
  *  here but why it had been set aside before, which goes so; the others go by `expungeFromPlan` of `slice/plans`, with
- *  the option. What the member isn't told, a reason too, is `nothing_there`. A litigation hold is asked of the proposal's
- *  plan, and counts as it does there; but an AI's proposal goes by any hold in the team, since its words may rest on
- *  anything: the confidential ground waits for each, and the other three go on, with that recorded and told
- *  (`optionWordsExpungedUnderHold`). Every hold is asked before anything goes, and what
+ *  the option. What the member isn't told, a reason too, is `nothing_there`. A litigation hold is asked of the
+ *  proposal's plan, and for an AI's proposal of any in the team too, since its words may rest on anything. What it does
+ *  to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three go
+ *  on, with what was answered recorded and told (`optionWordsExpungedUnderHold`). Every hold is asked before anything
+ *  goes, and what
  *  is gone already is passed over, so the act is repeated after an interruption. A
  *  reason that begins with a web address can't be cut later, and is `text_malformed`. It asks for the member's
  *  password. Rung: terminal, and never undone. */
diff --git a/packages/slice/register-imports/contract.ts b/packages/slice/register-imports/contract.ts
index 1ddfea7..ed1d291 100644
--- a/packages/slice/register-imports/contract.ts
+++ b/packages/slice/register-imports/contract.ts
@@ -1087,8 +1087,9 @@ export type NothingToExpunge = "nothing_to_expunge";
  *  name the address and no member, project or act. A mark stays, with the ground, by whom and when, and the reason is
  *  kept for good, so it never holds what was removed, and one that begins with a web address, which might be a paid
  *  result's and nothing more, is refused (`reason_malformed`). A register belongs to no project, so any litigation hold
- *  in the team covers it: the confidential ground is then refused, and the others proceed, the mark saying that a hold
- *  stood (`registerWordsExpungedUnderHold`). A lawful demand only of a kind an active profile lists. Admitted to a
+ *  in the team is asked about. What it does to the confidential ground `slice/litigation-holds` says ("what is covered,
+ *  and what is locked"); the others proceed, the mark keeping what was answered (`registerWordsExpungedUnderHold`). A
+ *  lawful demand only of a kind an active profile lists. Admitted to a
  *  session of a member who holds contribute; rung: terminal; it asks for the member's password, and can never be
  *  undone. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
diff --git a/packages/slice/standing-acts/contract.ts b/packages/slice/standing-acts/contract.ts
index fe0111e..93016ff 100644
--- a/packages/slice/standing-acts/contract.ts
+++ b/packages/slice/standing-acts/contract.ts
@@ -1038,8 +1038,8 @@ export type StandingWordsExpunged = { readonly expunged: true; readonly remains:
  *  its history, to which this act is then added. The proposal it was taken up from goes with it. It runs on as it did,
  *  and stands for whom it stood for; a run of a sweep under way is cut where `instead` is given, as at any change.
  *  A proposal of which the caller is told no word, since it is an AI's whose run had read what they may not see, is never
- *  all that there is to take; and where it goes with other words, but a hold keeps it, it stays until no hold stands in
- *  the team, and nothing says so.
+ *  all that there is to take; and where it goes with other words, but the holds can't be read, it stays until no hold
+ *  stands in the team, and nothing says so.
  *  Where all that went was a proposal's words that not everybody is told, the act's history says nothing, since it would
  *  tell of them.
  *  Whether `instead` may stand is judged by the act's kind, as any title or description of its is
@@ -1055,11 +1055,12 @@ export type StandingWordsExpunged = { readonly expunged: true; readonly remains:
  *  again takes what is left. A title or description that may not stand is refused with the field and what is wrong with
  *  it (`FieldFault`).
  *
- *  Any member who contributes may expunge what they may read, their own words or another's. While a litigation hold
- *  stands, or it cannot be told, the confidential ground is refused: a hold on the act, or on the project of a
- *  proposal or a declining, and any hold in the team for what belongs to no project, a watch or a request for the team
- *  at large among it, and for an AI's own words in a proposal that no member made theirs, with why it was set aside. The other grounds proceed, the tombstone saying that a hold stood; a lawful demand only of a
- *  kind an active profile lists. Admitted to a member's session. Rung: terminal; it can never be undone. */
+ *  Any member who contributes may expunge what they may read, their own words or another's. What a litigation hold does
+ *  to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"). It is asked of the
+ *  act, or of the project of a proposal or a declining; and of any in the team for what belongs to no project, a watch
+ *  or a request for the team at large among it, and for an AI's own words in a proposal that no member made theirs,
+ *  with why it was set aside. The other grounds proceed; a lawful demand only of a kind an active profile lists.
+ *  Admitted to a member's session. Rung: terminal; it can never be undone. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
 // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
 // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
@@ -1121,7 +1122,7 @@ export const wordsExpungedBy: (acts: StandingActs, act: ActId, since: Instant) =
  *  that package's tables in the transaction given, leaving a tombstone, or answers the refusal, and all is undone.
  *  With `rests` they rest on what an AI's run had read, so any hold in the team covers them, whatever project is given.
  *  With `left`, such words lie beneath these that the call isn't told: it finds them once these went, `null` for none, and
- *  they go by themselves, or stay by such a hold, which nothing says. */
+ *  they go by themselves, or stay where the holds can't be read, which nothing says. */
 // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
 export type WordsHeld = {
   readonly rests?: true;
diff --git a/packages/slice/understanding/contract.ts b/packages/slice/understanding/contract.ts
index 19c01ff..9f7f833 100644
--- a/packages/slice/understanding/contract.ts
+++ b/packages/slice/understanding/contract.ts
@@ -32,8 +32,8 @@
 // took it up as it was, or, in an edit that left that sentence as it was, is told it there: that is theirs. How it was
 // worked out, and what each thing contributes, then stand as a text of nothing, as where the AI gave none, but where
 // all was taken up as proposed; and why another member set it aside is `null`. Once something that the run had read is
-// expunged, the words of an AI's that are left go for good, with why one was set aside, by a litigation hold on
-// anything in the team. The hypothesis that a member holds of it stays.
+// expunged, the words of an AI's that are left go the way that it went, for good or into a locked copy, with why one
+// was set aside. The hypothesis that a member holds of it stays.
 //
 // Rule: two acts that meet. An act judges all it rests on, and in the transaction that writes, which waits for nothing,
 // judges again what is held here, the question, the caller's place in a project and who sees each thing named. So the
@@ -294,8 +294,8 @@ export type RegistrationRefused = "registration_refused";
  *  decision on something noticed that rests on it, or on something drawn from it, with what the finding said, since any
  *  may repeat it; and those of a hypothesis taken up from such a proposal as it was proposed; leaving a tombstone for
  *  each, written last. A proposal still open closes, as `expungeFromHypotheses` has it. From the moment
- *  the document is gone nobody is answered any of those words, since every read asks the record. Where it was
- *  confidential and a litigation hold stands by then, the removal waits for the hold's release. */
+ *  the document is gone nobody is answered any of those words, since every read asks the record. They go the way that
+ *  the document went, for good or locked (`slice/litigation-holds`, "what is covered, and what is locked"). */
 // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
 // canon:d5kpaf — An expunging leaves a tombstone, never the content
 // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
@@ -1336,9 +1336,10 @@ export type DemandKindUnlisted = "demand_kind_unlisted";
  *  whose present words went has none until it is revised. Words written in `slice/reevaluation` or `slice/aspirations`
  *  go by an act there. A private note is no part of this: its author deletes it.
  *
- *  While a litigation hold stands the confidential ground waits, and the other three go on: a hold on the project,
- *  where all that is named was made for one project, and otherwise any in the team, as for an AI's own words that no
- *  member made theirs, and why such a proposal was set aside. Of those, what the caller isn't told, or what lies beneath an
+ *  What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is
+ *  locked"); the other three go on. It is asked of the project, where all that is named was made for one project, and
+ *  otherwise of any in the team, as for an AI's own words that no member made theirs, and why such a proposal was set
+ *  aside. Of those, what the caller isn't told, or what lies beneath an
  *  act named, is left as what the caller may not see is. It asks for the password. The
  *  reason is kept where nothing can cut it later, so one that begins with a web address is `text_malformed`. Rung:
  *  terminal; it can never be undone.
@@ -1348,7 +1349,8 @@ export type DemandKindUnlisted = "demand_kind_unlisted";
  *  from it, and what a finding decided on said that rests on it. Nobody can be shown those, so the thing is named
  *  instead, and any contributing member may, whoever could see them before. It reaches nothing that names only what is
  *  still held. The answer is `not_said` whatever it did, the one answer for an id that was purged, is held, is hidden
- *  from the call or names nothing: that there was nothing there, or that a hold keeps the words, is not told, and where
+ *  from the call or names nothing: that there was nothing there, that a locked copy stays, or that the holds can't be
+ *  read, is not told, and where
  *  nothing was removed no tombstone is left. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
 // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
diff --git a/packages/slice/watches/contract.ts b/packages/slice/watches/contract.ts
index 4e9ae47..5de3386 100644
--- a/packages/slice/watches/contract.ts
+++ b/packages/slice/watches/contract.ts
@@ -568,10 +568,10 @@ export const secondLooks: Op<
  *  says that its note is expunged, by whom, when and on what ground (`SecondLook`). A note on a document that is itself
  *  expunged is gone already.
  *
- *  Any member who contributes and may see the item may, their own words or another's. While a litigation hold on the
- *  item stands, or it cannot be told, the confidential ground is refused; so it is, while any hold stands in the team,
- *  for an item that is no document and belongs to no project, an entity among them. The other grounds proceed, the
- *  tombstone saying that a hold stood; a lawful demand only of a kind an active profile lists. Admitted to a member's
+ *  Any member who contributes and may see the item may, their own words or another's. What a litigation hold does to
+ *  the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"). It is asked of the
+ *  item; and of any in the team for an item that is no document and belongs to no project, an entity among them. The
+ *  other grounds proceed; a lawful demand only of a kind an active profile lists. Admitted to a member's
  *  session. Rung: terminal; it can never be undone. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
 // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
diff --git a/packages/slice/wizard-scripts/contract.ts b/packages/slice/wizard-scripts/contract.ts
index 1b85bee..ed8e856 100644
--- a/packages/slice/wizard-scripts/contract.ts
+++ b/packages/slice/wizard-scripts/contract.ts
@@ -751,8 +751,10 @@ export type TextHeld = Written | { readonly proposal: WorkProposalId };
  *  distance, as a copy, as what it was copied from, or as a proposal for it, made on a request that started from it, or
  *  that became it. It names none for a
  *  reason, and leaves out a proposal the caller may not see or is not told of. A file already given away is beyond reach, and so is what
- *  a request for a script said. While a litigation hold stands, on anything in the team or, for a proposal kept to a project whose
- *  words are a member's, on that project, or it can't be told, the confidential ground is refused; a lawful demand is taken only of a kind an active profile lists. Any member who contributes may do it. It
+ *  a request for a script said. What a litigation hold does to the confidential ground `slice/litigation-holds` says
+ *  ("what is covered, and what is locked"); it is asked of anything in the team or, for a proposal kept to a project
+ *  whose words are a member's, of that project. A lawful demand is taken only of a kind an active profile lists. Any
+ *  member who contributes may do it. It
  *  asks for the password, and can never be undone. Admitted to a member's session. */
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
 // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
diff --git a/packages/substrate/organisations/contract.ts b/packages/substrate/organisations/contract.ts
index aedc815..6efd64a 100644
--- a/packages/substrate/organisations/contract.ts
+++ b/packages/substrate/organisations/contract.ts
@@ -1130,9 +1130,10 @@ export const registerTieItems: (
  *  under a secret of the team's copy, by which `importSourceLines` doesn't write it again; and nothing else it said, the proposal it was taken up from
  *  expunged with it. Of a member's declared tie not even that is kept.
  *  Expunging one expunges its disclosures and what the machine noticed of it. A line belongs to no one bundle, so the
- *  hold asked is any in place: while one is, or it cannot be told, the confidential ground is refused, and the other
- *  three proceed with that recorded on the tombstone, which `linesExpungedUnderHold` tells the package that keeps the
- *  holds, for those owed word of it: this act tells no one. A correction is a withdrawal, not this. Rung: terminal. */
+ *  hold asked is any in place. What a litigation hold does to the confidential ground `slice/litigation-holds` says
+ *  ("what is covered, and what is locked"); the other three proceed. What was answered is recorded on the tombstone,
+ *  and `linesExpungedUnderHold` tells it the package that keeps the holds, for those owed word of it: this act tells no
+ *  one. A correction is a withdrawal, not this. Rung: terminal. */
 // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
 // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
 // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
diff --git a/packages/substrate/people/contract.ts b/packages/substrate/people/contract.ts
index 4d2c326..a776d48 100644
--- a/packages/substrate/people/contract.ts
+++ b/packages/substrate/people/contract.ts
@@ -721,9 +721,10 @@ export type PersonItemAsked =
  *  `removedOfPerson` tells it and by which documents and events it was seen, and nothing else it said; of a source
  *  link not even that, only an opaque id of its own, who could read it, when it was made and a fingerprint of the two
  *  under a key that isn't in the store, so that their parts of a later copy say that it went (`peopleLocked`).
- *  None of these belongs to one bundle, so the hold asked is any in place: while one is, or it cannot be told, the
- *  confidential ground is refused, and the other three proceed with that recorded on the tombstone, which
- *  `peopleExpungedUnderHold` tells the package that keeps the holds: this act tells no one. A correction is a
+ *  None of these belongs to one bundle, so the hold asked is any in place. What a litigation hold does to the
+ *  confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three proceed.
+ *  What was answered is recorded on the tombstone, and `peopleExpungedUnderHold` tells it the package that keeps the
+ *  holds: this act tells no one. A correction is a
  *  withdrawal, not this. Rung: terminal, and never undone. */
 // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
 // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action

