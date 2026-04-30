import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { buildTailorPrompt } from "@/lib/prompts";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { resume, job_description } = await req.json();

    if (!resume?.trim()) {
      return Response.json({ error: "חסרים קורות חיים" }, { status: 400 });
    }
    if (!job_description?.trim()) {
      return Response.json({ error: "חסר תיאור משרה" }, { status: 400 });
    }
    if (!process.env.ANTHROPIC_API_KEY) {
      return Response.json({ error: "ANTHROPIC_API_KEY לא מוגדר" }, { status: 500 });
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4000,
      temperature: 0.3,
      messages: [{ role: "user", content: buildTailorPrompt(resume, job_description) }],
    });

    const tailored_resume = (message.content[0] as { text: string }).text;

    return Response.json({ success: true, tailored_resume });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "שגיאה לא ידועה";
    return Response.json({ error: msg }, { status: 500 });
  }
}
