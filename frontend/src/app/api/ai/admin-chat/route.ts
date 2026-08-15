import { NextRequest, NextResponse } from "next/server";
import { streamText, convertToModelMessages, isStepCount } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { buildAdminSystemPrompt } from "@/lib/ai/prompts";
import { buildTools, getCompanyName } from "@/lib/ai/tools";
import { formatAiErrorMessage } from "@/lib/ai/errors";
import { adminChatLimiter, getClientIp } from "@/lib/ai/rate-limit";

export const maxDuration = 60;

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function isAdmin(cookieHeader: string): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/auth/me`, {
      headers: { Cookie: cookieHeader },
      cache: "no-store",
    });
    if (!res.ok) return false;
    const body = (await res.json()) as { user?: { role?: string } };
    return body?.user?.role === "admin";
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!adminChatLimiter(getClientIp(request.headers))) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI assistant is not configured. Add GEMINI_API_KEY to frontend/.env.local." },
      { status: 500 }
    );
  }

  const cookieHeader = request.headers.get("cookie") || "";

  const authenticated = await isAdmin(cookieHeader);
  if (!authenticated) {
    return NextResponse.json(
      { error: "Forbidden: admin access required." },
      { status: 403 }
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

  const companyName = await getCompanyName(cookieHeader);

  const modelId = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  const result = streamText({
    model: provider(modelId),
    system: buildAdminSystemPrompt({ companyName }),
    messages: await convertToModelMessages(messages),
    tools: buildTools({ cookieHeader }),
    stopWhen: isStepCount(5),
    maxOutputTokens: 1200,
    providerOptions: modelId.includes("lite")
      ? undefined
      : { google: { thinkingConfig: { thinkingBudget: 0 } } },
    onError: (error) => console.error("[ai] admin-chat error:", error),
  });

  return result.toUIMessageStreamResponse({ onError: formatAiErrorMessage });
}