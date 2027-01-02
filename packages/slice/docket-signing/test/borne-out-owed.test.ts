// Runs the cases of an outcome that the record bears out again while the docket says otherwise, inside workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/borne-out-owed.cases.ts", import.meta.url));
