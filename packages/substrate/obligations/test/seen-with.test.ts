// Runs, in workerd and by themselves, the cases of what only whoever sees a calculation must see.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/seen-with.cases.ts", import.meta.url));
