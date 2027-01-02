import { browser, can, end, main, openRow, withdrawRow, say } from "./lib.ts";
const ann = await browser.as("ann"); await ann.go("/app/money/MNY-2027-4iw7krbenh2fz4nb"); await withdrawRow(ann,0,"I tied it to the other contract by mistake.");
await end();
