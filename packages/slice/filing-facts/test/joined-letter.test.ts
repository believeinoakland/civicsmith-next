// Runs, in workerd and by itself, the case of a letter and an act whose event was joined to another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-letter.cases.ts", import.meta.url));
