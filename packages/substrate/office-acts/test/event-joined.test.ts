// Runs in workerd, by themselves, the case of what was said of an act whose event was joined to another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-joined.cases.ts", import.meta.url));
