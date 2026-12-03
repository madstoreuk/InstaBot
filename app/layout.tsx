import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InstaBot — керування магазином",
  description: "Адмін-панель Instagram-магазину"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}