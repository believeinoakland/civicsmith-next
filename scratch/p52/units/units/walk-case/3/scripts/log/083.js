const q=await who("ann"); await q.page.locator("main a[href*=\"/app/litigation-hold/\"]").first().click(); await slow(q,1500); await see(q,"27-hold",{most:2600,noP:1}); await fields(q,null,1500);
