import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aman AI",
  description: "Advanced Multimodal AI Assistant",
  icons: {
    icon: "/aman-logo.svg",
    shortcut: "/aman-logo.svg",
    apple: "/aman-logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`antialiased h-dvh w-screen overflow-hidden`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
