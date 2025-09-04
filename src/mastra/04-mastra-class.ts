import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";
import { Memory } from '@mastra/memory';
import { PostgresStore, PgVector } from '@mastra/pg';
import { Mastra } from '@mastra/core';

const storage = new PostgresStore({
  connectionString: process.env.DATABASE_URL!,
  schemaName: "mastra",
});

const vector = new PgVector({ connectionString: process.env.DATABASE_URL!, schemaName: "mastra" });

export const globalMemory = new Memory({
  storage: storage,
  vector: vector,
  options: {
    lastMessages: 10,
    semanticRecall: {
      topK: 3,
      messageRange: 2,
    },
  },
  embedder: openai.embedding('text-embedding-3-small'),
});

const testAgent =(memory: Memory) => new Agent({
  name: "test-agent",
  instructions: "あなたは役に立つアシスタントです。日本語を話してください。",
  model: openai("gpt-4o-mini"),
  memory: memory,
});



export const mastra = new Mastra({
  agents: {
    testAgent: testAgent(globalMemory),
  },
  telemetry: { enabled: false },
  storage: globalMemory.storage,
});



// console.log("AIにリクエストを送信")
// const response = await mastra.getAgent("testAgent").generate("僕の名前は?", {
//   resourceId: "123",
//   threadId: "user_Id",
// });

// console.log("AIの回答:", await response.text);
// process.exit(0);