// Runs the cases of what is told of all that one norm does to others, in workerd, where this package reads and writes its
// own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/kept-adoptions.cases.ts", import.meta.url));
