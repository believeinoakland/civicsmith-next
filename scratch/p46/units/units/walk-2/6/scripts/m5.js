const h=await who("ann"); const r=await op(h,"standing_questions",{after:null,limit:10}); say(JSON.stringify(r).slice(0,2500));
