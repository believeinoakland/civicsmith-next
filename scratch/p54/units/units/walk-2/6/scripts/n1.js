const P="PROJ-2027-3wr2mcl60k6bqarn",AC="AIACCT-2027-zqszm7d2o3u1qfz9",D="INFO-2027-228ogy2ubp72tr80";
const secret=/harbour hand|gate was locked|told-in-confidence|Ann's stand-in|Cleo's stand-in|\$0\.\d+|Tar Lane counted|worth citing|harbour/i;
const look=async(h,n,paths)=>{for(const p of paths){await h.go(p); const w=flat(await h.page.evaluate("(document.querySelector('main')??document.body).innerText")); const m=w.match(new RegExp(secret.source,"gi")); say(n,p,"->",h.page.url().replace("https://team.example.org",""),"|",w.slice(0,230),"| HITS",[...new Set(m??[])].join(","));}};
const paths=[`/app/project-ai/${P}`,`/app/project/${P}`,`/app/connect-ai/${AC}/mine`,"/app/your-ai","/app/ai-providers",`/app/document/${D}`,"/app/ask","/app/queue","/app/home",`/app/question/INQ-2027-108h349q1a7a8glg`];
const g=await who("gil"); await look(g,"gil",paths);
const o=await browser.somebody(); await look(o,"out",paths.slice(0,4));
say("assistant in gil:",(await g.pressable()).split("\n").filter(x=>/ssistant/.test(x)).join(";"));
