// Runs, in workerd and by itself, the cases of a paper that an office handed to a member.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/handed.cases.ts", import.meta.url));
