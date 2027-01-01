const h=await who("cleo"); 
await open(h,/^Work while nobody/); await open(h,/privacy check/); await main(h,"How Stand-in One",1200);
await h.fill("A name for this account","Cleo's stand-in"); await act(h,/^Connect this account/,"For my own questions.",{peek:1,n:1500}); await guide(h); await see(h,"c4",{most:3000,pfrom:"Settings |"});
