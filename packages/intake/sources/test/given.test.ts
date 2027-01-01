// Runs the cases of whether a person gave a document, as whoever reads locked copies is told it, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/given.cases.ts", import.meta.url));
