const ann=await who("ann"); const t=flat(await ann.page.evaluate("document.querySelector('main').innerText")); let i=-1; while((i=t.indexOf("Leave this out",i+1))>=0) say(t.slice(i-60,i+330),"\n--");
