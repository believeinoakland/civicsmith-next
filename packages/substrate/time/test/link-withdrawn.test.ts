// Runs the cases of whose links a member may withdraw in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/link-withdrawn.cases.ts", import.meta.url));
