// Runs in workerd, by themselves, the cases of successes listed by an event that was joined since.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/listed-joined.cases.ts", import.meta.url));
