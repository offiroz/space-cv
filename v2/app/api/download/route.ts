import { NextRequest } from "next/server";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  convertInchesToTwip,
} from "docx";

function parseLines(content: string): Paragraph[] {
  const lines = content.split("\n");
  const paragraphs: Paragraph[] = [];

  for (const raw of lines) {
    const line = raw.trimEnd();

    // H1 heading: # text
    if (/^#\s+/.test(line)) {
      paragraphs.push(
        new Paragraph({
          text: line.replace(/^#+\s+/, ""),
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 320, after: 120 },
          bidirectional: true,
        })
      );
      continue;
    }

    // H2 heading: ## text
    if (/^##\s+/.test(line)) {
      paragraphs.push(
        new Paragraph({
          text: line.replace(/^#+\s+/, ""),
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 240, after: 80 },
          bidirectional: true,
        })
      );
      continue;
    }

    // Bold line: **text**
    if (/^\*\*(.+)\*\*$/.test(line.trim())) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line.trim().replace(/^\*\*|\*\*$/g, ""),
              bold: true,
              size: 24,
            }),
          ],
          spacing: { before: 160, after: 60 },
          bidirectional: true,
        })
      );
      continue;
    }

    // Bullet: - text or • text
    if (/^[-•]\s+/.test(line.trim())) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line.trim().replace(/^[-•]\s+/, ""),
              size: 22,
            }),
          ],
          bullet: { level: 0 },
          spacing: { after: 60 },
          bidirectional: true,
        })
      );
      continue;
    }

    // Empty line → spacer
    if (!line.trim()) {
      paragraphs.push(new Paragraph({ text: "", spacing: { after: 80 } }));
      continue;
    }

    // Default paragraph — handle inline **bold**
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    paragraphs.push(
      new Paragraph({
        children: parts.map((part) => {
          if (/^\*\*[^*]+\*\*$/.test(part)) {
            return new TextRun({ text: part.replace(/\*\*/g, ""), bold: true, size: 22 });
          }
          return new TextRun({ text: part, size: 22 });
        }),
        spacing: { after: 80 },
        bidirectional: true,
        alignment: AlignmentType.RIGHT,
      })
    );
  }

  return paragraphs;
}

export async function POST(req: NextRequest) {
  try {
    const { content } = await req.json();
    if (!content?.trim()) {
      return Response.json({ error: "אין תוכן להורדה" }, { status: 400 });
    }

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: convertInchesToTwip(1),
                right: convertInchesToTwip(1),
                bottom: convertInchesToTwip(1),
                left: convertInchesToTwip(1),
              },
            },
          },
          children: parseLines(content),
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    const uint8 = new Uint8Array(buffer);

    return new Response(uint8, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": 'attachment; filename="tailored-resume.docx"',
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "שגיאה ביצירת הקובץ";
    return Response.json({ error: msg }, { status: 500 });
  }
}
