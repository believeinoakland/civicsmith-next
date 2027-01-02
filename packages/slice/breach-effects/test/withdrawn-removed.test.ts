// Runs, in workerd and by itself, the cases of whose a document is once the withdrawn paper that told it is removed.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-removed.cases.ts", import.meta.url));
