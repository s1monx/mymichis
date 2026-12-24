import type { CSSProperties, ReactNode } from "react";
import type { Photo } from "@/lib/types";

/** Alto en unidades de 1/40 de columna; las fotos muy alargadas se recortan solo en el muro. */
function rows(photo: Photo) {
  const ratio = Math.min(1.9, Math.max(0.55, photo.height / photo.width));
  return Math.round(ratio * 40) + 2;
}

export function PhotoWall({ photos, children }: { photos: Photo[]; children: (photo: Photo, index: number) => ReactNode }) {
  return (
    <div className="muro-marco">
      <ul className="muro">
        {photos.map((photo, index) => (
          <li key={photo.id} style={{ "--filas": rows(photo) } as CSSProperties}>
            {children(photo, index)}
          </li>
        ))}
      </ul>
    </div>
  );
}
