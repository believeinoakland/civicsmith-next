import { browser, say, can, end, declare } from "./lib.ts";
const ann = await browser.as("ann");
await declare(ann,"R-0001 Ropewalk",/pothole-reports/,[["Report","Words"],["Street","Words"],["Reported","Days"],["Mended","Days"],["Days","Whole numbers"]],{settled:"It can't be told",rowOf:"Day",day:"Reported"});
await say(ann,"after","",3000); await can(ann,"a"); await ann.shot("g6");
await end();
