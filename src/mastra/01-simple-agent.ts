import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";
 
export const testAgent = new Agent({
  name: "test-agent",
  instructions: "あなたは役に立つアシスタントです。日本語を話してください。",
  model: openai("gpt-4o-mini")
});

const result = await testAgent.generate([{ role: "user", content: "こんにちは" }]);

console.log("AIの回答:", result.text);