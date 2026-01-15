import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Providers from "@/components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Blog Editor - AI로 블로그 글 작성",
  description: "AI 프롬프트를 입력하면 블로그 포스팅 글과 이미지를 자동으로 생성하고, 에디터에서 편집할 수 있는 도구입니다.",
  keywords: ["AI", "블로그", "에디터", "GPT", "콘텐츠 생성", "DALL-E"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
