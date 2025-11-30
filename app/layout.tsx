import React from "react";
import type { Metadata } from "next";
// import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import DashboardLayout from "@/components/dashboard-layout";
import Providers from "@/providers/QuertClientProvider";

// const _geist = Geist({ subsets: ["latin"] });
// const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CMIS Admin Portal - Texas A&M",
  description:
    "Council of Management Information Systems Administration Portal",
  icons: {
    icon: "/icon.svg",
  },
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased`}>
        {/* <DashboardLayout>{children}</DashboardLayout> */}
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
