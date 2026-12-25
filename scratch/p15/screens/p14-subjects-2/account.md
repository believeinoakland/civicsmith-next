p14-subjects-2: done, on branch claude/p14-subjects-2 (worktree /home/user/wt/p14-subjects-2), committed and pushed in two commits. No pull request is open: whoever lands it opens one.

DONE
- ui/subjects: three screens with their contract items.
  - `timeline`, /app/timeline/<id>[,<id>...][/<progression>] or /app/timeline/<progression>; opens the kinds `event` and `progression`.
  - `dueDate`, /app/due-date[/<obligation or event>[/<occurrence>]]; opens `obligation`.
  - `proceeding`, /app/proceeding[/<entity>].
- "Follow from here" on Person leads to the Timeline, and of a proceeding to Proceeding.
- ui/settings: Declared bias says that a subject is added on People first, and leads there.
- edge/words: about 340 sentences by key (`screen.timeline|due-date|proceeding.*`).
- ui/interface: the three screens joined. ui/shell needed nothing and is unchanged.
- Canon: change c9jdg7kpd adds the three `implements` links of xqy2n0, and nothing else (docs/canon-index/population/rulings/fold-431-subjects-2.json); the key list of the package's CLAUDE.md is regenerated.
- Pages: ui-drawings.md (what differs from the drawings, and why), owed/p14-subjects-2.md.
- Checks: `pnpm check` of the four packages passed once finished; the subjects test file has 32 cases, 12 of them new. Biome is clean on the changed folders.
- Pictures from made-up answers were taken at both widths, in light alone: Timeline, one thing followed through a progression, the due date, Proceeding, and three open forms (Record an event, Hold an order, a due date from an event). I looked at the first four at both widths, and at Hold an order on a desktop; the other forms were made and not looked at, though no page threw an error. The first four were taken before the last small changes: the source named on what the team did, "called here" before a proceeding's label, and a calendar's confirmation said once. They are in this scratch folder.

CONTRACT CHANGES: three new items; none has a user but ui/interface. `canon merged --dry-run`: no contract notice.

NOTICES
- To close with the pull request's number (`canon notices-done ... --by "#n"`), all raised by this unit's fold and met by it: n0tg9w1jd, njcv8r28z, nsg66fnyr.
- Open on ui/settings, to name in the pull request:
  - nfahaghap (the member's own cover on Your account): `MemberFacts.cover` of kernel/authority doesn't tell it to the member yet (n44x1xgev there).
  - n2texabes (the roster and Your account): the roster's screen stays as it is; its other half is nfahaghap.
  - nrmq5g5hj (two kinds of full copy): rests on slice/export (nmdz5sztv).
- `canon notices --below` also names flaws of other packages, which this unit doesn't touch. Run it again when landing: it exits 1. n7w8yvbcx (`AttestedBy`) can't be met from here: the passages offered come from a search of documents.

DECISIONS, each with its tradeoff
1. A timeline's things are ids in its address, with commas, so any set can be linked to. Against: a long address for many things.
2. Only neighbors in "what they did" are asked for their order, at most 20 pairs. Against: two events further apart whose bands overlap are not told of.
3. Forms open under buttons, one at a time. Against: closing one drops what was written in it, which its button says.
4. An event rests on a passage with a date its document already states, or on the member's word. A date is recorded in Find in this. Against: one more page.
5. Entering a proceeding is two acts on two pages. Against: a name can stand with no court or number, and its page then asks for them.
6. An order's day is held as a stated date, cited (`commitment`), and the due-date screen says that the order states it. Against: another reader of the same duty reads "Set by a commitment".
7. A rule and a kind of proceeding are written by their place's name for them, as no op lists them. Against: the member has to know a name such as records_response. A wrong one is refused in words.
8. Ops of due dates and progressions are taken from substrate/calendar's contract, so moving its code changes nothing here.
9. Confirming or disputing a holiday or office hours stands on the due-date screen, where the canon's acts for it don't list it, since `facts_due` lists them and no other screen has the act (`act_on_local_fact`).

NOT OFFERED, each in the owed page
- slice/action: Confirm the due date, Remind me, the calendar file, the team's own deadlines on a proceeding.
- slice/understanding: Keep a suspected cause as a hunch.
- slice/projects: a project's timeline by the project itself.
- Reads that nobody has: the places' rules and kinds of proceeding (kernel/instance); the progressions declared (substrate/calendar).
- What the assistant proposed in time waits for slice/assistant.
- A decision is entered on Standard, the next unit's screen. Until then Proceeding has decisions only where one was declared otherwise; a report's recommendation can be held now.

QUESTIONS
- Technical, on f1g411 (the kinds of basis): should a day that an order itself states have a basis kind of its own? I recommend yes, in substrate/obligations and found/civil-time. Meanwhile decision 6.
- None for Bob.

FOR WHOEVER COMES NEXT: shoot.ts and program.ts in this folder draw any screen of the interface from made-up answers: `OUT=<folder> SHOTS='[["name","/app/address","words of a button to press"]]' node shoot.ts`.
