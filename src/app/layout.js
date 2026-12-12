import { Inter } from "next/font/google";
import "./globals.css";
import clsx from "clsx"
import FireFliesBackground from "@/components/FireFliesBackground";
import Sound from "@/components/Sound";
import MotionProvider from "@/components/MotionProvider";
import { Analytics } from "@vercel/analytics/react"
import { SpeedInsights } from "@vercel/speed-insights/next"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter"
});

export const metadata = {
  metadataBase: new URL("https://www.alecbytes.com"),
  title: "Alec Patterson | Software Developer",
  description:
    "Portfolio of Alec Patterson, a software developer working with C#, .NET, Angular, SQL Server, and AI-assisted software engineering.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={clsx(inter.variable, "bg-background text-foreground font-inter")}>
        <MotionProvider>
          {children}
          <FireFliesBackground />
          <Sound />
        </MotionProvider>
      <Analytics />
      <SpeedInsights/>
      </body>
    </html>
  );
}
