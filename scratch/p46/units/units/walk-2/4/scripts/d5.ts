import {browser,say,end,PP} from "./lib.ts";
const a=await browser.as("ann"); const p=PP(a);
await a.go("/app/held"); await p.locator("main select").first().selectOption({label:"Everyone's"}); await a.quiet(); console.log(await a.page.evaluate<string>(`document.querySelector('main').innerText.replace(/Undetermined\\s*, Whether[^]*?out of use\\./g,'~').replace(/\\s*\\n\\s*/g,' | ')`)); await a.shot("d5-held"); await end();
