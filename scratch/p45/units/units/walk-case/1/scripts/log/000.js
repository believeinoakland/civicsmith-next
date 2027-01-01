const ann=await who("ann"); await ann.go("/app/projects"); await ann.press("The decking contract"); await see(ann,"01-project",{most:2500,pmost:2500});
