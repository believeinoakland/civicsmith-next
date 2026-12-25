import fs from "node:fs";
let d=fs.readFileSync("datasets.plan.mjs","utf8"), a=fs.readFileSync("analysis.plan.mjs","utf8"), b=fs.readFileSync("build.mjs","utf8");
for(const n of ["tablesHeld","readDraw","DrawMade","DrawnThing","drawsFrom","TableGiven","MoneyRolesGiven","ObservedGiven"]) d=d.replace(`"+${n}",`,"").replace(`,"+${n}"`,"");
d+="\nfor(const n of ['RecordedDraw','recordDraw','Visit','Estimate','SetUnknown','DrawRefused','DrawKey'])delete edits[n];";
for(const n of ["CalculationGiven","WorkbookGiven","WorkbookUnchecked","patternNoticedBy"]) a=a.replace(`"+${n}",`,"").replace(`,"+${n}"`,"");
a+="\nfor(const n of ['RecomputeDiffers','acceptCalculation','Recompute','LintKind','Workbook','PatternResult'])delete edits[n];";
fs.mkdirSync("before",{recursive:true});fs.writeFileSync("before/datasets.plan.mjs",d);fs.writeFileSync("before/analysis.plan.mjs",a);fs.writeFileSync("before/build.mjs",b);fs.copyFileSync("parse.mjs","before/parse.mjs");fs.copyFileSync("source.ts","before/source.ts");
