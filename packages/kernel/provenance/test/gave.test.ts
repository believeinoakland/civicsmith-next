// Runs, inside workerd, the cases of who a member said had given a document.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/gave.cases.ts", import.meta.url));
