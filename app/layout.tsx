import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ration Desk — Karachi Welfare Portal",
  description: "Monthly ration registration, stock tracking, distribution slips, and reports",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
