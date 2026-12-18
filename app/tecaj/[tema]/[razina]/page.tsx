import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import TecajPregled from "@/components/TecajPregled";
import { razina as podaciRazine } from "@/lib/razine";
import { razineTeme, sviTecajevi, tecaj } from "@/lib/tecajevi";

type Parametri = { params: Promise<{ tema: string; razina: string }> };

export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#fbfaf7" };

export function generateStaticParams() {
  return sviTecajevi().map((t) => ({ tema: t.tema, razina: t.razina }));
}

export async function generateMetadata({ params }: Parametri): Promise<Metadata> {
  const { tema, razina } = await params;
  const t = tecaj(tema, razina);
  return t
    ? { title: `${t.naslov} (${podaciRazine(t.razina).naziv}) · Svemir znanja`, description: t.podnaslov }
    : {};
}

export default async function StranicaTecaja({ params }: Parametri) {
  const { tema, razina } = await params;
  const t = tecaj(tema, razina);
  if (!t) notFound();
  const dostupne = razineTeme(tema).map((r) => r.razina);
  return <TecajPregled tecaj={t} dostupneRazine={dostupne} />;
}
