/**
 * Redibuja la foto en el navegador antes de subirla. Así pesa mucho menos y, sobre
 * todo, el archivo nuevo no lleva los datos ocultos del original (ubicación GPS,
 * modelo de cámara, fecha).
 */
const FULL = 1800;
const THUMB = 640;

const toBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

/** Safari no sabe crear WebP: devuelve un PNG. Se prueba una sola vez, con una imagen mínima. */
let createsWebp: Promise<boolean> | undefined;
function canCreateWebp() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  return (createsWebp ??= toBlob(canvas, "image/webp").then((blob) => blob?.type === "image/webp"));
}

/** Para los navegadores que no saben crear WebP. El conversor se descarga solo si hace falta. */
async function convertToWebp(pixels: ImageData, quality: number) {
  const { default: encodeWebp } = await import("@jsquash/webp/encode");
  return new Blob([await encodeWebp(pixels, { quality: Math.round(quality * 100) })], { type: "image/webp" });
}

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

  let blob: Blob | null;
  try {
    blob = (await canCreateWebp())
      ? await toBlob(canvas, "image/webp", quality)
      : await convertToWebp(context.getImageData(0, 0, canvas.width, canvas.height), quality);
  } catch {
    blob = await toBlob(canvas, "image/jpeg", quality); // si el conversor falla, la foto se sube igual
  }
  if (!blob) throw new Error("El navegador no pudo procesar la imagen");
  return { blob, width: canvas.width, height: canvas.height };
}

export async function processImage(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const full = await encode(bitmap, FULL, 0.85);
    const thumb = await encode(bitmap, THUMB, 0.78);
    return { full, thumb };
  } finally {
    bitmap.close();
  }
}

export type ProcessedImage = Awaited<ReturnType<typeof processImage>>;

export const extensionOf = (blob: Blob) => (blob.type === "image/webp" ? "webp" : "jpg");
