// Runs, in workerd and by themselves, the cases of whose a calculation is that the assistant proposed.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/made-in.cases.ts", import.meta.url));
