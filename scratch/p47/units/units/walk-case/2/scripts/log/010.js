const ann=await who("ann"); await ann.go("/app/project/"+P); await slow(ann,2000); say((await ann.pressable()).split("\n").slice(8).join("\n").slice(0,4500)); 
