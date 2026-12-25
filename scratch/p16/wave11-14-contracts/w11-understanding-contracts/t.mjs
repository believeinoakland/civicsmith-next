import {SRC,parts,join} from "./lib.mjs";
let bad=0;for(const c of SRC){const j=join(parts(c.text));if(j!==c.text){bad++;if(bad<4){console.log(c.name);console.log(c.text.slice(0,600));console.log("=>");console.log(j.slice(0,600))}}}
console.log(SRC.length,"items,",bad,"wrap otherwise");
