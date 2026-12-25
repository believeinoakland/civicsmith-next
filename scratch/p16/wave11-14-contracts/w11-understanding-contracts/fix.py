import re,sys
def ed(f,pairs):
    t=open(f).read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,"w").write(t)
ARF="// canon:arfayn — Purging one record item leaves its observations, withheld from every member\n"
HID="// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see\n"
CNT="// canon:m3nb22 — A count is a disclosure\n"
ed("slice-understanding.ts",[
(""" *  record (`wordsKept`). Each member's""",""" *  record (`hypothesisWords`). Each member's"""),
# V2
(""" *  of false alarms measured when it was held, `null` for a member's; and the project it is kept to because that is
 *  hidden now, or `null`. */
""",""" *  of false alarms measured when it was held, `null` for a member's; and the project it is kept to because that is
 *  hidden now, or `null`, as once it was opened to the team. A call that may not learn of the project a member proposed
 *  it from is given `null` for that one too (`proposal.project`), as for a proposal made from none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
"""),
("""/** Takes a proposal, open or decided on, and answers it as it was proposed, with how it was worked out, from what and
 *  what each part contributed, `null` once its words were expunged; and""","""/** Takes a proposal, open or decided on, and answers it as it was proposed, but for a project the call may not learn of
 *  (`HypothesisProposed`), with how it was worked out, from what and what each part contributed, `null` once its words
 *  were expunged; and"""),
(""" *  means to name; and holds it as the member's own, seen by whoever sees the question and everything it names, and
 *  saying nothing of the project. Who may see the proposal may.""",""" *  means to name; and holds it as the member's own, seen by whoever sees the question and everything it names. They may
 *  read from then on what was proposed and how it was worked out too (`readHypothesisProposal`), and neither names the
 *  project to a call that may not learn of it. Who may see the proposal may."""),
# V8
("""One that the assistant surfaced and no
 *  member has asked stays so, until `takeUpQuestion` of `slice/inquiry` asks it. What""","""One that the assistant surfaced and no
 *  member has asked stays so, until `takeUpQuestion` of `slice/inquiry` asks it, or, for one held to a hidden project,
 *  `takeUpForTeam`, which opens it to the team. What"""),
# V6
("""the replaced and the taken back among them, newest first. By it whoever finds words that may not be held
 *  names the act to expunge. The texts""","""the replaced and the taken back among them, newest first. A text is given only where the call would see the
 *  act it belongs to, and is left out unsaid otherwise, as why something was judged to bear that the call may not see. By
 *  it whoever finds words that may not be held names the act to expunge. The texts"""),
("""// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export declare const hypothesisWords""",CNT+"""// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export declare const hypothesisWords"""),
# V3
("""/** Takes the acts whose words are to go, on a hypothesis, on what bears on one or on something noticed, and proposals,
 *  open or decided on, the ground and why; and removes""","""/** Takes the acts whose words are to go, on a hypothesis, on what bears on one or on something noticed, and proposals,
 *  open or decided on, or else the id of something purged; the ground; and why; and removes"""),
(""" *  where all that is named was made for one project, and otherwise any in the team. It asks for the password. Rung:
 *  terminal; it can never be undone. */
""",""" *  where all that is named was made for one project, and otherwise any in the team. It asks for the password. Rung:
 *  terminal; it can never be undone.
 *
 *  By something purged go the words of whatever names it and so is withheld from every member (rule: what a thing
 *  names): each hypothesis, bearing and proposal that names it, weighs a leg on it or was worked out from it, and what
 *  a finding decided on said that rests on it. Nobody can be shown those, so the thing is named instead, and any
 *  contributing member may, whoever could see them before. It reaches nothing that names only what is still held. The
 *  answer is `not_said` whatever it did, the one answer for an id that was purged, is held, is hidden from the call or
 *  names nothing: that there was nothing there, or that a hold keeps the words, is not told, and where nothing was
 *  removed no tombstone is left. */
"""),
("""  {
    readonly acts: readonly string[];
    readonly proposals: readonly string[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
""","""  {
    readonly what:
      | { readonly acts: readonly string[]; readonly proposals: readonly string[] }
      | { readonly purged: string };
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true | "not_said" },
"""),
("""export declare const expungeFromHypotheses""",ARF+HID+"export declare const expungeFromHypotheses"),
])
ed("slice-reevaluation.ts",[
# V4
("""A cause whose date isn't known
   *  counts as newer until it is closed. Causes that lower no strength, a conflict, a side found wrong, a flag or a
   *  filing, don't count, and the others do whether or not the call may see them, so that this is told to all alike. */
""","""A cause whose date isn't known
   *  counts as newer until it is closed.
   *
   *  The causes by which it may read so are those that leave a leg counting for nothing, undetermined or as something
   *  reads now: `set_aside`, `reopened`, `concluded_anew`, `out_of_use`, `gone`, `account_withdrawn`,
   *  `edition_withheld`, `edition_deleted`, `acceptance_ended`, `obligation_revised`, `obligation_withdrawn`,
   *  `occurrence_moved`, `underived`, and `rests_on_weaker` itself; and those that may move a grade read through the
   *  thing: `source_moved`, `annotated`, `date_moved` and `participant_corrected`. They count whether or not the call
   *  may see them, so that this is told to all alike. No other counts, since each leaves the leg as it was cited,
   *  frozen or computed, or tells of something else than a strength. */
"""),
# V5
(""" *  rest on it, each with the causes that come from it alone: which findings its moves reach, and how. */
""",""" *  rest on it, each with the causes that come from it alone: which findings its moves reach, and how. What rests on it
 *  is asked at each reading of `slice/question-reading` (`restingOn`), and never taken from what the consumer keeps, so
 *  that an empty answer says that no question the call may see rests on it now, in a copy just put back too. */
"""),
("""export declare const reachedFrom""","// canon:rmtb4v — Silence is earned, and only a member re-points a reference\nexport declare const reachedFrom"),
# V3, here too
("""/** Takes the acts whose notes are to go, the ground and why; and removes""","""/** Takes the acts whose notes are to go, or else the id of something purged; the ground; and why; and removes"""),
(""" *  other three go on. It asks for the password. Rung: terminal; it can never be undone. */
""",""" *  other three go on. It asks for the password. Rung: terminal; it can never be undone.
 *
 *  By something purged goes the note of every re-evaluation that closed a cause reached through it, which is withheld
 *  from every member since. Nobody can be shown one, so the thing is named instead, and any contributing member may,
 *  whoever could see the notes before. It reaches no note on causes of what is still held alone. The answer is
 *  `not_said` whatever it did, the one answer for an id that was purged, is held, is hidden from the call or names
 *  nothing: that there was nothing there, or that a hold keeps the words, is not told, and where nothing was removed no
 *  tombstone is left. */
"""),
("""  { readonly acts: readonly string[]; readonly ground: AsData<ExpungeGround>; readonly reason: string },
  { readonly expunged: true },
""","""  {
    readonly what: { readonly acts: readonly string[] } | { readonly purged: string };
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true | "not_said" },
"""),
("""export declare const expungeFromReevaluations""",ARF+HID+"export declare const expungeFromReevaluations"),
])
ed("slice-aspirations.ts",[
(""" *  it. It looks once a day, takes a bounded batch a firing, the oldest first, does its work before it marks it done,
 *  and asks no outside host and no AI. */
""",""" *  it. While a project's aspiration has a contact judged or a goal under it, it looks once a day; otherwise it wants no
 *  wake, having nothing to do. It takes a bounded batch a firing, the oldest first, and does its work before it marks it
 *  done. It asks no outside host and no AI, so it costs a team no more than the reading of its own rows. */
"""),
])
