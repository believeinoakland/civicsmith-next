// Runs in workerd, by themselves, the case of a claim whose line is bounded by an event that was joined to another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-joined.cases.ts", import.meta.url));
