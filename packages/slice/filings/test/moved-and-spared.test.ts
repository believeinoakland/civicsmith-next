// Runs, in workerd and by itself, the cases of `workers/moved-and-spared.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/moved-and-spared.cases.ts", import.meta.url));
