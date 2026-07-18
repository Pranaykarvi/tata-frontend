import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "iRA Intelligence Network",
  description:
    "Fleet-consensus road intelligence — Marathahalli → Silk Board, Bengaluru",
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
