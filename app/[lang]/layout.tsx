import type { Metadata } from "next";
import { Space_Grotesk, Unbounded } from "next/font/google";
import { notFound } from "next/navigation";
import { content, locales, name, type Locale } from "../../content/site";
import "../globals.css";
import "../holo.css";

const sans = Space_Grotesk({ subsets: ["latin"], variable: "--font-sans" });
const display = Unbounded({ subsets: ["latin"], variable: "--font-display" });

type Props = { params: Promise<{ lang: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = content[(await params).lang as Locale];
  return t ? { title: `${name} | ${t.title}`, description: t.intro } : {};
}

export default async function RootLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!locales.includes(lang as Locale)) notFound();

  return (
    <html lang={lang} className={`${sans.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
