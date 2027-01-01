const h=await who("fay"); await h.go("/app/settings"); await h.press("AI providers"); await see(h,"b1-providers",{most:6000,pmost:4000});
