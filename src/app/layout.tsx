import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Personal Portfolio — K PRAVEEN | ECE & Intelligent Systems",
    template: "%s | K PRAVEEN",
  },
  description:
    "Personal engineering portfolio of K PRAVEEN, a first-year Electronics and Communication Engineering student at KPR Institute of Engineering and Technology (KPRIET), exploring electronics, AI, hardware, software, and interactive 3D systems.",
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#07172D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-navy-900 text-slate-100 antialiased selection:bg-electric-blue/35 selection:text-white">
        {children}
      </body>
    </html>
  );
}
