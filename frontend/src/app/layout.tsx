import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProviderClient } from "@/lib/auth-provider-client";
import { SettingsProvider } from "@/lib/settings-context";
import { ToastProvider } from "@/components/ui/glass-toaster";
import AIChatbot from "@/components/AIChatbot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Travel Pakistan | Tour & Travel Agency",
  description:
    "Discover the beauty of Pakistan with our premium tour packages. Explore Hunza, Skardu, Swat, Naran, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen antialiased">
        <div className="blob-1" />
        <div className="blob-2" />
        <div className="blob-3" />
        <AuthProviderClient>
          <SettingsProvider>
            <ToastProvider>{children}</ToastProvider>
          </SettingsProvider>
          <AIChatbot />
        </AuthProviderClient>
      </body>
    </html>
  );
}
