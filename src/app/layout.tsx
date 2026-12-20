import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteFrame } from "@/components/site-frame";
import { PageTransition } from "@/components/reveal";
import { ScrollProgress } from "@/components/scroll-progress";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "MentorLagbe — Find the right mentor. Find your momentum.",
  description:
    "A thoughtful tuition and mentorship platform connecting ambitious learners with trusted tutors across Bangladesh.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  openGraph: {
    title: "MentorLagbe — Better learning starts here",
    description:
      "Find qualified tutors, discover tuition batches and build a learning journey that fits you.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <ScrollProgress />
          <PageTransition>
            <SiteFrame>{children}</SiteFrame>
            <Toaster position="top-right" richColors closeButton />
          </PageTransition>
        </ThemeProvider>
      </body>
    </html>
  );
}
