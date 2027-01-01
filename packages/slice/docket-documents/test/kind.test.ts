// Runs the cases of what kind of file an entry carries, inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/kind.cases.ts", import.meta.url));
