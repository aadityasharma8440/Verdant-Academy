import type { Metadata } from "next";
import { AppProviders } from "@/providers/AppProviders";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://corecraftlearn.vercel.app"),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "CoreCraft — Learn. Create. Master.",
    template: "%s | CoreCraft",
  },
  description:
    "Explore expert-led online courses in web development, programming, UI/UX design, data science, and business. Build practical, job-ready skills with guided projects and verifiable certificates.",
  icons: {
    icon: [
      { url: "/images/corecraft-logo.jpg", type: "image/jpeg" },
    ],
    shortcut: "/images/corecraft-logo.jpg",
    apple: [
      { url: "/images/corecraft-logo.jpg", sizes: "180x180", type: "image/jpeg" },
    ],
  },
  openGraph: {
    title: "CoreCraft — Learn. Create. Master.",
    description:
      "Explore expert-led online courses and develop practical, job-ready skills through hands-on learning, guided projects, and verifiable certificates.",
    url: "https://corecraftlearn.vercel.app",
    siteName: "CoreCraft",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/og-image.png",
        width: 1200,
        height: 630,
        alt: "CoreCraft — Learn. Create. Master.",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CoreCraft — Learn. Create. Master.",
    description:
      "Explore expert-led online courses and develop practical, job-ready skills through hands-on learning, guided projects, and verifiable certificates.",
    images: ["/images/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="h-full antialiased font-sans"
    >
      <body className="flex min-h-full flex-col bg-white text-[#1F2937] dark:bg-[#121519] dark:text-[#F3F4F6] transition-colors duration-150">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
