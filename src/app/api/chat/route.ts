
import { NextRequest, NextResponse } from "next/server";
import { mastra, globalMemory } from "@/mastra/04-mastra-class";

export const runtime = "nodejs";

const threadId = "12";
const resourceId = "user_id";

export async function POST(request: NextRequest) {
  console.log("リクエストを受け取りました");
  const { messages } = await request.json();
  
  console.log("受け取ったメッセージ:", messages);
  
  const streamResult = await mastra
    .getAgent("testAgent")
    .stream(messages, {
      instructions: "あなたは役に立つアシスタントです。日本語を話してください。",
      threadId: threadId,
      resourceId: resourceId,
      abortSignal: new AbortController().signal
    });
    
  return streamResult.toDataStreamResponse({
    sendReasoning: true
  });
}

export async function GET() {
  const result = await globalMemory.query({
    threadId: threadId,
    selectBy: { last: 100 },
  });
  const messages   = result.uiMessages
  .filter((msg) => msg.role === "user" || msg.role === "assistant")
  .map((msg) => ({
    id: msg.id,
    role: msg.role,
    content: msg.content.trim(),
    createdAt: msg.createdAt?.toString(),
  }));
  return NextResponse.json({
    messages
  });
}