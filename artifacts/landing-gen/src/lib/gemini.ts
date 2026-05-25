import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateLandingPage(prompt: string): Promise<{
  title: string;
  html: string;
}> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const systemPrompt = `You are an expert web designer and frontend developer. Your task is to create a stunning, complete, fully responsive landing page based on the user's description.

CRITICAL REQUIREMENTS:
1. Return a COMPLETE, self-contained HTML document (including <!DOCTYPE html>, <html>, <head>, <body> tags)
2. All CSS must be embedded in a <style> tag inside <head>
3. Use modern CSS: custom properties (variables), flexbox, grid, animations, transitions
4. The design must be STUNNING — professional gradients, beautiful typography, polished UI
5. Must be fully responsive for mobile (320px), tablet (768px), and desktop (1200px+)
6. Include ALL of these sections: hero, features/benefits, how it works, social proof/testimonials, CTA, footer
7. Use Google Fonts (load via @import in CSS)
8. Add smooth scroll behavior and subtle CSS animations
9. Use a cohesive, professional color palette derived from the business type
10. Make it look like a $10,000 professional landing page
11. Include placeholder content that makes sense for the business
12. NO JavaScript required — pure HTML + CSS only

RESPOND WITH ONLY VALID JSON (no markdown, no code blocks), in this exact format:
{
  "title": "Page title here",
  "html": "COMPLETE HTML document here (escape all quotes and newlines properly)"
}`;

  const result = await model.generateContent([
    { text: systemPrompt },
    { text: `Create a landing page for: ${prompt}` },
  ]);

  const responseText = result.response.text();
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Failed to parse AI response");

  const parsed = JSON.parse(jsonMatch[0]) as { title: string; html: string };
  if (!parsed.title || !parsed.html) throw new Error("Invalid AI response structure");

  return parsed;
}

export async function refineLandingPage(
  currentHtml: string,
  instruction: string
): Promise<string> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const systemPrompt = `You are an expert web designer helping a user refine their AI-generated landing page.

The user will give you their CURRENT HTML and a specific instruction describing what to change.

RULES:
1. Return the COMPLETE updated HTML document — do not omit any sections
2. Only change what the instruction asks for; preserve everything else exactly
3. Keep all existing styles, layout, sections, and content that are not mentioned
4. If asked to change colors, update ALL relevant CSS variables/properties consistently
5. If asked to add a section, insert it in a logical position
6. If asked to change copy/text, update only those text nodes
7. The result must still be a fully valid, self-contained HTML document
8. Maintain the same quality and polish as the original

RESPOND WITH ONLY THE COMPLETE HTML (no JSON wrapper, no markdown, no code blocks, no explanation).
Start your response directly with <!DOCTYPE html>`;

  const result = await model.generateContent([
    { text: systemPrompt },
    {
      text: `CURRENT HTML:\n${currentHtml}\n\nINSTRUCTION: ${instruction}`,
    },
  ]);

  const html = result.response.text().trim();

  // Strip any accidental markdown fences
  const stripped = html
    .replace(/^```html\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!stripped.toLowerCase().startsWith("<!doctype") && !stripped.toLowerCase().startsWith("<html")) {
    throw new Error("AI returned invalid HTML");
  }

  return stripped;
}
