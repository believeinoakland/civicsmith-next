import os
exec(open('/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms/fix1.py').read().split("sub('src/inforce.ts'")[0])
os.chdir('/home/user/w4-norms/packages/substrate')
sub('norm-binding/contract.ts',[
("""/** Takes the acceptance of a proposal (as proposed, edited, or in the member's own words, what it proposes staying of
 *  the kind it is, a norm a norm, else `arguments_malformed`; a norm's acceptance carries
 *  the declaration's fields that the proposal leaves open, and always the member's own reason) and performs the act it
 *  proposes as the member's own,""",
"""/** Takes the acceptance of a proposal (as proposed, edited, or in the member's own words; a norm's acceptance carries
 *  the declaration's fields that the proposal leaves open, and always the member's own reason) and performs the act it
 *  proposes, never another (an edit of one shape into another is `arguments_malformed`), as the member's own,"""),
("""(one day for a date,
 *  an event's band of days, each bound inclusive, and `null` where the band is open there), or `null` where the event it starts at, or the event that adopts,
 *  has no date the call may read, or is put off and its new day not known, or canceled. */""",
"""(one day for a date,
 *  an event's band of days, each bound inclusive, one `null` where the band is open there), or `null` where the event it
 *  starts at, or the event that adopts, has no date the call may read, or is put off and its new day not known, or
 *  canceled. */"""),
])
B="`substrate/norm-binding`"
sub('obligations/contract.ts',[
("// It reads organisations for the obligor, the norms core for authority, contracts","// It reads organisations for the obligor, the norms core for authority, "+B+" for whom a norm binds, contracts"),
("One the person owes under a law or an order the norms core answers\n *  does not bind them","One the person owes under a law or an order "+B+"\n *  answers does not bind them"),
("under a law the norms core answers is a benchmark for them on the day read. Read from the","under a law "+B+" answers is a benchmark for them on the day read. Read from the"),
("binds them on the date as the norms core answers it (","binds them on the date as "+B+" answers it ("),
("or under one the norms core answers does not bind them (","or under one "+B+" answers does not bind them ("),
("the norms core answers that it does not bind them;",B+" answers that it does not bind them;"),
("under a law the norms core has since answered is a benchmark","under a law "+B+" has since answered is a benchmark"),
("under a law the norms core answers is a benchmark for them on the day read, as the binding","under a law "+B+" answers is a benchmark for them on the day read, as the binding"),
("or a norm still a proposal in the norms core, by that proposal\n *  (`substrate/norms`' `ProposalId`, of a proposed norm)","or a norm still a proposal in "+B+", by that\n *  proposal (`substrate/norms`' `ProposalId`, of a proposed norm)"),
])
sub('obligations/src/handle.ts',[
("the norms core's commitments reader and\n// calendar's live deadlines.",B+"'s commitments reader\n// and calendar's live deadlines."),
("under a law the norms core answers does not bind them on that date is\n *  left out.","under a law "+B+" answers does not bind them on that\n *  date is left out."),
])
sub('obligations/src/fields.ts',[
("whether it binds them on the day, as the norms core answers\n *  it from","whether it binds them on the day, as\n *  "+B+" answers it from"),
("where the core does not answer for the call","where that does not answer for the call"),
("law or order the norms core does not answer as not binding them","law or order "+B+" does not answer as not binding them"),
])
sub('obligations/src/transitions.ts',[("under a law the norms core answers is a benchmark","under a law "+B+" answers is a benchmark")])
sub('analysis/src/compute.ts',[("or with the norms core's reason","or with the reason "+B+" gives")])
sub('analysis/contract.ts',[("the comparison with the norms core's reason. Whether the measure's definition differs from the target's own is\n *  said beside it, never judged equal.","the comparison with the reason "+B+" gives. Whether the measure's definition differs from the\n *  target's own is said beside it, never judged equal.")])
sub('time/contract.ts',[("by the norms core, which checks that an event given as an adopting act","by "+B+", which checks that an event given as an adopting act")])
sub('standards/src/reads.ts',[
('''  const lag =
    start === null || start.first !== start.last || dated === null
''','''  const lag =
    start === null || start.first === null || start.first !== start.last || dated === null
'''),
('''    const start = one.held.start as { readonly first: string; readonly last: string };
    return { first: dayNumber(start.first) as number, last: dayNumber(start.last) as number };
''','''    // A band open at an end reaches past every day there.
    const { first, last } = one.held.start as { readonly first: string | null; readonly last: string | null };
    return {
      first: first === null ? Number.NEGATIVE_INFINITY : (dayNumber(first) as number),
      last: last === null ? Number.POSITIVE_INFINITY : (dayNumber(last) as number),
    };
'''),
])
