const s=people.pub; await snap(s,PUBC+"/editions/2","before-ed2.txt"); await snap(s,PUBC+"/editions/1","before-ed1.txt");
const ann=await who("ann"); const at=ann.page.url(); await ann.go("/app/case/"+P); await slow(ann,1500); await ann.page.locator("main").getByRole("link",{name:"Edition 2"}).first().click(); await slow(ann,2000); say(ann.page.url(), flat(await ann.words()).slice(0,200));
