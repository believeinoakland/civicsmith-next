// Runs, in workerd and by itself, the case of a duty under a provision that was entered wrongly and withdrawn.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-provision.cases.ts", import.meta.url));
