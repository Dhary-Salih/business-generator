import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Business Generator",
  description: "Turn any idea into a viable business",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
