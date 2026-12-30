// Runs the cases of when an adoption ends, and of the section by which a law imposes a norm or a norm takes another in, in
// workerd, where this package reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/ends.cases.ts", import.meta.url));
