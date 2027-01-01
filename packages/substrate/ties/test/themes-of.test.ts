// Runs the cases of the themes a document stands in, in workerd, where ties reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/themes-of.cases.ts", import.meta.url));
