import type { Metadata, Viewport } from "next";
import { notFound, redirect } from "next/navigation";
import TecajPregled from "@/components/TecajPregled";
import { inaciceTeme, teme } from "@/lib/tecajevi";

type Parametri = { params: Promise<{ tema: string }> };

export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#fbfaf7" };

export function generateStaticParams() {
  return teme().map((t) => ({ tema: t.tema }));
}

export async function generateMetadata({ params }: Parametri): Promise<Metadata> {
  const t = inaciceTeme((await params).tema)[0];
  return t ? { title: `${t.naslov} · Svemir znanja`, description: t.podnaslov } : {};
}

/** Tema s jednim tečajem prikazuje se ovdje; tema s više inačica vodi na prvu. */
export default async function Tema({ params }: Parametri) {
  const { tema } = await params;
  const sve = inaciceTeme(tema);
  if (!sve.length) notFound();
  if (sve.length > 1) redirect(`/tecaj/${tema}/${sve[0].id}`);
  return <TecajPregled tecaj={sve[0]} />;
}
