// Runs, in workerd and by itself, the cases of who is said to have given a paper, beside how it was handed over.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/handed-office.cases.ts", import.meta.url));
