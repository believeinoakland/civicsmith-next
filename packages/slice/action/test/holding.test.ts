// Runs the cases of `workers/holding.cases.ts` inside workerd, a part of its own, so that they run beside the rest.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/holding.cases.ts", import.meta.url));
