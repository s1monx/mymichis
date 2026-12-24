import sharp from "sharp";
import { getGallery } from "@/lib/gallery";

export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const alt = "Foto de MyMichis";

/** La imagen de la vista previa. En JPEG, porque no todas las apps muestran WebP. */
export default async function PreviewImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { photos } = await getGallery();
  const photo = photos.find((p) => p.id === id);
  const original = photo && (await fetch(photo.url));
  if (!original?.ok) return new Response("Foto no encontrada", { status: 404 });

  // La foto entera, sin recortar a nadie; los costados se llenan con la misma foto desenfocada.
  const file = Buffer.from(await original.arrayBuffer());
  const [background, whole] = await Promise.all([
    sharp(file).resize({ ...size, fit: "cover" }).blur(40).toBuffer(),
    sharp(file).resize({ ...size, fit: "inside" }).toBuffer(),
  ]);
  const image = await sharp(background)
    .composite([{ input: whole }])
    .jpeg({ quality: 78, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(image), {
    headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
