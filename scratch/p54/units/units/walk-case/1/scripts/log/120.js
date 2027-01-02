const ann=await who("ann"); for(const p of ["/app/add","/app/people","/app/settings"]){await ann.go(p); say(p,(await ann.pressable()).split("\n").filter(x=>/source/i.test(x)).join("\n"));}
