const s=people.pub; await s.page.getByText("What came of it is not stated.").first().evaluate(x=>x.scrollIntoView({block:"center"})); await s.page.waitForTimeout(300); say(await s.shot("6-what-came",true)); 
await s.page.evaluate("window.scrollTo(0,0)"); 
