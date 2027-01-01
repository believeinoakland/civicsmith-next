// Runs, in workerd and by itself, the cases of a letter and a day that no paper gives.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-unfound.cases.ts", import.meta.url));
