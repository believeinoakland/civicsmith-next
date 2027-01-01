const h=await who("cleo"); const r=await op(h,"open_step_proposals",{on:{kind:"project",id:"PROJ-2027-jn4z8v3ypg1b7rdk"},after:null,limit:20}); say(JSON.stringify(r).slice(0,900));
// own AI panel: suggestions switch, then the same in the project
await h.go("/app/your-ai"); await act(h,"Let it suggest things",null,{peek:1,n:500}); await main(h,"SUGGESTIONS",300);
