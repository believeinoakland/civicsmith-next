const h=await who("fay"); await h.page.reload(); await h.quiet(); await pick(h,"Answering a question"); await pick(h,"Checking"); await btn(h,"See what this would cost"); await h.page.getByRole("radio",{name:"No",exact:true}).filter({visible:true}).click(); await h.quiet();
await act(h,/^Run the test/,"To see it before we use it.",{as:"run with no ceiling",peek:1,n:800});
await h.fill("The most it may spend, in USD","5"); await act(h,/^Run the test/,"To see it before we use it.",{as:"run with 5",peek:1,n:2500}); await h.shot("b6-running"); await fields(h,null,1200);
