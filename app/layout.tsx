import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./prototype-art.css";
export const metadata: Metadata = { title: "AlongKeep | Household dashboard", description: "Keep track of household warranties, insurance and home services." };
export const viewport: Viewport = { themeColor: "#0b5d4b" };
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html>; }
