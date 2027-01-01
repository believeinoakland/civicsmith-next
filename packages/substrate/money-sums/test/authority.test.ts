// Runs, in workerd and by themselves, the cases of a money fact's chain of authority.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/authority.cases.ts", import.meta.url));
