// Runs, in workerd and by itself, the case of an option's date whose paper could be read only after it was written.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-later.cases.ts", import.meta.url));
