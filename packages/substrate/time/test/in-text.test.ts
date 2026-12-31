// Runs, in workerd and by themselves, the cases of a day that its passage doesn't give.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/in-text.cases.ts", import.meta.url));
