import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import TecajPregled from "@/components/TecajPregled";
import { sviTecajevi, tecaj } from "@/lib/tecajevi";

export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#fbfaf7" };

export function generateStaticParams() {
  return sviTecajevi().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = tecaj((await params).slug);
  return t ? { title: `${t.naslov} · Svemir znanja`, description: t.podnaslov } : {};
}

export default async function StranicaTecaja({ params }: { params: Promise<{ slug: string }> }) {
  const t = tecaj((await params).slug);
  if (!t) notFound();
  return <TecajPregled tecaj={t} />;
}
