import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AutoActualizadorPWA from "@/components/AutoActualizadorPWA";
import TrackerVisitas from "@/components/TrackerVisitas";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#1E1B4B",
};

export const metadata: Metadata = {
  manifest: "/manifest.json",
  applicationName: "SafePlay",
  title: "SafePlay",
  description: "Seguridad urbana, espacios inclusivos y conectividad familiar en Chile.",
  appleWebApp: {
    capable: true,
    title: "SafePlay",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
};

const GA_MEASUREMENT_ID = "G-8Y1FD5W46F";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="apple-mobile-web-app-title" content="SafePlay" />
        <meta name="application-name" content="SafePlay" />
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}');
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col"><AutoActualizadorPWA /><TrackerVisitas />{children}</body>
    </html>
  );
}
