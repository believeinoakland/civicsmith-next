import {parse,assignment} from './parse.mjs';
const {items,secText}=parse('resolved.ts');const {of,secs}=assignment();
const z={};for(const it of items){if(!of[it.name]){console.log('unassigned',it.name);continue}z[of[it.name].pkg]=(z[of[it.name].pkg]??0)+Buffer.byteLength([...it.comment,it.decl].join('\n'))+2}
console.log(items.length,Object.keys(of).length,Object.keys(of).filter(n=>!items.some(i=>i.name===n)),z,Object.keys(secText),secs);
