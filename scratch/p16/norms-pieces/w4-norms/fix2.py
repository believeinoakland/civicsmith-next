exec(open('/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms/fix1.py').read().split("sub('src/inforce.ts'")[0])
s=open('src/resting.ts').read()
a=s.index("    const seen = (norm: string)"); b=s.index("    const kept: KeptOnDocuments[]")
s=s[:a]+'''    const seen = (bundle: string): boolean => document(bundle as Id<string>) !== "hidden";
    const goes = (passages: readonly CitedPassage[], events: readonly string[]): boolean =>
      passages.some((one) => document(one.document as Id<string>) === "goes") ||
      events.some((one) => event(one as Id<string>) === "goes");
    const resting = new Set<string>();
    for (const row of state.rows(sql`SELECT * FROM ${NORM}`))
      if (seen(text(row.id)) && goes(restsOn(state, row), eventsOf(state, row))) resting.add(text(row.id));
    // A fact is seen only with everything its row names; a part of its detail is withheld alone.
    for (const { norm, row, detail } of standingFacts(state)) {
      const { norms, passages, events } = row;
      const stands =
        [...norms, ...passages.map((one) => one.document)].every(seen) &&
        events.every((one) => event(one as Id<string>) !== "hidden");
      if (stands && (goes(passages, events) || goes(detail.passages, detail.events))) resting.add(norm);
    }
'''+s[b:]
open('src/resting.ts','w').write(s)
s=open('src/state.ts').read()
a=s.index("/** Whether the call may fully see the project"); b=s.index("/** Rows a statement run in a transaction")
s=s[:a]+s[b:]
open('src/state.ts','w').write(s)
s=open('src/facts.ts').read()
a=s.index("/** The norms a fact names, the one it is about first"); b=s.index("/** Every standing fact's norm")
s=s[:a]+'''/** The norms a fact names, the one it is about first, and the passages and the events. */
type Named = {
  readonly norms: readonly [string, ...string[]];
  readonly passages: readonly CitedPassage[];
  readonly events: readonly string[];
};

/** The norms, the passages and the events a fact's row names. */
function namedBy(kind: FactKind, row: Row): Named {
  const p = (value: unknown) => json<CitedPassage>(value);
  const event = (value: unknown): string[] => {
    const read = value === null ? null : json<{ event?: string }>(value);
    return typeof read?.event === "string" ? [read.event] : [];
  };
  switch (kind) {
    case "portion":
      return { norms: [text(row.norm)], passages: portionPassages(row), events: [] };
    case "force":
      return { norms: [text(row.norm)], passages: [p(row.cites)], events: [] };
    case "relation":
      return {
        norms: [text(row.from_norm), text(row.to_norm)],
        passages: [p(row.cites)],
        events: event(row.effective),
      };
    case "override":
      return { norms: [text(row.by_norm), text(row.target_norm)], passages: [p(row.cites)], events: event(row.until) };
    case "known_through":
      return { norms: [text(row.norm)], passages: [p(row.source)], events: [] };
  }
}

'''+s[b:]
s=s.replace("(named.events ?? []).every(","named.events.every(")
s=s.replace("  portionSeen,\n","  portionSeen,\n  proposalSeen,\n",1)
open('src/facts.ts','w').write(s)
s=open('src/relations.ts').read()
import re
s=s.replace("  portionSeen,\n","  portionSeen,\n  proposalSeen,\n",1)
open('src/relations.ts','w').write(s)
sub('contract.ts',[
("a citation, reason","a citation, reason") if False else (" or a citation is not on one line; the\n *  detail names it. */"," or a citation is not on one line. */"),
("the proposal it was adopted from (`null` to a\n *  viewer who may not fully see the project it was made for)","the proposal it was adopted from (`null` to a\n *  viewer who may not see that proposal, as wherever a fact here names one)"),
("/** A proposal being taken up here: its id, which the row made keeps; the project it was made for, or `null`, which a\n *  norm made keeps too, so that the id is withheld as `Norm` says; the arguments","/** A proposal being taken up here: its id, which the row made keeps; the arguments"),
("  readonly proposal: ProposalId;\n  readonly project: Id<string> | null;\n","  readonly proposal: ProposalId;\n"),
(" names a norm, a passage or an event the call may not see. */\n"," names a norm, a passage or an event the call may not see. And whether the call may see a proposal. */\n"),
("    readonly passages: readonly CitedPassage[];\n  }[];\n};","    readonly passages: readonly CitedPassage[];\n  }[];\n  readonly proposalSeen: (ctx: CallContext, proposal: ProposalId) => boolean;\n};"),
])
