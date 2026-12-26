# Findings of the blind check of slice/inquiry (written before the builder's account was read)

V1 defect packages/slice/inquiry/src/states.ts:22-24 (thrown at src/state.ts:185; reached from src/asking.ts:145)
takeUpQuestion with the member's own words, on a surfaced question that is a finding of a published case, throws
"inquiry: takeUpQuestion was refused as in_published_case". ACTS.takeUpQuestion.meets lacks in_published_case, which writeHeld
answers whenever words change on a locked question. The state is one this package knows (ageing passes it over, the item still
offers takeUpQuestion there). Probed: with words it throws, with null it is accepted. The contract's type lacks the code too, so
it is a gap to report. takeUpForTeam's row lacks it likewise. Breaks 19f91f (an expected refusal is a code, never an exception)
and the contract's "takes the member's own words for it".

V2 defect packages/slice/inquiry/src/waits.ts:22-26, 109-117
A new day that is today is accepted by answerWait, but the wait then stands as "looked" at once, since the look of that same act
falls on that day. Probed: until = today gives state "looked", no item for whoever set it, then or later. The contract's table:
"a member gives a new day -> waiting; told once more on that day". (fa7ast, m9b3rh)

V3 gap packages/slice/inquiry/src/items.ts:88-92
Every instance of a surfaced question's item is given title null, and kind "record" unless it is a question. ItemSubject of
kernel/notice: null "states that the thing has none", and kind is what kind of thing it is. A question that is an instance has
its words, which heldQuestion gives to the same call; probed: title null. So the item says falsely that it has no title. 2bsz3c.

V4 gap packages/slice/inquiry/src/ageing.ts:27, 110
The reason of the system's deferral is the literal "no_member_acted", which every reader is given as HeldQuestion.aside.reason,
a string otherwise in a member's words. No contract declares the code or says that a reason is a code where nobody is its
author, so no map typed over the codes can hold its words, and the bare code would be shown. 19f91f; hn6nna.

V5 gap packages/slice/inquiry/src/asking.ts:208
tieSubjects on a question in an earlier form with nothing that changes (nothing tied, an untie of what isn't tied) is accepted.
Probed: ok. 5w4jtp: "every act on it is refused"; QuestionEarlier is among the op's codes, and actOn says each act answers it.

V6 gap packages/slice/inquiry/src/asking.ts:196-212
A subject named in both tie and untie, already tied, changes nothing, yet is written: a history line, "subjects" told and every
question that rests on it flagged. Probed: a second subjects_tied line, the subject as it was. The comment at line 207 says that
nothing is told where there is no change. z5zsfd.

# Added after the builder's account and page were read

A1 gap packages/slice/inquiry/src/ageing.ts:49-61, 104-117
A question that an open (not hidden) project draws on is deferred for the whole team as "no_member_acted", though a member's act
made that project draw on it, and setQuestionAside refuses a member the same move as drawn_on. The account accepts it to disclose
nothing, but only a hidden project's drawing would disclose something. hn6nna (nobody has acted on); setQuestionAside's "a question
no project draws on"; cfwc8v. The contract's comment on inquiry-ageing says nothing of drawings: a gap to report, not on the page.

A2 gap packages/slice/inquiry/src/items.ts:33-34, 40, 53
The comment states as fact that inquiry-2 was the kind of a cited passage that moved, and that an id is never given to another kind;
the page says that nobody read the earlier ids and that they were taken from the order of edge/words. If they differ, what members
did with items of one kind falls to another. The comment also tells history (253mer).
