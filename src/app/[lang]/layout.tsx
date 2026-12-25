import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { MotionProvider } from "@/features/site/components/motion-provider";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { site } from "@/data/site";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    metadataBase: new URL(site.url),
    title: `${site.name} | ${t.meta.title}`,
    description: t.meta.description,
    alternates: {
      canonical: `${basePath}/${lang}/`,
      languages: Object.fromEntries(locales.map((l) => [l, `${basePath}/${l}/`])),
    },
    openGraph: {
      title: `${site.name} | ${t.meta.title}`,
      description: t.meta.description,
      locale: lang,
      type: "website",
      images: [`${basePath}/colombo-skyline.jpg`],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <div lang={lang} data-lang={lang}>
      <MotionProvider>{children}</MotionProvider>
    </div>
  );
}
