import fs from 'node:fs';
let s=fs.readFileSync('source.ts','utf8');
const blocks=[...s.matchAll(/<<<<<<< held\.ts\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> main\.ts\n/g)];
if(blocks.length!==6) throw 1;
const pick=[
// TextComplete: main's side (the same words, with "may be missing")
b=>b[2],
// UnreadItem: branch's
b=>b[1],
// unreadOf: branch's
b=>b[1],
// UnitShown: branch's, naming where formats says it
b=>b[1].replace("told whether any are hidden, of struck","told whether any are hidden (`Unit.hidden` of `found/formats`), of struck"),
// PassagePart
b=>" /** One piece of the text at a place, as `PassageText` gives it, and whether the file hides it, `false` meaning what it\n *  does in `UnitShown`. */\n".slice(1),
// UnitIndexed
b=>b[2],
];
let i=0;
s=s.replace(/<<<<<<< held\.ts\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> main\.ts\n/g,(...b)=>pick[i++](b));
fs.writeFileSync('resolved.ts',s);
