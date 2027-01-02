// Runs the case of a long chain of figures read from one another, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/steps-beneath.cases.ts", import.meta.url));
