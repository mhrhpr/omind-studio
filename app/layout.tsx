import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "گل‌نقش | فرش دستباف ترکمن",
  description: "روایت نقش‌های اصیل ترکمن؛ فرش‌های دستباف بافته‌شده با صبر، رنگ و هویت.",
  metadataBase: new URL("https://omind-studio-omidhosseinpour1376-4552.vercel.app"),
  openGraph: {
    title: "گل‌نقش | فرش دستباف ترکمن",
    description: "هر گره، روایتی از یک سرزمین.",
    locale: "fa_IR",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}