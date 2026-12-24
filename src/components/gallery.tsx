"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import type { Cat, Photo } from "@/lib/types";
import { altText, firstLine, tagKey, usedTags } from "@/lib/text";
import { CatFace } from "./cat-face";
import { Lightbox } from "./lightbox";
import { PhotoWall } from "./photo-wall";

type Data = { cats: Cat[]; photos: Photo[] };
type Filters = { michi: string | null; tag: string | null; foto: string | null };

/** "/foto/<id>" -> "<id>" */
const photoInPath = (path: string) => path.match(/^\/foto\/([^/]+)$/)?.[1] ?? null;

/** La dirección guarda el filtro y la foto abierta, así se pueden compartir. */
export function Gallery(data: Data) {
  const params = useSearchParams();
  const foto = photoInPath(usePathname());
  const open = data.photos.find((photo) => photo.id === foto);
  const title = open ? `${firstLine(open) || altText(open, data.cats)} | MyMichis` : "MyMichis";

  // Abrir o cerrar una foto no recarga la página, así que el nombre de la pestaña se cambia acá.
  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <GalleryView
      {...data}
      filters={{ michi: params.get("michi"), tag: params.get("tag"), foto }}
    />
  );
}

/** Sin `foto`, cambiar el filtro vuelve a la galería. */
function go({ foto = null, ...filters }: Partial<Filters>, mode: "push" | "replace" = "push") {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  const query = params.toString();
  const path = foto ? `/foto/${foto}` : "/";
  window.history[mode === "push" ? "pushState" : "replaceState"](null, "", query ? `${path}?${query}` : path);
}

const NONE: Filters = { michi: null, tag: null, foto: null };

export function GalleryView({ cats, photos, filters = NONE }: Data & { filters?: Filters }) {
  const cat = cats.find((c) => c.name.toLowerCase() === filters.michi?.toLowerCase());
  const tags = usedTags(photos);
  const tag = filters.tag && (tags.find((t) => tagKey(t) === tagKey(filters.tag!)) ?? filters.tag);
  const visible = photos.filter(
    (photo) =>
      (!cat || photo.catIds.includes(cat.id)) && (!tag || photo.tags.includes(tag)),
  );
  const open = photos.find((photo) => photo.id === filters.foto);
  // Un enlace directo puede apuntar a una foto que el filtro actual deja fuera.
  const sequence = open && !visible.includes(open) ? photos : visible;

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:mb-8">
        {cats.length > 0 && (
          <div role="group" aria-label="Filtrar por michi" className="-mx-4 flex gap-2 overflow-x-auto px-2 pt-2 pb-1 sm:-mx-2.5 sm:flex-wrap sm:px-0">
            {cats.map((c) => {
              const selected = c === cat;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => go({ michi: selected ? null : c.name })}
                  className="michi-boton flex min-w-18 shrink-0 flex-col items-center gap-1.5 rounded-2xl py-1.5"
                >
                  <CatFace coat={c.coat} awake={selected} className="size-14" />
                  <span className={`max-w-full truncate rounded-full px-2.5 py-0.5 text-sm font-medium ${selected ? "bg-tinta text-papel" : ""}`}>
                    {c.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        {tags.length > 0 && (
          <div role="group" aria-label="Filtrar por etiqueta" className="-ml-3 flex flex-wrap gap-1">
            {tags.slice(0, 14).map((name) => {
              const selected = name === tag;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => go({ tag: selected ? null : name })}
                  className={`rounded-full px-3 py-1.5 text-sm ${selected ? "bg-nariz font-medium text-sobre-nariz" : "text-bruma hover:bg-papel hover:text-tinta"}`}
                >
                  #{name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {visible.length > 0 ? (
        <PhotoWall photos={visible}>
          {(photo, index) => (
            <button
              type="button"
              onClick={() => go({ foto: photo.id })}
              className="group relative block size-full overflow-hidden rounded-xl bg-papel"
            >
              {/* Las miniaturas ya se generan al subir: no hace falta el optimizador de Next. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.thumbUrl}
                alt={altText(photo, cats)}
                width={photo.width}
                height={photo.height}
                loading={index < 8 ? "eager" : "lazy"}
                decoding="async"
                className="size-full object-cover"
              />
              {photo.description && (
                <span aria-hidden="true" className="absolute bottom-2 left-2 hidden max-w-[calc(100%-1rem)] truncate rounded-lg bg-papel px-2.5 py-1 text-sm font-medium group-hover:block group-focus-visible:block">
                  {firstLine(photo)}
                </span>
              )}
            </button>
          )}
        </PhotoWall>
      ) : (
        <div className="py-20 text-center">
          <p className="text-lg font-medium">
            {photos.length === 0 ? "Todavía no hay fotos." : "No hay fotos con ese filtro."}
          </p>
          {photos.length > 0 && (
            <button type="button" onClick={() => go({ michi: null, tag: null })} className="mt-3 underline underline-offset-4">
              Ver todas las fotos
            </button>
          )}
        </div>
      )}

      {open && (
        <Lightbox
          photo={open}
          photos={sequence}
          cats={cats}
          onShow={(photo) => go({ foto: photo.id }, "replace")}
          onClose={() => go({ foto: null }, "replace")}
          onCat={(name) => go({ michi: name, tag: null, foto: null })}
          onTag={(tag) => go({ michi: null, tag, foto: null })}
        />
      )}
    </>
  );
}
