# Findings on the mend 85fd3b7f3 (read against item 715 and 9pvqmf)

V1, defect. packages/intake/interpretation/src/states.ts:130-137 (`stateBy`); contract.ts:1263-1268 (`DataState`).
The order of `figureStandings` is taken as a ranking of how final each standing is, over the dates, for all four words. It holds
only between unsettled (`partial`, `preliminary`) and settled (`final`, `amended`). Within each pair opposite dates are overridden:
- held: an amended count dated 10 November; asked: the certified (`final`) one dated 1 December -> the amended one is `later`, so the
  certified, newer one is the lesser: listed and not brought in, or its member asked for a reason;
- held: `preliminary` of 3 November; asked: `partial` of 10 November -> the older one is `later`.
Before the mend both were `undetermined` and held nobody up. Sources: 9pvqmf and b7098j ("later or more final": the held one is
neither the later, nor said to be more final); 0f45ks (order of the sources' dates); `figureStandings` of found/calc (contract.ts:266,
"The order ranks nothing"); `WhyLesser` of slice/registers (paper :337-340), the same rule for files: `final` or `amended` against
`partial` or `preliminary`, whichever is dated later, else the dates.
The case the mend is for (preliminary dated after final or amended) is right.

# From the account
A1, gap (older than this unit; not made by the mend). src/stated.ts:304 (`withdrawRun`) and src/proposals.ts:359 (`stateRun`): reasons kept
where nothing cuts them go through `writtenOf` alone (values.ts:62), so one that begins with a web address is taken. pv4be6: such a
reason is refused. Notice n1mf0zwtj is open on it; main's bob-25-dec-late.md:52 gives `withdrawStated` "when the package is next opened".
