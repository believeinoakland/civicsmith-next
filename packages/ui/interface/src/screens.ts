// Every screen there is, by the package it comes from.

import {
  action,
  actions,
  briefCounsel,
  holdNotice,
  litigationHold,
  requestRecords,
  startAction,
  startAndSend,
} from "@civicsmith/ui-action";
import { aiConnected, aiForProject, aiProviders, aiResults, connectAi, testAi, yourAi } from "@civicsmith/ui-ai";
import { ceremony, docket, importedCase, reviewCopy, theCase } from "@civicsmith/ui-case";
import { contradiction, document } from "@civicsmith/ui-document";
import { ask, explore, find, findIn, registers } from "@civicsmith/ui-find";
import { elsewhere, glossary, home, more, queue, recordsRequests, spotChecks } from "@civicsmith/ui-home";
import { add, archive, file, held, inbox, leads, source, watched } from "@civicsmith/ui-intake";
import { actionPlan, matter } from "@civicsmith/ui-matter";
import { dashboard, objective, project, projects, setAside, themes } from "@civicsmith/ui-projects";
import { question } from "@civicsmith/ui-question";
import {
  account,
  bias,
  identity,
  members,
  notes,
  places,
  recoveryCodes,
  security,
  settings,
  team,
  ties,
  translations,
  updates,
} from "@civicsmith/ui-settings";
import type { AnyScreen } from "@civicsmith/ui-shell";
import {
  calculation,
  dueDate,
  moneyTrail,
  people,
  person,
  power,
  proceeding,
  standard,
  timeline,
} from "@civicsmith/ui-subjects";
import { wizards } from "@civicsmith/ui-wizards";
import { ENTRY_SCREENS } from "./entry.ts";
import { PUBLISHED_SCREENS } from "./published.ts";

export const SCREENS: readonly AnyScreen[] = [
  ...ENTRY_SCREENS,
  ...PUBLISHED_SCREENS,
  // `ui/home`
  home,
  queue,
  more,
  elsewhere,
  glossary,
  spotChecks,
  recordsRequests,
  // `ui/intake`
  add,
  held,
  archive,
  file,
  inbox,
  source,
  leads,
  watched,
  // `ui/document`
  document,
  contradiction,
  // `ui/find`
  find,
  findIn,
  ask,
  explore,
  registers,
  // `ui/question`
  question,
  // `ui/projects`
  projects,
  project,
  dashboard,
  objective,
  setAside,
  themes,
  // `ui/case`
  theCase,
  reviewCopy,
  ceremony,
  docket,
  importedCase,
  // `ui/matter`
  actionPlan,
  matter,
  // `ui/subjects`
  people,
  person,
  timeline,
  dueDate,
  power,
  proceeding,
  moneyTrail,
  calculation,
  standard,
  // `ui/settings`
  settings,
  account,
  recoveryCodes,
  ties,
  notes,
  identity,
  members,
  team,
  places,
  security,
  updates,
  translations,
  bias,
  // `ui/wizards`
  wizards,
  // `ui/action`
  actions,
  startAction,
  action,
  startAndSend,
  requestRecords,
  litigationHold,
  holdNotice,
  briefCounsel,
  // `ui/ai`
  aiProviders,
  aiForProject,
  connectAi,
  aiConnected,
  yourAi,
  testAi,
  aiResults,
];
