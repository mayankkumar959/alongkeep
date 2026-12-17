import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "AlongKeep | Household dashboard", description: "Keep track of household warranties, insurance and home services." };
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
