// Runs the cases of what the words cited for a figure were found to have, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/in-text.cases.ts", import.meta.url));
