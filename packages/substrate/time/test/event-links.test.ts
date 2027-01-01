// Runs the cases of the read of several events' relations in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-links.cases.ts", import.meta.url));
