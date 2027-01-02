const ann=await who("ann"); await ann.page.locator(".cs-dock").getByRole("button",{name:"Start it"}).first().click(); await slow(ann,1500); await dockRun(ann,20);
