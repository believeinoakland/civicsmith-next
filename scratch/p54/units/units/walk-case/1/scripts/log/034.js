await ann2.go("/app/held"); const t=flat(await ann2.words()); say(t.slice(-900)); say((await ann2.pressable()).split("\n").filter(x=>/before|Show|more/i.test(x)).join("\n")); await ann2.go("/app/find"); say(await ann2.shot("08-x"));
await ann2.go("/app/add"); const u=flat(await ann2.words()); say(u.includes("clerk-before"), u.slice(-500));
