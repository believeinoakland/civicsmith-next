// Runs, in workerd and by itself, the case of a sentence that cites nothing.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/uncited.cases.ts", import.meta.url));
