import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FreeScrum - Open Source Scrum & Task Management",
  description: "Open source scrum and task management tool for agile teams",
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