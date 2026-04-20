import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Main Character Check",
  description: "Are you the main character today? Find out.",
  openGraph: {
    title: "Main Character Check",
    description: "Describe your day. Get brutally honest feedback.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
