import {items} from "./lib.mjs";
let s=null;for(const i of items){if(i.sec!==s){s=i.sec;console.log("\n# "+s)}process.stdout.write(i.name+"("+i.raw.length+") ")}
console.log("\n",items.length, items.filter(i=>!/^export/.test(i.code)).map(i=>i.name).join());
