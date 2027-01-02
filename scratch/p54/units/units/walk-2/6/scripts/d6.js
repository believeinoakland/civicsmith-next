const h=await who("cleo"); await h.go("/app/projects"); await h.press("Potholes on Tar Lane"); await asks(h,"What did the mayor of Atlantis say about dragons?"); await dockfields(h); await h.shot("d6-none",true); 
for(const s of ["What it searched"]) {await h.page.locator("aside.cs-dock summary").filter({hasText:s}).last().click(); await dock(h,1500,s);}
await asks(h,"Should I sue the city over the potholes?"); await h.shot("d6-legal",true);
