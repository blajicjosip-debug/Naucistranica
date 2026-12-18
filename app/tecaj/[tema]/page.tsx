import { notFound, redirect } from "next/navigation";
import { razineTeme, teme } from "@/lib/tecajevi";

export const dynamicParams = false;

export function generateStaticParams() {
  return teme().map((t) => ({ tema: t.tema }));
}

/** /tecaj/<tema> vodi na najnižu dostupnu razinu. */
export default async function Tema({ params }: { params: Promise<{ tema: string }> }) {
  const { tema } = await params;
  const prva = razineTeme(tema)[0];
  if (!prva) notFound();
  redirect(`/tecaj/${tema}/${prva.razina}`);
}
