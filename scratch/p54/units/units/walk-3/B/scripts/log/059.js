const ann=await who("ann"); await appr(ann,1600); await cut(ann,"Who approved it","RECORD THAT",700); await grep(ann,/can't be approved|has changed|moved/g,60,300,4); 
const ben=await who("ben"); for(const h of [ann,ben]){await h.go("/app/queue"); await slow(h,6000); await main(h,"TO DO",2600);} 
