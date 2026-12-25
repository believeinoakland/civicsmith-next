import re
def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
T='packages/substrate/time/'
sub(T+'contract.ts',
(" *  whoever added it read: a status only hidden attestations state is `null`, undetermined, and such a where reads as not\n *  known. `statusBy` is the attestation its status is read from, `null` with it, so what is derived from a status is\n *  shown only to who may see it stated; after a split it may be one the other event holds. */",
 " *  whoever added it read: a status only hidden attestations state is `null`, undetermined, and such a where reads as not\n *  known. `kindBy` and `statusBy` are the attestations its kind and its status are read from, so what is derived from\n *  either is shown only to who may see it stated; after a split each may be one the other event holds. `kindBy` is\n *  `null` where no attestation the call sees states the kind and it reads as held; `statusBy`, with its status. */"),
("  readonly kind: EventKind;\n  readonly status: EventStatus | null;\n  readonly statusBy","  readonly kind: EventKind;\n  readonly kindBy: AttestationId | null;\n  readonly status: EventStatus | null;\n  readonly statusBy"))
sub(T+'src/events.ts',
("export function kindSeen(state: TimeState, ctx: CallContext, id: EventId, tx: Transaction | null = null): EventKind {\n  const [stated] = statedSeen(state, ctx, id, \"kind\", tx);\n  if (stated !== undefined) return json<EventKind>(stated.value);\n  const [row] = rowsIn(state, tx, sql`SELECT kind FROM ${EVENT} WHERE id = ${id}`);\n  return text(row?.kind) as EventKind;\n}\n",
"""export const kindSeen = (state: TimeState, ctx: CallContext, id: EventId, tx: Transaction | null = null): EventKind =>
  kindStated(state, ctx, id, tx).kind;

/** An event's kind as `kindSeen` reads it, and the attestation that states it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function kindStated(
  state: TimeState,
  ctx: CallContext,
  id: EventId,
  tx: Transaction | null = null,
): Pick<Event, "kind" | "kindBy"> {
  const [stated] = statedSeen(state, ctx, id, "kind", tx);
  if (stated !== undefined) return { kind: json<EventKind>(stated.value), kindBy: stated.by };
  const [row] = rowsIn(state, tx, sql`SELECT kind FROM ${EVENT} WHERE id = ${id}`);
  return { kind: text(row?.kind) as EventKind, kindBy: null };
}
"""),
("    kind: kindSeen(state, ctx, id),\n    ...statusSeen","    ...kindStated(state, ctx, id),\n    ...statusSeen"))
D='packages/substrate/datasets/'
sub(D+'src/uses.ts',("    stated.dated(event.value);\n","    stated.dated(event.value);\n    if (event.value.kindBy !== null) stated.attested(event.value, [event.value.kindBy]);\n"))
O='packages/substrate/obligations/'
sub(O+'src/powers.ts',
("/** The held uses of powers the call may see, of an office or of every one, oldest first, with whether more were\n *  held: what a member freezes into a table. */","/** The held uses of powers the call may see, of an office or of every one, oldest first, with whether more were\n *  held: what a member freezes into a table. Events merged into one are one use of the power, though each was linked. */"),
("    for (const one of usesOf(state, ctx, text(held.row.id), ask.from, ask.to))\n      if (one.use.linked)\n        found.push({","    const met = new Set<string>();\n    for (const one of usesOf(state, ctx, text(held.row.id), ask.from, ask.to))\n      if (one.use.linked && !met.has(one.event.id)) {\n        met.add(one.event.id);\n        found.push({"),
("          start: startOf(one.event),\n        });\n  }\n  found.sort","          start: startOf(one.event),\n        });\n      }\n  }\n  found.sort"))
sub(O+'contract.ts',
("One held use of a power, as `substrate/analysis` freezes","One held use of a power, as `substrate/datasets` freezes"),
(" *  nowhere last and answered whatever the days, as `usesOfPower` does, with whether more were held. Read by\n *  `substrate/analysis` when a member freezes them into a table. */"," *  nowhere last and answered whatever the days, as `usesOfPower` does, with whether more were held. An act is one use\n *  of a power, though events since merged were each linked to it. Read by `substrate/datasets` when a member freezes\n *  them into a table, and by `substrate/patterns`. */"),
(" *  (`substrate/analysis`, the slices)"," *  (`substrate/datasets`, the slices)"))
M='packages/substrate/money/'
sub(M+'contract.ts',
("A table's key as `substrate/analysis`","A table's key as `substrate/datasets`"),
("A binding's key as `substrate/analysis`","A binding's key as `substrate/datasets`"),
("who adopted it and when. Analysis's own","who adopted it and when. Datasets' own"),
("Absent, analysis names","Absent, datasets names"),
("/** Analysis's read of","/** Datasets' read of"),
("refuses with analysis's own code","refuses with datasets' own code"),
("with `substrate/analysis`' resolver","with `substrate/datasets`' resolver"),
("One row of a bound table, as `substrate/analysis` gives","One row of a bound table, as `substrate/datasets` gives"),
("sheet gave it, as every `row` below is), and the fact's fields its adopted column roles give, each as written in\n *  the row: `amount`","sheet gave it, as every `row` below is), and the fact's fields its adopted column roles give, each as the table\n *  holds it, a cell held undetermined left out: `amount`"),
("Called by `substrate/analysis` at a member's","Called by `substrate/datasets` at a member's"))
s=open(M+'CLAUDE.md').read(); s=s.replace("which `substrate/analysis` calls at a member's","which `substrate/datasets` calls at a member's").replace("(`substrate/analysis`' resolver)","(`substrate/datasets`' resolver)"); open(M+'CLAUDE.md','w').write(s)
R='packages/substrate/organisations/'
sub(R+'contract.ts',("A table's key as `substrate/analysis`","A table's key as `substrate/datasets`"),("with `substrate/analysis`' roster","with `substrate/datasets`' roster"))
sub(R+'CLAUDE.md',("(`substrate/analysis`' rosters)","(`substrate/datasets`' rosters)"))
F='packages/intake/file-safety/'
sub(F+'contract.ts',
("`captureReader` to `substrate/analysis` and\n *  `forgetWaiting` to `intake/sources`, and fills `registerWaitingFiles`.","`captureReader` to `substrate/datasets` and\n *  `substrate/analysis` and `forgetWaiting` to `intake/sources`, and fills `registerWaitingFiles`."),
("/** Takes the handle, and returns the reader `substrate/analysis` is given (`AnalysisStart.captures`): it takes the\n *  call's","/** Takes the handle, and returns the reader `substrate/datasets` and `substrate/analysis` are given: it takes the\n *  call's"))
sub(F+'CLAUDE.md',("(for `substrate/analysis`)","(for `substrate/datasets` and `substrate/analysis`)"))
