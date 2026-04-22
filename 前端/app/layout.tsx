import type { Metadata } from "next"
import { Fraunces, Noto_Sans_SC, ZCOOL_KuaiLe } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
})

const notoSansSC = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-sc",
  display: "swap",
})

const zcool = ZCOOL_KuaiLe({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-zcool",
  display: "swap",
})

export const metadata: Metadata = {
  title: "焕新盒子 · Refresh Box",
  description: "上传一张角落照片，60 秒拿到 3 套焕新配方。配色 + 可执行指令 + 搜索钥匙。",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-CN" className={`${fraunces.variable} ${notoSansSC.variable} ${zcool.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
