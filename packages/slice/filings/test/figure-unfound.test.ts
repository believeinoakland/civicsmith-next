// Runs, in workerd and by itself, the case of a letter and a calculation that counts an amount its passage hasn't.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/figure-unfound.cases.ts", import.meta.url));
