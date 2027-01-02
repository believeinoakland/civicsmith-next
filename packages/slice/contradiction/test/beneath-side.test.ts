// Runs the case of an amount that rests on another figure, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/beneath-side.cases.ts", import.meta.url));
