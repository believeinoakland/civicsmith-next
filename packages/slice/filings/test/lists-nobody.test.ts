// Runs, in workerd and by itself, the cases of `workers/lists-nobody.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/lists-nobody.cases.ts", import.meta.url));
