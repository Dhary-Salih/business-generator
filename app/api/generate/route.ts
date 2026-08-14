import { NextRequest, NextResponse } from "next/server";
import { AGENTS } from "@/lib/agents";

export const runtime = "nodejs";
export const maxDuration = 60;

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
const MODEL = "nvidia/nemotron-3-nano-30b-a3b:free";

async function requestOnce(
  apiKey: string,
  siteUrl: string,
  systemPrompt: string,
  userContent: string
) {
  const res = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": siteUrl,
      "X-Title": "Business Generator",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1024,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenRouter request failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || content.trim().length === 0) {
    throw new Error("OpenRouter returned an empty response.");
  }
  return content;
}

// OpenRouter's free tier draws from a shared pool that occasionally returns a
// transient 429 or empty completion under load — one retry smooths that over
// without masking a genuinely broken request.
async function callOpenRouter(
  apiKey: string,
  siteUrl: string,
  systemPrompt: string,
  userContent: string
) {
  try {
    return await requestOnce(apiKey, siteUrl, systemPrompt, userContent);
  } catch (firstError) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    try {
      return await requestOnce(apiKey, siteUrl, systemPrompt, userContent);
    } catch (secondError) {
      console.error("Retry also failed:", secondError);
      throw firstError;
    }
  }
}

export async function POST(req: NextRequest) {
  let idea: unknown;
  try {
    const body = await req.json();
    idea = body?.idea;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (typeof idea !== "string" || idea.trim().length === 0) {
    return NextResponse.json(
      { error: "Please provide an idea to analyze." },
      { status: 400 }
    );
  }
  if (idea.length > 2000) {
    return NextResponse.json(
      { error: "Idea is too long (max 2000 characters)." },
      { status: 400 }
    );
  }

  // .trim() guards against a stray newline/space from copy-pasting the key
  // into a platform's env var UI — process.env values are read verbatim.
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Server is missing OPENROUTER_API_KEY. If running locally, add it to .env.local and restart the dev server. If deployed, add it in your hosting provider's environment variable settings and redeploy — env vars set after a deployment don't apply until the next build.",
      },
      { status: 500 }
    );
  }

  const trimmedIdea = idea.trim();
  const userContent = `The idea: "${trimmedIdea}"`;
  const siteUrl = req.nextUrl.origin;

  const settled = await Promise.allSettled(
    AGENTS.map((agent) =>
      callOpenRouter(apiKey, siteUrl, agent.systemPrompt, userContent)
    )
  );

  const results = settled.map((outcome, i) => {
    const agent = AGENTS[i];
    if (outcome.status === "fulfilled") {
      return {
        id: agent.id,
        name: agent.name,
        icon: agent.icon,
        tagline: agent.tagline,
        content: outcome.value,
        error: false,
      };
    }

    console.error(`Agent "${agent.id}" failed:`, outcome.reason);
    return {
      id: agent.id,
      name: agent.name,
      icon: agent.icon,
      tagline: agent.tagline,
      content: "This agent couldn't generate a response. Please try again.",
      error: true,
    };
  });

  return NextResponse.json({ idea: trimmedIdea, results });
}
