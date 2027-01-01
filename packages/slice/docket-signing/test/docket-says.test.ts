// Runs the cases of what an entry says of its file's size, and of a message that may take a response back, inside
// workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/docket-says.cases.ts", import.meta.url));
