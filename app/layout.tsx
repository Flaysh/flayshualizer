import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FLAYSHualizer - Audio Reactive Visualizer",
  description: "Chrome-optimized audio-reactive visualizer with TouchDesigner-style aesthetics",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
