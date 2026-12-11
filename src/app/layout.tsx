import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dingdong — Real-Time Chat, Groups & HD Calls",
  description: "Fast, free real-time communication platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}
