import { notFound } from "next/navigation";
import { LegalSection } from "@/features/landing/components/organisms/sections/legal";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/page-meta";

export function generateMetadata({ params }: PageProps<"/[lang]/privacy">) {
  return pageMetadata(params, "privacy");
}

export default async function Privacy({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <LegalSection t={getDictionary(lang)} lang={lang} doc="privacy" />;
}
