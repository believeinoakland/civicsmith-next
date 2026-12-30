// Runs the cases of a machine's own words in what it proposes in workerd, where organisations reads and writes its own
// storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/words.cases.ts", import.meta.url));
