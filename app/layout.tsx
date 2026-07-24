import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "红薯生长局｜小红书账号运营工作台",
  description: "从账号定位、选题灵感到笔记创作与数据复盘，一站式管理你的小红书账号。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
