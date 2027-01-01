// Runs in workerd, by themselves, the cases of a target that bound by an event which was joined to another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/binds-joined.cases.ts", import.meta.url));
