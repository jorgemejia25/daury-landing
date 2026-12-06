import { notFound } from "next/navigation";
import { LegalSection } from "@/features/landing/components/organisms/sections/legal";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/page-meta";

export function generateMetadata({ params }: PageProps<"/[lang]/terms">) {
  return pageMetadata(params, "terms");
}

export default async function Terms({ params }: PageProps<"/[lang]/terms">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <LegalSection t={getDictionary(lang)} lang={lang} doc="terms" />;
}
