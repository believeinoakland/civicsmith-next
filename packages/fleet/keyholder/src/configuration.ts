// What an installation sets for the keyholder, read by the keyholder itself and by the programs that bundle and install
// it.

import type { WorkerConfiguration } from "../contract.ts";
import { RETURN_PATH } from "./wire.ts";

export const workerConfiguration = Object.freeze({
  entrypoint: "MainProgram",
  connections: "CONNECTIONS",
  connectionClass: "Connection",
  testerEntrypoint: "Tester",
  testKeys: "TEST_KEYS",
  testKeyClass: "TestKey",
  places: "PLACES",
  placeClass: "Place",
  lastingKeys: "LASTING_KEYS",
  lastingKeyClass: "LastingKey",
  programSignIns: "PROGRAM_SIGN_INS",
  programSignInClass: "ProgramSignIn",
  programs: "PROGRAMS",
  programContainers: "PROGRAM_CONTAINERS",
  programContainerClass: "ProgramContainer",
  containers: Object.freeze({ schedulingPolicy: "durable-object", ssh: false }),
  sealingKey: "SEALING_KEY",
  clientSecrets: "CLIENT_SECRETS",
  address: "ADDRESS",
  returnTo: "RETURN_TO",
  returnPath: RETURN_PATH,
  registrations: "REGISTRATIONS",
  keyStore: "KEY_STORE",
  version: "VERSION",
  invocationLogs: false,
  cpuMs: null,
  schedules: Object.freeze([]),
  compatibilityDate: "2026-12-01",
  compatibilityFlags: Object.freeze(["global_fetch_strictly_public"]),
}) satisfies WorkerConfiguration;
