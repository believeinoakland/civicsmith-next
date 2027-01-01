// Runs the case of an entry held against what its filing said of contesting, inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/contest-fits.cases.ts", import.meta.url));
