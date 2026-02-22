import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
// We must import AuthProvider in a client component wrapper or make layout client-side. 
// For simplicity in App Router, we usually make a providers wrapper.
import Providers from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Key Worker Records",
  description: "Alyson House Key Worker Record App",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
