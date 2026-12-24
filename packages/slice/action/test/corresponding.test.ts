// Runs the cases of `workers/corresponding.cases.ts` inside workerd, a part of its own, so that they run beside the rest.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/corresponding.cases.ts", import.meta.url));
