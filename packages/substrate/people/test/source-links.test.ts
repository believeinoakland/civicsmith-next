// Runs the cases of who is told of a source's link to a person, and what is written down of that.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/source-links.cases.ts", import.meta.url));
