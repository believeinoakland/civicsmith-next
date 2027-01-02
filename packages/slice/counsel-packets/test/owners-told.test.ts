// Runs, in workerd and by itself, the cases of `workers/owners-told.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/owners-told.cases.ts", import.meta.url));
