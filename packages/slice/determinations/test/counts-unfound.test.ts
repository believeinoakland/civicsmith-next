// Runs, in workerd and by itself, the case of a figure from a calculation that counts an amount its passage hasn't.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/counts-unfound.cases.ts", import.meta.url));
