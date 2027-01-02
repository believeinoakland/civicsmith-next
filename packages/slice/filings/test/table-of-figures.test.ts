// Runs, in workerd and by itself, the cases of `workers/table-of-figures.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/table-of-figures.cases.ts", import.meta.url));
