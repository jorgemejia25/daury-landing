import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "@/styles/globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const body = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });

export const metadata: Metadata = {
  title: "Reporte de cuidado · Daury",
  description: "Reporte compartido por una familia con su profesional de salud.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ReportLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es" className={`${display.variable} ${body.variable} print:bg-white`}><body className="print:bg-white">{children}</body></html>;
}
