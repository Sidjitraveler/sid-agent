import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SidGPT",
  description: "An AI that thinks like Sid — chat, campaign review, travel, copy.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
