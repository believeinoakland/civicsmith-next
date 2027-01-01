const ann=await who("ann"); const d=await addForm(ann,"What this case says"); say(flat(await d.innerText()).slice(0,1800)); 
