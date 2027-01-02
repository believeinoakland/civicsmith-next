const q=await who("ann"); await q.go("/app/queue"); for(const w of ["response","docket","edition","Inbox","doorbell"]) {const t=flat(await q.words()); const i=t.toLowerCase().indexOf(w.toLowerCase()); say(w,i<0?"-":t.slice(Math.max(0,i-200),i+300));} 
const b=await who("ben"); await b.go(AD); await see(b,"05-ben-docket",{most:6000,pmost:3000});
