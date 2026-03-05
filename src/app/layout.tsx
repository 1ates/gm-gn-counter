import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";
import { WalletProvider } from "../context/WalletContext";
import { ThemeProvider } from "../context/ThemeContext";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GM GN Counter",
  description: "Retro-brutalist GM/GN Counter dApp UI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body className={`${geistMono.variable} antialiased`}>
        <WalletProvider>
          <ThemeProvider>
            {/* Sayfa genel kapsayıcı - tema moduna göre arka plan rengi değişir */}
            <div className='min-h-screen flex justify-center px-4 py-8'>
              <div className='app-shell w-full max-w-6xl border border-indigo-500/70'>
                {children}
              </div>
            </div>
          </ThemeProvider>
        </WalletProvider>
      </body>
    </html>
  );
}
