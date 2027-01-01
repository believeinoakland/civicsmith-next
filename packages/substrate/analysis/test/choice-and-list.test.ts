// Runs the cases of what a choice between sources says of each figure, and of the lists of calculations, apart from the
// package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/choice-and-list.cases.ts", import.meta.url));
