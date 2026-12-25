import { readFileSync, writeFileSync } from "node:fs";
let t = readFileSync("edits.mjs","utf8");
const r=(a,b)=>{ if(t.split(a).length!==2) throw new Error("n="+(t.split(a).length-1)+" "+a); t=t.replace(a,()=>b); };
r("A caller who may not see both ends, the passage cited and the event it takes effect at is answered nothing of it, nor is it applied to any answer of theirs.\"]]","Where the call may not see one of its ends, the passage cited or the event it takes effect at, it is neither answered, counted nor applied.\"], [\"// canon:gqk82v\", \"// canon:p80hn5 — A fact from a public document follows that document's visibility\\n// canon:gqk82v\"]]");
r("a search finds no such body and nothing so recorded, which is true: a program without that package holds none.","a search finds no such body and nothing so recorded.");
r("nothing of the act stands, neither a norm's bundle, a fact, nor a change told by \\`normsChangedAfter\\`, and what it refused","nothing of the act stands, and what it refused");
r("None is shown to anybody, since they count","None is shown, since they count");
r(`declaration names norms (the one
// it is of, the norm that adopts, the law that imposes), the first two a passage and events too, and an answer may rest
// on a relation, as \\\`substrate/norms\\\`' \\\`Relation\\\` says who may see it. Where the call may not see one of them, a norm as
// \\\`NormUnknown\\\` there says, that adoption,`,`declaration names norms (the one it is
// of, the norm that adopts, the law that imposes), the first two a passage and events too, and an answer may rest on a
// relation. Where the call may not see one of them, a norm as \\\`NormUnknown\\\` of \\\`substrate/norms\\\` says and a relation as
// its \\\`Relation\\\` does, that adoption,`);
r("It carries that once in an answer, where the answer, read from its beginning, first names it: named again, as where two ways or a circle lead to it, it has `null`, as the norm asked of always has, whose basis is the answer's own. So no relation is named twice.","It carries that where the answer, read from its beginning, first names it; named again, as where two ways or a circle lead to it, it carries `null`, and so does the norm asked of, whose basis is the answer's own. So an answer names no relation twice.");
r("Each norm that leads to this one by incorporations is worked out once, for the body and the date, however many ways lead from it, and counts on each of them; and norms that incorporate one another in a circle neither put one another in force nor leave one another undetermined by that alone.","Each norm that leads to this one by incorporations is worked out once in an answer, however many ways lead from it, and counts on each of them; and a circle of norms that incorporate one another puts none of them in force, and leaves none undetermined, by itself.");
writeFileSync("edits.mjs",t);
