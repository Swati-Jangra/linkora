import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Linkora — Create. Schedule. Publish. Grow.",
  description:
    "Use AI to generate authentic LinkedIn content, schedule your posts, and build your personal brand consistently.",
  openGraph: {
    title: "Linkora",
    description:
      "Use AI to generate authentic LinkedIn content, schedule your posts, and build your personal brand consistently.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Linkora",
    description:
      "Use AI to generate authentic LinkedIn content, schedule your posts, and build your personal brand consistently.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
