// Runs, in workerd and by themselves, the cases of the cells that a spreadsheet's results stand in, as its page is told them.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/workbook-results.cases.ts", import.meta.url));
