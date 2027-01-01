// Runs, in workerd and by itself, the cases of `workers/small-kept.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/small-kept.cases.ts", import.meta.url));
