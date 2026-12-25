import fs from 'node:fs';
const C='docs/engineering/slices/splits/contracts/',P='docs/engineering/slices/port/owed/w6-acquisition-contracts.md';
const rep=(f,prs)=>{let s=fs.readFileSync(f,'utf8');for(const [a,b] of prs){if(s.split(a).length!==2)throw Error(f+': '+a);s=s.replace(a,()=>b)}fs.writeFileSync(f,s);return Buffer.byteLength(s)};
const i=rep(C+'intake-interpretation.ts',[
["/** The file could not be read for its cells. */\n// canon","x"].slice(0,0).length?[]:["/** The file could not be read for its cells. */\n","/** The file could not be read for its cells. The refusal tells its reader's code, as the fact `reason` (`RefusalFact` of\n *  `kernel/ops`), with the reader as its owner. */\n// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms\n"],
["   *  overlap or one stands outside the table. */\n","   *  overlap or one stands outside the table; of a cell, the refusal tells which, as the facts `row` and `column`\n   *  (`RefusalFact` of `kernel/ops`). */\n  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms\n"]]);
const a=rep(C+'intake-acquisition.ts',[
["or the inputs or scores are\n *  empty. */\n","or the inputs or scores are\n *  empty; the refusal tells which, as the fact `field` (`RefusalFact` of `kernel/ops`). */\n// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms\n"]]);
const n=x=>x.toLocaleString('en-US');const bi=i+2101,ba=a+1441;
rep(P,[['77,986 | 80,087',`${n(i)} | ${n(bi)}`],['66,088 | 67,529',`${n(a)} | ${n(ba)}`],
["- Item 556, the notice `ndm92jdry`","- The flaw notice `nnht6tt7j`, that a refusal's details don't reach an op's caller: `CellsUnreadable` tells its reader's code, `table_malformed` of `ContentRefused` the cell, `MeasurementMalformed` the field, each as a fact (`RefusalFact`); `PlaceOutside` tells its bound as `outside`. `PlaceMalformed` tells nothing, since `found/passages` says no more of such a place than that it can't be read, and `PassageOver` is no op's refusal: a function answers it, with its detail.\n- Item 556, the notice `ndm92jdry`"],
["**Who takes the handles.**","- `kernel/ops`: `RefusalFact`, and `facts` of `RefusedWhy`, stand on the branch `claude/p16-refusal-facts`. They must be on `main` before the code of this family.\n\n**Who takes the handles.**"],
["; the words of `TranscriptionQuote`. No act is new.","; the words of `TranscriptionQuote`; and `refusal.fact.row` and `refusal.fact.column`, what the two new facts of a refusal are called. No act is new."],
["the notices `nkjmwtz1a` and `nf9yehsb4` ask only","the notices `nkjmwtz1a`, `nf9yehsb4` and `nes5dysmw` ask only"]]);
console.log(i,bi,a,ba);
