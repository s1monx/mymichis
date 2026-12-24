"use client";

import { useEffect, useRef, useState } from "react";
import { savePhoto } from "@/lib/actions";
import { extensionOf, processImage, type ProcessedImage } from "@/lib/process-image";
import { browserSupabase } from "@/lib/supabase/browser";
import { BUCKET } from "@/lib/supabase/env";
import { parseTags } from "@/lib/text";
import type { Cat } from "@/lib/types";
import { EMPTY_FIELDS, PhotoFields, type Fields } from "./photo-fields";
import { danger, dropzone, primary } from "./ui";

type Draft = { id: string; name: string; image: ProcessedImage; preview: string; fields: Fields; error?: string };

async function publish(draft: Draft) {
  const { full, thumb } = draft.image;
  const path = `${draft.id}/foto.${extensionOf(full.blob)}`;
  const thumbPath = `${draft.id}/mini.${extensionOf(thumb.blob)}`;
  const bucket = browserSupabase().storage.from(BUCKET);
  // upsert: si se cortó a mitad de camino, reintentar pisa lo que ya había subido.
  const uploads = await Promise.all([
    bucket.upload(path, full.blob, { contentType: full.blob.type, cacheControl: "86400", upsert: true }),
    bucket.upload(thumbPath, thumb.blob, { contentType: thumb.blob.type, cacheControl: "86400", upsert: true }),
  ]);
  if (uploads.some((upload) => upload.error)) return { error: "No se pudo subir. Revisá tu conexión y probá otra vez." };
  return savePhoto({
    id: draft.id,
    description: draft.fields.description,
    tags: parseTags(draft.fields.tags),
    catIds: draft.fields.catIds,
    file: { path, thumbPath, width: full.width, height: full.height },
  });
}

export function Uploader({ cats, tags }: { cats: Cat[]; tags: string[] }) {
  const picker = useRef<HTMLInputElement>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [unreadable, setUnreadable] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const [status, setStatus] = useState<string>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (drafts.length === 0) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [drafts.length]);

  async function add(files: File[]) {
    if (busy || files.length === 0) return;
    setBusy(true);
    setUnreadable([]);
    // De a una, para no llenar la memoria del teléfono con fotos enormes.
    for (const [index, file] of files.entries()) {
      setStatus(`Preparando ${index + 1} de ${files.length}…`);
      try {
        const image = await processImage(file);
        const draft = { id: crypto.randomUUID(), name: file.name, image, preview: URL.createObjectURL(image.thumb.blob), fields: EMPTY_FIELDS };
        setDrafts((current) => [...current, draft]);
      } catch {
        setUnreadable((current) => [...current, file.name]);
      }
    }
    setStatus(undefined);
    setBusy(false);
  }

  function remove(draft: Draft) {
    URL.revokeObjectURL(draft.preview);
    setDrafts((current) => current.filter((d) => d.id !== draft.id));
  }

  const change = (id: string, values: Partial<Draft>) =>
    setDrafts((current) => current.map((d) => (d.id === id ? { ...d, ...values } : d)));

  async function publishAll() {
    setBusy(true);
    let done = 0;
    for (const [index, draft] of drafts.entries()) {
      setStatus(`Publicando ${index + 1} de ${drafts.length}…`);
      let error: string | undefined;
      try {
        ({ error } = await publish(draft));
      } catch {
        error = "No se pudo subir. Revisá tu conexión y probá otra vez.";
      }
      if (error) change(draft.id, { error });
      else {
        done++;
        remove(draft);
      }
    }
    setStatus(done === 0 ? undefined : done === 1 ? "Foto publicada" : `${done} fotos publicadas`);
    setBusy(false);
  }

  return (
    <section aria-labelledby="subir">
      <h1 id="subir" className="mb-4 text-2xl font-semibold">Subir fotos</h1>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          void add([...event.dataTransfer.files]);
        }}
        className={`${dropzone} ${over ? "border-tinta bg-nariz" : "border-bruma/50 bg-papel/60"}`}
      >
        <button type="button" disabled={busy} onClick={() => picker.current?.click()} className={primary}>
          Elegir fotos
        </button>
        <p className="text-bruma">También podés arrastrarlas hasta acá.</p>
        <input
          ref={picker}
          type="file"
          accept="image/*"
          multiple
          hidden
          aria-label="Elegir fotos"
          onChange={(event) => {
            const files = [...(event.target.files ?? [])];
            event.target.value = "";
            void add(files);
          }}
        />
      </div>

      {unreadable.length > 0 && (
        <p role="alert" className="mt-4 font-medium text-alerta">
          Este navegador no puede abrir {unreadable.join(", ")}. Si es una foto HEIC de iPhone, subila desde el teléfono o convertila a JPG.
        </p>
      )}

      {drafts.length > 0 && (
        <ul className="mt-6 flex flex-col gap-4">
          {drafts.map((draft) => (
            <li key={draft.id} className="grid gap-5 rounded-2xl bg-papel p-4 sm:grid-cols-[220px_1fr] sm:p-5">
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={draft.preview} alt={`Vista previa de ${draft.name}`} className="max-h-80 w-full rounded-lg object-contain" />
                <button type="button" disabled={busy} onClick={() => remove(draft)} className={`${danger} mt-2`}>Quitar</button>
              </div>
              <div>
                <PhotoFields cats={cats} tags={tags} value={draft.fields} onChange={(fields) => change(draft.id, { fields })} />
                {draft.error && <p role="alert" className="mt-3 font-medium text-alerta">{draft.error}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-4">
        {drafts.length > 0 && (
          <button type="button" disabled={busy} onClick={publishAll} className={primary}>
            {drafts.length === 1 ? "Publicar foto" : `Publicar ${drafts.length} fotos`}
          </button>
        )}
        <p role="status" className="font-medium">{status}</p>
      </div>
    </section>
  );
}
