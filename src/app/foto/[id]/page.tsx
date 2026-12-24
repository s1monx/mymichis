import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Home } from "@/components/home";
import { getGallery } from "@/lib/gallery";
import { altText, firstLine } from "@/lib/text";

/** Lo que muestran WhatsApp y las redes al compartir una foto (la imagen: opengraph-image). */
export async function generateMetadata({ params }: PageProps<"/foto/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { cats, photos } = await getGallery();
  const photo = photos.find((p) => p.id === id);
  if (!photo) return { title: "Foto no encontrada", robots: { index: false } };

  const title = firstLine(photo) || altText(photo, cats);
  const rest = photo.description.split("\n").slice(1).join(" ").trim();
  const description = rest || "Una foto de MyMichis.";
  return {
    title,
    description,
    openGraph: { title, description, siteName: "MyMichis", locale: "es", type: "article" },
    twitter: { card: "summary_large_image" },
  };
}

export default function PhotoPage() {
  return (
    <>
      {/* La galería abre la foto según la dirección. */}
      <Home />
      <Suspense fallback={null}>
        <PerVisit />
      </Suspense>
    </>
  );
}

/** Le avisa a Next que los metadatos dependen de cada visita (la foto que se pide). */
async function PerVisit() {
  await connection();
  return null;
}
