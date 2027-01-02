// Runs, in workerd and by itself, the case of whose a document is once the event that told it was joined to another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-own.cases.ts", import.meta.url));
