// Runs, in workerd and by itself, the case of `workers/exhibit-list.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/exhibit-list.cases.ts", import.meta.url));
