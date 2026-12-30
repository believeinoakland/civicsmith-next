// Runs the cases of how much of a standard a law took in, and of an adoption with local amendments, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/part-taken.cases.ts", import.meta.url));
