const ann=await who("ann"); await cut(ann,"because what is stated inside","Take out",1800); say((await ann.pressable()).split("\n").filter(x=>/INFO-/.test(x)).join("\n"));
