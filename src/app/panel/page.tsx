import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CatManager } from "@/components/cat-manager";
import { PanelSkeleton } from "@/components/panel-skeleton";
import { PhotoManager } from "@/components/photo-manager";
import { quiet } from "@/components/ui";
import { Uploader } from "@/components/uploader";
import { signOut } from "@/lib/actions";
import { getGallery } from "@/lib/gallery";
import { isOwner } from "@/lib/supabase/server";
import { suggestedTags } from "@/lib/text";

export const metadata: Metadata = { title: "Administrar fotos", robots: { index: false } };

export default function Panel() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3 py-6">
        <Link href="/" className="font-marca text-4xl leading-none">MyMichis</Link>
        <form action={signOut}>
          <button type="submit" className={quiet}>Salir</button>
        </form>
      </header>
      <Suspense fallback={<PanelSkeleton />}>
        <PanelContent />
      </Suspense>
    </div>
  );
}

async function PanelContent() {
  if (!(await isOwner())) redirect("/entrar");
  const { cats, photos } = await getGallery();
  const tags = suggestedTags(photos);
  return (
    <main className="flex flex-col gap-14">
      <Uploader cats={cats} tags={tags} />
      <CatManager cats={cats} />
      <PhotoManager cats={cats} tags={tags} photos={photos} />
    </main>
  );
}
