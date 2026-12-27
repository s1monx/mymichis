import Link from "next/link";
import { Suspense } from "react";
import { getGallery } from "@/lib/gallery";
import { Gallery, GalleryView } from "./gallery";

/** La galería. La usan el inicio y la dirección propia de cada foto. */
export async function Home() {
  const gallery = await getGallery();
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1720px] flex-col px-4 sm:px-8">
      <header className="pt-6 pb-3 sm:pt-9">
        <h1 className="font-marca text-5xl leading-none sm:text-7xl">MyMichis</h1>
      </header>
      {/* El espacio de abajo evita que la burbuja tape la última foto. */}
      <main className="flex-1 pb-24 sm:pb-28">
        {/* Sin JavaScript, o mientras carga, se ve la galería completa. */}
        <Suspense fallback={<GalleryView {...gallery} />}>
          <Gallery {...gallery} />
        </Suspense>
      </main>
      <Link
        href="/panel"
        prefetch={false}
        aria-label="Administrar fotos"
        title="Administrar fotos"
        className="fixed right-4 bottom-4 z-10 grid size-14 place-items-center rounded-full bg-nariz text-sobre-nariz shadow-lg shadow-tinta/25 sm:right-8 sm:bottom-8 sm:size-16"
      >
        <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </Link>
    </div>
  );
}
