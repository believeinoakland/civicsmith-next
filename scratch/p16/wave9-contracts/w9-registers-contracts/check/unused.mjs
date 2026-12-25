import fs from 'fs';
for(const p of ['found-register-files','slice-registers','slice-register-imports']){const t=fs.readFileSync('docs/engineering/slices/splits/contracts/'+p+'.ts','utf8');const c=t.replace(/\/\*\*[\s\S]*?\*\//g,'').replace(/\/\/.*/g,'');const names=[...c.matchAll(/^import type \{([\s\S]*?)\}/gm)].flatMap(m=>m[1].split(',').map(x=>x.trim()).filter(Boolean));for(const n of names){const k=(c.match(new RegExp('\\b'+n+'\\b','g'))||[]).length;if(k<2)console.log(p,'unused',n)}
// undefined backticked items
}
