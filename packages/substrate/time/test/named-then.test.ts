// Runs the cases of an event's larger event and of what it concerns, where the call doesn't see that one, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/named-then.cases.ts", import.meta.url));
