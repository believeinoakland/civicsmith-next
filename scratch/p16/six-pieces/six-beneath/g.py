def edit(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('slice/guides/contract.ts',[
(''' *  administrators: the project of a proposal from a run over one, `null` for what belongs to none; the ground, by whom
 *  and when; and never of which guide or proposal. `next` is the position to read the next page after (the one given,
 *  when none is returned). Internal: it applies no sight. */''',''' *  administrators: the project of a proposal from a run over one, `null` for what belongs to none; what the hold was
 *  asked of (`over`: that project, or `null` for the whole store, where any hold in the team covers it), by which its
 *  placers are found; the ground, by whom and when; and never of which guide or proposal. `next` is the position to
 *  read after: the one given where nothing followed, so that the end is never read as the start. Internal: it applies
 *  no sight. */'''),
('''    readonly project: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
''','''    readonly project: Id<string> | null;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
''')])
edit('slice/guides/src/expunge.ts',[('''    .map((row) => ({
      position: Number(row.position) as C.GuideWordsExpungedPosition,
      project: row.project === null ? null : (String(row.project) as Id<string>),
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
''','''    .map((row) => {
      const project = row.project === null ? null : (String(row.project) as Id<string>);
      return {
        position: Number(row.position) as C.GuideWordsExpungedPosition,
        project,
        // The hold was asked of the project, and of the whole store for what belongs to none (`covering`).
        over: project,
        ground: String(row.ground) as ExpungeGround["ground"],
        by: String(row.by) as Actor,
        at: String(row.at) as Instant,
        hold: String(row.hold) as "in_place" | "unknown",
      };
    });
''')])
edit('slice/guides/test/workers/expunge.cases.ts',[('''expunged.map(({ project, ground, by, hold }) => [project, ground, by, hold]),
      [
        [null, "court_order", "ann", "in_place"],
        [TIPS, "lawful_demand", "ann", "in_place"],
        [null, "unlawful_to_hold", "bo", "unknown"],''','''expunged.map(({ project, over, ground, by, hold }) => [project, over, ground, by, hold]),
      [
        [null, null, "court_order", "ann", "in_place"],
        [TIPS, TIPS, "lawful_demand", "ann", "in_place"],
        [null, null, "unlawful_to_hold", "bo", "unknown"],''')])
edit('edge/words/src/words/refusals.ts',[('''  tie_recorded: ["This was recorded as the step's when it was made, so it stays.", "There is nothing more to do."],
''',''),
('''  product_not_tied: ["This step has no such result that you can see.", "Reload the step."],''','''  product_not_tied: [
    "You have added no such result to this step, that you can see.",
    "Reload the step. Only whoever added a result can take that back.",
  ],''')])
edit('edge/words/src/words/acts.ts',[('''  untie_step_product: ["Take this off the step", "It stays in the record."],''','''  untie_step_product: [
    "Take back that you added this",
    "It leaves the step unless somebody else added it too, or it came of work done for the step. It stays in the record.",
  ],''')])
edit('edge/words/src/words/codes/slice-steps.ts',[('''  | At<Steps.ProductShown, "found">
''','''  | At<Steps.ProductShown, "found">
  | Steps.TieMade
'''),
('''  product_tied: "Something that came of it was added.",
  product_untied: "Something was taken off it.",
''','''  by_hand: "Added by a member",
  by_act: "Recorded when it came",
  product_tied: "Something that came of it was added.",
  product_untied: "An addition to it was taken back.",
''')])
