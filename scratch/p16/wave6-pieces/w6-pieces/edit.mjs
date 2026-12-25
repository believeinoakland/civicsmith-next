import fs from "node:fs";
const f="packages/intake/text/contract.ts";let t=fs.readFileSync(f,"utf8");
const rep=(a,b)=>{if(t.split(a).length!==2)throw new Error("not once: "+a);t=t.replace(a,b);};
rep("/** The place given is none that `found/passages` can read. */",
`/** The place given is none that \`found/passages\` can read. An op tells as facts the field that cannot be read (\`field\`)
 *  and why (\`reason\`), and nothing more of a value that is no place at all. */`);
rep(` *  \`place_outside\` as \`kernel/ops\` carries one, as \`outside\`, and with \`place_malformed\` nothing. */`,
` *  \`place_outside\` as \`kernel/ops\` carries one, as \`outside\`. */`);
fs.writeFileSync(f,t);
