// Runs what the package says of a document that is to go on a docket, inside workerd, where it runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/going.cases.ts", import.meta.url));
