/**
 * Redibuja la foto en el navegador antes de subirla. Así pesa mucho menos y, sobre
 * todo, el archivo nuevo no lleva los datos ocultos del original (ubicación GPS,
 * modelo de cámara, fecha).
 */
const FULL = 1800;
const THUMB = 640;

async function encode(source: ImageBitmap, maxSide: number, quality: number) {
  const scale = Math.min(1, maxSide / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff"; // por si es un PNG transparente y termina en JPEG
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, canvas.width, canvas.height);

  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  let blob = await toBlob("image/webp");
  // Safari no sabe crear WebP y devuelve un PNG enorme: en ese caso, JPEG.
  if (blob?.type !== "image/webp") blob = await toBlob("image/jpeg");
  if (!blob) throw new Error("El navegador no pudo procesar la imagen");
  return { blob, width: canvas.width, height: canvas.height };
}

export async function processImage(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const full = await encode(bitmap, FULL, 0.82);
    const thumb = await encode(bitmap, THUMB, 0.78);
    return { full, thumb };
  } finally {
    bitmap.close();
  }
}

export type ProcessedImage = Awaited<ReturnType<typeof processImage>>;

export const extensionOf = (blob: Blob) => (blob.type === "image/webp" ? "webp" : "jpg");
