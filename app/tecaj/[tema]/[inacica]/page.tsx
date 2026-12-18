import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import TecajPregled from "@/components/TecajPregled";
import { inaciceTeme, teme } from "@/lib/tecajevi";

type Parametri = { params: Promise<{ tema: string; inacica: string }> };

export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#fbfaf7" };

/** Samo teme s više inačica imaju zasebne adrese za svaku. */
export function generateStaticParams() {
  return teme()
    .filter((t) => t.inacice.length > 1)
    .flatMap((t) => t.inacice.map((i) => ({ tema: t.tema, inacica: i.id })));
}

export async function generateMetadata({ params }: Parametri): Promise<Metadata> {
  const { tema, inacica } = await params;
  const t = inaciceTeme(tema).find((x) => x.id === inacica);
  return t
    ? { title: `${t.naslov}${t.inacica ? ` (${t.inacica})` : ""} · Svemir znanja`, description: t.podnaslov }
    : {};
}

export default async function StranicaInacice({ params }: Parametri) {
  const { tema, inacica } = await params;
  const sve = inaciceTeme(tema);
  const i = sve.findIndex((x) => x.id === inacica);
  if (i < 0 || sve.length < 2) notFound();
  const iduca = sve[i + 1];
  return (
    <TecajPregled
      tecaj={sve[i]}
      iduca={iduca ? { adresa: `/tecaj/${tema}/${iduca.id}`, naziv: iduca.inacica ?? iduca.naslov } : undefined}
    />
  );
}
