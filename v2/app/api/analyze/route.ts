import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { buildAnalyzePrompt } from "@/lib/prompts";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { resume, job_description, tailored_resume } = await req.json();

    if (!resume?.trim() || !job_description?.trim()) {
      return Response.json({ error: "חסרים נתונים לניתוח" }, { status: 400 });
    }
    if (!process.env.ANTHROPIC_API_KEY) {
      return Response.json({ error: "ANTHROPIC_API_KEY לא מוגדר" }, { status: 500 });
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2000,
      temperature: 0.2,
      messages: [
        {
          role: "user",
          content: buildAnalyzePrompt(job_description, tailored_resume || resume),
        },
      ],
    });

    const analysis = (message.content[0] as { text: string }).text;

    return Response.json({ success: true, analysis });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "שגיאה לא ידועה";
    return Response.json({ error: msg }, { status: 500 });
  }
}
