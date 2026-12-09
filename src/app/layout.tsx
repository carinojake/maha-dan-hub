import type { Metadata } from "next";
import { Noto_Sans_Thai, Noto_Serif_Thai, JetBrains_Mono } from "next/font/google";
import { SwCleanup } from "@/components/SwCleanup";
import "./globals.css";

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-sans",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const notoSerifThai = Noto_Serif_Thai({
  variable: "--font-serif",
  subsets: ["thai", "latin"],
  weight: ["400", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "มหาแดนพันภพ: ผนึกกระบี่สะบั้นสวรรค์ | Master Hub",
  description:
    "Hybrid Lore & Project Control Hub — เว็บไซต์แม่ 《มหาแดนพันภพ》 逆天改命 ศูนย์รวมจักรวาล 4 ภพภูมิ ตัวละคร อาวุธ สกิล และกฎสวรรค์ C-001–C-023 (World Bible v1.3)",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="th"
      className={`${notoSansThai.variable} ${notoSerifThai.variable} ${jetbrainsMono.variable} h-full dark`}
    >
      <body className="min-h-full flex flex-col bg-[#0B0B0E] text-[#EDE9E3] antialiased selection:bg-[#962D2D] selection:text-white">
        <SwCleanup />
        {children}
      </body>
    </html>
  );
}
