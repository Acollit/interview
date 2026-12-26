import { architectureTopic } from "./topics/architecture";
import { browserNetworkTopic } from "./topics/browser-network";
import { gitTopic } from "./topics/git";
import { htmlCssTopic } from "./topics/html-css";
import { javascriptTopic } from "./topics/javascript";
import { nextjsTopic } from "./topics/nextjs";
import { performanceTopic } from "./topics/performance";
import { reactTopic } from "./topics/react";
import { testingTopic } from "./topics/testing";
import { typescriptTopic } from "./topics/typescript";
import type { SeedTopic } from "./types";

/** Все темы и вопросы, которые заливаются в PostgreSQL командой `npm run db:seed`. */
export const seedTopics: SeedTopic[] = [
  javascriptTopic,
  typescriptTopic,
  reactTopic,
  nextjsTopic,
  htmlCssTopic,
  browserNetworkTopic,
  gitTopic,
  testingTopic,
  architectureTopic,
  performanceTopic,
].sort((a, b) => a.sortOrder - b.sortOrder);

export type { SeedQuestion, SeedTopic, SeedLevel } from "./types";
