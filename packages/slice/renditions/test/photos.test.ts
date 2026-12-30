// Runs the cases of photos that were public, or that list private persons, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/photos.cases.ts", import.meta.url));
