import { NextRequest, NextResponse } from "next/server";
import { streamText, convertToModelMessages, isStepCount } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { buildUserSystemPrompt } from "@/lib/ai/prompts";
import { buildTools, getCompanyName } from "@/lib/ai/tools";
import { formatAiErrorMessage } from "@/lib/ai/errors";
import { userChatLimiter, getClientIp } from "@/lib/ai/rate-limit";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  if (!userChatLimiter(getClientIp(request.headers))) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI assistant is not configured. Add GEMINI_API_KEY to frontend/.env.local." },
      { status: 500 }
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const messages = (json as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "A chat messages array is required." }, { status: 400 });
  }

  const provider = createGoogleGenerativeAI({
    apiKey,
    ...(process.env.GEMINI_BASE_URL ? { baseURL: process.env.GEMINI_BASE_URL } : {}),
  });

  const companyName = await getCompanyName();

  const modelId = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  const result = streamText({
    model: provider(modelId),
    system: buildUserSystemPrompt({ companyName }),
    messages: await convertToModelMessages(messages),
    tools: buildTools(),
    stopWhen: isStepCount(5),
    maxOutputTokens: 1000,
    providerOptions: modelId.includes("lite")
      ? undefined
      : { google: { thinkingConfig: { thinkingBudget: 0 } } },
    onError: (error) => console.error("[ai] user-chat error:", error),
  });

  return result.toUIMessageStreamResponse({ onError: formatAiErrorMessage });
}