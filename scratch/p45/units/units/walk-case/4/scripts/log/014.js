const a=await who("ann"); await a.go("/app/project/"+P); await see(a,"05-project",{most:3000,noP:1}); say((await a.pressable()).split("\n").filter(x=>/\/app\//.test(x)&&!/home|queue$|add$|find$/.test(x)).join("\n").slice(0,2500));
await a.go(CASE); say((await a.pressable()).split("\n").filter(x=>/INFO|INQ|FIND/.test(x)).join("\n").slice(0,2000)); await cut(a,"Case",null,3500);
