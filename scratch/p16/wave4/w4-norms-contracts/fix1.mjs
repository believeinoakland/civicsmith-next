import { readFileSync, writeFileSync } from "node:fs";
let t = readFileSync("edits.mjs","utf8");
const r=(a,b)=>{ if(t.split(a).length!==2) throw new Error("n="+(t.split(a).length-1)+" "+a); t=t.replace(a,()=>b); };
// V1
r("each marked; one whose source the call may not see is left out. */","each marked; one whose source the call may not see, or lies in a text kept from it, is left out. */\n// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team");
// V2
r("forcesOf: { why: elsewhere, with: [[\"as `readNorm` answers them (withdrawn\", `as \\`readNorm\\` of ${NB} answers them (withdrawn`]] },",
"forcesOf: { why: \"says itself which forces are answered, in place of a read that now takes them from it\", with: [[\"the context may see, as `readNorm` answers them (withdrawn ones included, each marked), whatever the call's class.\", \"whose passage the call may see, withdrawn ones included, each marked, whatever the call's class: none where the norm's text is kept from the caller.\"]] },");
// V6
r("  FACT_ID: {","  FactUnknown: { why: \"answered by `withdrawBinding` too, of a fact that isn't the core's\", with: [[\"No fact of the core's has that id,\", \"No fact the act takes has that id,\"]] },\n  FACT_ID: {");
r("  CitationRefused: { why: passages, with: [","  CitationRefused: { why: \"what may be cited is said by `kernel/passages`; and a proposal is received in norm-binding\", with: [\n    [\"Every act and proposal here that takes a passage\", `Every act, and every proposal to ${NB}, that takes a passage`],");
// A1
r("  writeOverride: { why: passages,","  Relation: { why: \"says once what a call must see for a relation to be answered (`relationSeen` on main), which binding rests on\", with: [[\"the instant, the reason, and its withdrawal or `null`.\", \"the instant, the reason, and its withdrawal or `null`. A caller who may not see both ends, the passage cited and the event it takes effect at is answered nothing of it, nor is it applied to any answer of theirs.\"]] },\n  relationsOf: { why: \"which relations may be seen is said on `Relation`\", with: [[\"the relations of that set the caller may see both ends of;\", \"the relations of that set the caller may see (`Relation`);\"]] },\n  relationsAt: { why: \"which relations may be seen is said on `Relation`\", with: [[\"that the context may see both ends of,\", \"that the call may see (`Relation`),\"]] },\n  writeOverride: { why: passages,");
// V5, V4
r("// Everything it holds is team-wide, in the meaning scope.\n","// Everything it holds is team-wide, in the meaning scope, except what the rule below keeps from a call, and a proposal,\n// which \\`readProposal\\` keeps from a viewer who may not fully see its project or may not see something it names.\n");
r(`An adoption or an imposition names norms (the one it is of, the norm that adopts and
// the law that imposes), a passage and events, and an answer may rest on a relation. Where the call may not see one of
// them, a norm as \\\`substrate/norms\\\`' \\\`NormUnknown\\\` says, that adoption, imposition or relation is neither answered,
// named, counted nor applied, and each answer is worked out as if it were not held.`,
`An adoption, an imposition or a benchmark declaration names norms (the one
// it is of, the norm that adopts, the law that imposes), the first two a passage and events too, and an answer may rest
// on a relation, as \\\`substrate/norms\\\`' \\\`Relation\\\` says who may see it. Where the call may not see one of them, a norm as
// \\\`NormUnknown\\\` there says, that adoption, imposition, declaration or relation is neither answered, named, counted nor
// applied, and each answer is worked out as if it were not held.`);
// V3, V7
r("incorporations, these with theirs in turn; and never a benchmark or a kind's default, by which nothing incorporated comes to bind, so that it may be empty.","incorporations; and never a benchmark or a kind's default, by which nothing incorporated comes to bind, so that it may be empty. It carries that once in an answer, where the answer, read from its beginning, first names it: named again, as where two ways or a circle lead to it, it has `null`, as the norm asked of always has, whose basis is the answer's own. So no relation is named twice.");
r("[\"readonly adoption: FactId\", \"readonly adoption: BindingFactId\"],","[\"readonly restsOn: readonly BindingBasis[];\", \"readonly restsOn: readonly BindingBasis[] | null;\"], [\"readonly adoption: FactId\", \"readonly adoption: BindingFactId\"],");
r("An incorporating norm is followed by every way that leads to it, and never back to a norm on the way it was reached by.","Each norm that leads to this one by incorporations is worked out once, for the body and the date, however many ways lead from it, and counts on each of them; and norms that incorporate one another in a circle neither put one another in force nor leave one another undetermined by that alone.");
writeFileSync("edits.mjs",t);
