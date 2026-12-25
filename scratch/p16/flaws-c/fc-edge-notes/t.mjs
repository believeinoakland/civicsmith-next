const g=await import("/home/user/fc-edge-notes/packages/kernel/record/node_modules/@civicsmith/kernel-grammar/contract.ts");
const core=Object.fromEntries("id object_type schema title current_state prior_state created last_updated produced_by group references state_history annotations_open reeval_pending visuals".split(" ").map(k=>[k,null]));
for (const n of ["1978","","a b",'say "x" \\ y: z',"true","- a","# c","a # c","it's","null"," a","é", '"a" # b']) console.log(JSON.stringify(n), g.frontMatterCarries(n), g.writeDocument({...core,references:[{note:n}]},"").match(/note.*/)?.[0]);
for (const l of ["note: '1978'",'note: "1978"','note: ""',"note:","note: 'it''s'",'note:   "a\\"b"  ','"note": "x"','note: "a" # c','note: a # c','note : a','note: "a',"note: a\r"])
 {const r=g.readDocument(`---\nid: x\nreferences:\n  - kind: k\n    target: t\n    status: confirmed\n    ${l}\n---\nb\n`);console.log(JSON.stringify(l), JSON.stringify(r.fields.references), r.findings.filter(f=>f.key&&f.key!=='id'&&r.fields[f.key]!==undefined).length);}
console.log(JSON.stringify(g.readDocument(`---\nid: x\nreferences: [{kind: k, note: "a, b"}]\nother:\n  - {kind: k, note: a}\n---\nb\n`).fields));
console.log(JSON.stringify(g.readDocument(`---\nid: x\nreferences:\n- kind: k\n  note: a\n- note: b\n  kind: c\n---\nb\n`).fields));
console.log(JSON.stringify(g.readDocument(`---\nid: x\nreferences:\n    - kind: k\n      note: a\n    -   note: b\n        kind: c\n---\nb\n`).fields));
