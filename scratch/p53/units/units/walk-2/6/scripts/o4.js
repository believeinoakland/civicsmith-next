const h=await who("cleo"); await h.page.waitForTimeout(95000); say((await h.page.evaluate("document.querySelector('aside.cs-dock')?.innerText??''")).replace(/\s*\n\s*/g," | ").slice(0,900));
