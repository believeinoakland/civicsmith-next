// Runs the case of an AI that declines to look through a part of a limited document, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/declined.cases.ts", import.meta.url));
