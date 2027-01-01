// Runs the cases of a statement whose act's event was joined to another: by what its event was known, and how it is asked of.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/known-statement.cases.ts", import.meta.url));
