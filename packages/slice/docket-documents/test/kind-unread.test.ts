// Runs the case of a file whose kind can't be read just then, inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/kind-unread.cases.ts", import.meta.url));
