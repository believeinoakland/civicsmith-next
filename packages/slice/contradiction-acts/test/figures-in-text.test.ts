// Runs these cases in workerd, a part of the package's tests that is kept by itself.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/figures-in-text.cases.ts", import.meta.url));
