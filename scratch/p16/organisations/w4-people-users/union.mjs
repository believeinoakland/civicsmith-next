import fs from "node:fs";
const re=/<<<<<<< HEAD\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> origin\/main\n/g;
const u="packages/ui/subjects/";
for(const f of ["package.json","src/ops.ts","test/subjects.test.ts"]) fs.writeFileSync(u+f,fs.readFileSync(u+f,"utf8").replace(re,"$1$2"));
const t=u+"tsconfig.json";
fs.writeFileSync(t,fs.readFileSync(t,"utf8").replace(re,(_,a,b)=>a&&b?a+"    },\n    {\n"+b:a+b));
JSON.parse(fs.readFileSync(t,"utf8"));JSON.parse(fs.readFileSync(u+"package.json","utf8"));
