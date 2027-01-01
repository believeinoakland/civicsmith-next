// Runs, in workerd and by themselves, the cases of a power's use whose event was joined into another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/used-joined.cases.ts", import.meta.url));
