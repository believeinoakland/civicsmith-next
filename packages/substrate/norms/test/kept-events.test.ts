// Runs in workerd, by themselves, the cases of the events that norms and what stands beside them were kept by.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/kept-events.cases.ts", import.meta.url));
