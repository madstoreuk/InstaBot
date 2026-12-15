import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fayniy Svit — каталог товарів",
  description: "Внутрішній каталог і облік товарів магазину Fayniy Svit"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}