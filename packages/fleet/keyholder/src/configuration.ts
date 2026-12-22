// What an installation sets for the keyholder, read by the keyholder itself and by the programs that bundle and install
// it.

import type { WorkerConfiguration } from "../contract.ts";

export const workerConfiguration = Object.freeze({
  entrypoint: "MainProgram",
  connections: "CONNECTIONS",
  connectionClass: "Connection",
  testerEntrypoint: "Tester",
  testKeys: "TEST_KEYS",
  testKeyClass: "TestKey",
  places: "PLACES",
  placeClass: "Place",
  programSignInsEntrypoint: "ProgramSignIns",
  programDoorEntrypoint: "ProgramDoor",
  programSignIns: "PROGRAM_SIGN_INS",
  programSignInClass: "ProgramSignIn",
  sealingKey: "SEALING_KEY",
  clientSecrets: "CLIENT_SECRETS",
  address: "ADDRESS",
  returnTo: "RETURN_TO",
  returnPath: "/return/",
  registrations: "REGISTRATIONS",
  keyStore: "KEY_STORE",
  keyStoreToken: "KEY_STORE_TOKEN",
  version: "VERSION",
  invocationLogs: false,
  compatibilityFlags: Object.freeze(["global_fetch_strictly_public"]),
}) satisfies WorkerConfiguration;
