const W=120;
function fill(words,first,rest){ const out=[]; let cur=first; let empty=true; for(const w of words){ if(!empty && cur.length+1+w.length>W){ out.push(cur); cur=rest+w; } else { cur=empty?cur+w:cur+" "+w; } empty=false; } out.push(cur); return out; }
export function reflow(text){ return text.replace(/^([ \t]*)\/\*\*([\s\S]*?)\*\//gm,(all,ind,inner)=>{
  const ls=inner.split("\n").map((l,i)=>i===0?l.replace(/^ /,""):l.replace(/^\s*\* ?/,"").replace(/^ /,""));
  while(ls.length&&ls.at(-1).trim()==="") ls.pop();
  const paras=[]; for(const l of ls){ const t=l.trimEnd(); const kind=t.trim()===""?"blank":/^\s*\|/.test(t)?"table":/^\s*(- |\d+\. )/.test(t)?"item":"text"; const last=paras.at(-1);
    if(kind==="text"&&last&&(last.kind==="text"||last.kind==="item")) last.words.push(...t.trim().split(/\s+/)); else if(kind==="table"||kind==="blank") paras.push({kind,line:t.trim()}); else paras.push({kind,words:t.trim().split(/\s+/)}); }
  const p=ind+" *  "; const out=[]; paras.forEach(q=>{ if(q.kind==="blank") out.push(ind+" *"); else if(q.kind==="table") out.push(p+q.line); else if(q.kind==="item") out.push(...fill(q.words,p,p+(/^\d/.test(q.words[0])?"   ":"  "))); else out.push(...fill(q.words,p,p)); });
  let s=ind+"/** "+out[0].slice(p.length); const o=[s,...out.slice(1)]; if(o.at(-1).length+3>W+0&&!/\|$/.test(o.at(-1))){ const l=o.at(-1); const k=l.lastIndexOf(" "); o[o.length-1]=l.slice(0,k); o.push(p+l.slice(k+1)); } o[o.length-1]+=" */"; return o.join("\n"); }); }
