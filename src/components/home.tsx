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
      <main className="flex-1">
        {/* Sin JavaScript, o mientras carga, se ve la galería completa. */}
        <Suspense fallback={<GalleryView {...gallery} />}>
          <Gallery {...gallery} />
        </Suspense>
      </main>
      <footer className="py-10 text-sm text-bruma">
        <Link href="/panel" prefetch={false} className="underline-offset-4 hover:underline">
          Administrar fotos
        </Link>
      </footer>
    </div>
  );
}
