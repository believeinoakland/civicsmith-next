// Runs the cases of the copy in which a photo goes on a public docket, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/docket-photo.cases.ts", import.meta.url));
