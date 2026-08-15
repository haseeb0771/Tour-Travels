interface AiErrorLike extends Error {
  statusCode?: number;
  responseBody?: string;
}

export function formatAiErrorMessage(error: unknown): string {
  const e = error as AiErrorLike | null;
  const message = e?.message ?? String(error);
  const combined = `${message} ${e?.responseBody ?? ""} ${e?.statusCode ?? ""}`.toLowerCase();

  const isBilling =
    combined.includes("billing") ||
    combined.includes("credit") ||
    combined.includes("payment") ||
    combined.includes("insufficient_quota") ||
    combined.includes("exceeded your current quota");

  const isRateLimit =
    e?.statusCode === 429 ||
    combined.includes("rate limit") ||
    combined.includes("rate_limit") ||
    combined.includes("too many requests") ||
    combined.includes("per_minute") ||
    combined.includes("per_day") ||
    combined.includes("requests_per") ||
    combined.includes("resource exhausted");

  if (combined.includes("429")) {
    return "The AI service is busy. Please wait about a minute and try again.";
  }

  if (isBilling) {
    return "The AI assistant has hit its usage quota. Top up credits or check the model's free-tier limits, then try again.";
  }

  if (isRateLimit) {
    return "The AI service is busy. Please wait a moment and try again.";
  }

  if (combined.includes("quota")) {
    return "The AI assistant has hit its usage quota. Top up credits or check the model's free-tier limits, then try again.";
  }

  if (
    combined.includes("invalid api key") ||
    combined.includes("api key not valid") ||
    combined.includes("incorrect api key") ||
    combined.includes("authentication") ||
    combined.includes("unauthorized") ||
    combined.includes("permission denied")
  ) {
    return "The AI service API key is invalid or expired. Update GEMINI_API_KEY in frontend/.env.local.";
  }

  if (
    combined.includes("model") &&
    (combined.includes("not found") ||
      combined.includes("does not exist") ||
      combined.includes("not available") ||
      combined.includes("not accessible") ||
      combined.includes("not supported") ||
      combined.includes("no longer available"))
  ) {
    return "The configured AI model is not available. Check GEMINI_MODEL in frontend/.env.local.";
  }

  return "I couldn't generate a response. Please try again.";
}