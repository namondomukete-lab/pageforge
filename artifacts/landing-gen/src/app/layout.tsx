import type { Metadata } from "next";
import "./globals.css";
import SplashScreen from "@/components/splash-screen";

export const metadata: Metadata = {
  title: "PageForge — AI Landing Page Generator",
  description:
    "Generate stunning, fully editable landing pages with AI in seconds. Powered by Gemini.",
  keywords: ["landing page", "AI generator", "website builder", "no-code"],
  openGraph: {
    title: "PageForge — AI Landing Page Generator",
    description: "Generate stunning landing pages with AI in seconds.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <SplashScreen />
        {children}
      </body>
    </html>
  );
}
