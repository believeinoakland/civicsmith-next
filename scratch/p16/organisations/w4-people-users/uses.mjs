import {readFileSync as r} from "node:fs";import {execSync} from "node:child_process";
const both=execSync(`node ${process.argv[2]}/items.mjs`,{encoding:"utf8"}).split("\n").filter(l=>l.startsWith("BOTH")).map(l=>l.split(" ")[1]);
console.log(both.length);
for(const f of execSync(`git grep -l '@civicsmith/substrate-organisations"' -- '*.ts' '*.tsx'`,{encoding:"utf8"}).trim().split("\n")){const t=r(f,"utf8");for(const m of t.matchAll(/^(import|export) (type )?\{([^}]*)\} from "@civicsmith\/substrate-organisations";/gm)){const h=m[3].split(",").map(x=>x.trim().replace(/^type /,"").split(" as ")[0]).filter(x=>both.includes(x));if(h.length)console.log(f,m[1],h.join(" "))}
if(/import\("@civicsmith\/substrate-organisations|\* as \w+ from "@civicsmith\/substrate-organisations|vi.mock/.test(t))console.log("STAR",f)}
