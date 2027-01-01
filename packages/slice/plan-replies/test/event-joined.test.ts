// Runs in workerd, by themselves, the case of a proposed option whose date is counted from an event joined to another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-joined.cases.ts", import.meta.url));
