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
  if (!jsonMatch) {
    throw new Error("Failed to parse AI response");
  }

  const parsed = JSON.parse(jsonMatch[0]) as { title: string; html: string };

  if (!parsed.title || !parsed.html) {
    throw new Error("Invalid AI response structure");
  }

  return parsed;
}
