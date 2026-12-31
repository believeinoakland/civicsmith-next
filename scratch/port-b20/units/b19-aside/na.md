The page Standard never lets a member say why they set a proposal aside. Read in the code on 31 December 2026; nothing was run.

What goes wrong: the act on a proposed rule, force, relation, adoption or imposition is drawn with `reason: "none"` and always sends `reason: null` (`proposedOn` in packages/ui/subjects/src/standard.ts at 3905f7837d). `b386fv` promises "A member may instead set a proposal aside, with a reason if they wish", and `setAsideNormsProposal` of substrate/norm-binding takes and keeps one. So whoever looks back at what was set aside there reads "No explanation is shown." of every one, though nobody was asked.

To mend: a field for why that may be left empty, as on the page Power.
