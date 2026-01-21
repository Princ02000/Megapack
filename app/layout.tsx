import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { ConditionalNav } from "@/components/conditional-nav"
import { OfflineIndicator } from "@/components/offline-indicator"
import { Toaster } from "@/components/ui/sonner"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Job Card Management System - Mega Pak Zimbabwe",
  description: "Digital job card management system for production, artisans, and engineering workflow",
  generator: "Next.js",
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    viewportFit: "cover", // For notched devices
  },
  icons: {
    icon: [
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased bg-zinc-50 min-h-screen`}>
        <div className="min-h-screen pb-safe">
          <ConditionalNav />
          <OfflineIndicator />
          {children}
        </div>
        <Toaster position="top-center" expand={false} richColors closeButton />
        <Analytics />
      </body>
    </html>
  )
}
