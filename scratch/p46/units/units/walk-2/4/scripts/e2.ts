import {browser,say,end,PP,D,choose,fold,inner,reasoned,ops} from "./lib.ts";
const a=await browser.as("ben"); const p=PP(a); ops(a,/cover|copy|redact/);
await a.go("/app/document/"+D.letter); await choose(a,"22 Bollard Row, Port Ellery"); let d=await fold(a,"Make a copy with parts covered"); await inner(d,"chosen",500);
await d.getByLabel("What is covered").selectOption({label:"A home address"}); await d.getByLabel("Why it is covered").fill("A private person's home"); await d.getByRole("button",{name:"Cover this too"}).click(); await a.quiet(); await inner(d,"covered",900);
await reasoned(a,d.getByRole("button",{name:/^Make a copy/}),"To show the letter without her home."); await p.waitForTimeout(3000); await a.quiet(); await say(a,"made","Make a copy with parts covered",2500); await a.shot("e2-made"); console.log(a.page.url()); await end();
