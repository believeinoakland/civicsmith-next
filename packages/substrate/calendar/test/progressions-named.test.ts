// Runs the cases of the list of the progressions declared in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/progressions-named.cases.ts", import.meta.url));
