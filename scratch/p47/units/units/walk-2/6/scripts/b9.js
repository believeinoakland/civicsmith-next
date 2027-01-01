const h=await who("fay"); await h.page.reload(); await h.quiet(); await main(h,"Our stand-in",5000); await h.shot("b9-result"); await fields(h,null,1500);
