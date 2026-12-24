"use client";

import { useState, useTransition } from "react";
import { deletePhoto, savePhoto } from "@/lib/actions";
import { altText, parseTags } from "@/lib/text";
import type { ActionResult, Cat, Photo } from "@/lib/types";
import { Modal } from "./modal";
import { PhotoFields, type Fields } from "./photo-fields";
import { danger, primary, quiet } from "./ui";

export function PhotoManager({ cats, tags, photos }: { cats: Cat[]; tags: string[]; photos: Photo[] }) {
  const [editing, setEditing] = useState<Photo>();
  return (
    <section aria-labelledby="publicadas">
      <h2 id="publicadas" className="mb-4 text-2xl font-semibold">Fotos publicadas ({photos.length})</h2>
      {photos.length === 0 ? (
        <p className="text-bruma">Las fotos que publiques van a aparecer acá para editarlas o borrarlas.</p>
      ) : (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3">
          {photos.map((photo) => (
            <li key={photo.id}>
              <button type="button" onClick={() => setEditing(photo)} className="block aspect-square w-full overflow-hidden rounded-lg bg-papel">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.thumbUrl} alt={`Editar: ${altText(photo, cats)}`} loading="lazy" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {editing && <EditPhoto key={editing.id} photo={editing} cats={cats} tags={tags} onClose={() => setEditing(undefined)} />}
    </section>
  );
}

function EditPhoto({ photo, cats, tags, onClose }: { photo: Photo; cats: Cat[]; tags: string[]; onClose: () => void }) {
  const [fields, setFields] = useState<Fields>({
    description: photo.description,
    tags: photo.tags.join(", "),
    catIds: photo.catIds,
  });
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  const run = (action: () => Promise<ActionResult>) =>
    start(async () => {
      const result = await action();
      if (result.error) setError(result.error);
      else onClose();
    });

  return (
    <Modal title="Editar foto" onClose={onClose}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.thumbUrl} alt={altText(photo, cats)} className="mb-5 max-h-56 rounded-lg" />
      <PhotoFields cats={cats} tags={tags} value={fields} onChange={setFields} />
      {error && <p role="alert" className="mt-4 font-medium text-alerta">{error}</p>}
      {confirming ? (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <p className="w-full font-medium">¿Borrar esta foto? No se puede deshacer.</p>
          <button type="button" disabled={pending} onClick={() => run(() => deletePhoto(photo.id))} className="rounded-full bg-alerta px-5 py-2.5 font-medium text-papel disabled:opacity-60">Borrar foto</button>
          <button type="button" disabled={pending} onClick={() => setConfirming(false)} className={quiet}>Conservar</button>
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => savePhoto({ ...fields, id: photo.id, tags: parseTags(fields.tags) }))}
            className={primary}
          >
            Guardar cambios
          </button>
          <button type="button" disabled={pending} onClick={onClose} className={quiet}>Cancelar</button>
          <button type="button" disabled={pending} onClick={() => setConfirming(true)} className={`${danger} ml-auto`}>Borrar</button>
        </div>
      )}
    </Modal>
  );
}
