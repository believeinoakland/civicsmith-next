const h=await who("cleo"); 
// a question in a project that says next: a step proposed
await h.go("/app/projects"); await h.press("Potholes on Tar Lane"); await asks(h,"What should we do next about potholes?",3000); await dockfields(h); await h.shot("e1-step",true);
