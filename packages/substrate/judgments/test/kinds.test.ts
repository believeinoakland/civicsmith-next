// Runs in workerd, by themselves, the cases of a proceeding whose kind the team's places don't list.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/kinds.cases.ts", import.meta.url));
