const ann=await who("ann"); await pick(ann,"An organization").catch(()=>0); await pick(ann,/^A person/); await fields(ann,"A person",400); await cut(ann,"Who gave it to you","How easily",700);
