import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CRM Shop Tracker",
  description: "Учет прибыли магазина",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="antialiased bg-gray-50 min-h-screen">
        {children}
      </body>
    </html>
  );
}
