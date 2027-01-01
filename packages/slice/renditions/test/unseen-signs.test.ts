// Runs the case of an address and a number written with signs that show nothing, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/unseen-signs.cases.ts", import.meta.url));
