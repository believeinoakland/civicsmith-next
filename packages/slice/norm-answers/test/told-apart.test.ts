// Runs the cases of what something that a call sees tells otherwise of a rule and of an act, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/told-apart.cases.ts", import.meta.url));
