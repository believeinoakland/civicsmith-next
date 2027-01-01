// Runs, in workerd and by itself, the case of a clause that the source's text doesn't have.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/in-text.cases.ts", import.meta.url));
