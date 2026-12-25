// an item of another piece named in a comment gets its package beside it, once a comment
const W=120;
const rewrap=(c,ind)=>{ // c: a whole /** */ comment with its indentation ind
  const inner=c.replace(/^\/\*\*/,"").replace(/\*\/$/,"");
  const L=inner.split("\n").map(l=>l.replace(/^\s*\*? {0,2}/,"").replace(/\s+$/,""));
  const blocks=[];let cur=null;
  for(const l of L){if(!l.trim()){if(cur!==null)blocks.push(cur);if(blocks.length&&blocks.at(-1)!=="")blocks.push("");cur=null;continue;}
    if(/^- /.test(l)){if(cur!==null)blocks.push(cur);cur=l.trim();continue;}
    cur=cur===null?l.trim():cur+" "+l.trim();}
  if(cur!==null)blocks.push(cur);while(blocks.at(-1)==="")blocks.pop();
  const out=[];let first=true;
  for(const b of blocks){if(b===""){out.push(ind+" *");continue;}
    const bullet=/^- /.test(b);let pre=first?ind+"/** ":ind+" *  ",line="";first=false;
    for(const w of b.split(" ")){const x=line?line+" "+w:w;if((pre+x).length>W){out.push(pre+line);pre=bullet?ind+" *    ":ind+" *  ";line=w;}else line=x;}
    out.push(pre+line);}
  if(out.at(-1).length+3<=W)out[out.length-1]+=" */";else out.push(ind+" */");
  return out.join("\n").slice(ind.length);
};
export function crossRefs(text,n,P,DECL,all,changes){
  let hit=[];
  const r=text.replace(/^([ ]*)(\/\*\*[\s\S]*?\*\/)/gm,(m,ind,c)=>{
    let t=c;const flat=()=>t.replace(/\n\s*\*? {0,2}/g," ");
    for(const Q of all){if(Q===P)continue;const pkg="`"+Q.file.replace("slice-","slice/")+"`";if(flat().includes(pkg))continue;
      const names=[...t.matchAll(/`([A-Za-z_]\w*)(?:\.\w+)?`/g)].filter(x=>DECL.get(x[1])===Q);
      if(!names.length)continue;const x=names[0];
      const at=x.index+x[0].length;t=t.slice(0,at)+" of "+pkg+t.slice(at);hit.push(x[1]);}
    // private consts of codes of ours in quotes stay
    return t===c?m:ind+rewrap(t,ind);});
  if(hit.length){const e=changes.find(c=>c.paper===P.file&&c.item===n);const why="names the package of "+[...new Set(hit)].map(x=>"`"+x+"`").join(", ");if(e)e.why+="; "+why;else changes.push({paper:P.file,item:n,kind:"package named",why});}
  return r;
}
