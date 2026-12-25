import {readFileSync,writeFileSync} from "node:fs";
let s=readFileSync("fix.mjs","utf8");const k=s.indexOf('run("slice-project-stances"');s=s.slice(0,k)+`
run("slice-project-journal",{Milestone:{doc:[["(\`Moved\`)","(\`Moved\` of \`slice/project-stances\`)"]]}},[]);
run("slice-projects",{ProjectShown:{doc:[["(\`Moved\`)","(\`Moved\` of \`slice/project-stances\`)"],["\`null\` alike for none and for one the caller may not learn of, so that it never tells that there is one;","which is given only where that one too is in the caller's sight, as \`projectOrigin\` of \`kernel/authority\` gives a clone's, and is \`null\` alike for none and for any other, so that it never tells that there is one;"]]},
 startFrom:{doc:[["to whoever may learn of that one (\`ProjectShown.begunFrom\`)","to whoever sees that one too (\`ProjectShown.begunFrom\`)"]]}},[
 ["// project is closed and its watches still go on until the act is repeated. Reopening is written here first, and\\n// authority is called last. Each step repeated changes nothing.","// project is closed and its watches still go on, which \`readProject\` says, until the act is repeated. Reopening is\\n// written here first, and authority is called last. Each step repeated changes nothing."]]);
`;writeFileSync("fix2run.mjs",s);
