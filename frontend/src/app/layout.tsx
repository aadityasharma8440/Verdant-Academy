import type { Metadata } from "next";
import { AppProviders } from "@/providers/AppProviders";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://corecraftlearn.vercel.app"),
  title: {
    default: "CoreCraft — Online Courses & Practical Skill Building",
    template: "%s | CoreCraft",
  },
  description:
    "Explore expert-led courses in web development, programming, UI/UX design, data science, and business. Develop practical skills at your own pace.",
  icons: {
    icon: "/images/corecraft-logo.jpg",
    apple: "/images/corecraft-logo.jpg",
  },
  openGraph: {
    title: "CoreCraft — Online Courses & Practical Skill Building",
    description:
      "Explore expert-led courses, develop practical skills, and take the next step in your professional journey.",
    siteName: "CoreCraft",
    type: "website",
    images: [
      {
        url: "/images/corecraft-logo.jpg",
        width: 800,
        height: 800,
        alt: "CoreCraft Learning Platform",
      },
    ],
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
