import { NextResponse } from "next/server";
import { analyzeContextWar } from "@/engine/analyzer";
import { validateContextWarRequest } from "@/engine/validateRequest";
import type { ContextWarRequest } from "@/types/contextWar";

export async function POST(request: Request) {
  let payload: ContextWarRequest;
  try {
    const body = await request.json();
    payload = validateContextWarRequest(body);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request payload." },
      { status: 400 }
    );
  }

  try {
    const result = await analyzeContextWar(payload);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analysis failed.";
    const status = message.includes("Missing LLM API key") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
