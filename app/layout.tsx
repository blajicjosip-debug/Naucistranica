import type { Metadata, Viewport } from "next";
import { Inter, Literata } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--f-ui", display: "swap" });
const literata = Literata({
  subsets: ["latin", "latin-ext"],
  variable: "--f-knjiga",
  display: "swap",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Svemir znanja",
  description: "Nauči bilo što, na hrvatskom. Tečajevi za učenike i studente, složeni po danima.",
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hr" className={`${inter.variable} ${literata.variable}`}>
      <body>{children}</body>
    </html>
  );
}
