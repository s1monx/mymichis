"use client";

import { useLayoutEffect, useRef } from "react";
import { altText, catsOf, firstLine } from "@/lib/text";
import type { Cat, Photo } from "@/lib/types";
import { CatFace } from "./cat-face";
import { Share } from "./share";

type Props = {
  photo: Photo;
  photos: Photo[];
  cats: Cat[];
  onShow: (photo: Photo) => void;
  onClose: () => void;
  onCat: (name: string) => void;
  onTag: (tag: string) => void;
};

const round = "grid size-11 place-items-center rounded-full bg-papel text-tinta hover:bg-nariz hover:text-sobre-nariz";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function Lightbox({ photo, photos, cats, onShow, onClose, onCat, onTag }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const index = photos.indexOf(photo);
  const previous = photos[index - 1];
  const next = photos[index + 1];
  const inPhoto = catsOf(photo, cats);

  // Layout effect: al cerrar antes de quitarlo de la página, el foco vuelve a donde estaba.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={altText(photo, cats)}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" && previous) onShow(previous);
        if (event.key === "ArrowRight" && next) onShow(next);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-sala text-tinta open:flex open:flex-col lg:open:flex-row"
    >
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center p-3 sm:p-6"
        onClick={(event) => event.target === event.currentTarget && onClose()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={photo.id}
          src={photo.url}
          alt={altText(photo, cats)}
          width={photo.width}
          height={photo.height}
          className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain"
        />
        {previous && (
          <button type="button" aria-label="Foto anterior" onClick={() => onShow(previous)} className={`${round} absolute top-1/2 left-3 -translate-y-1/2`}>
            <Icon d="M15 5l-7 7 7 7" />
          </button>
        )}
        {next && (
          <button type="button" aria-label="Foto siguiente" onClick={() => onShow(next)} className={`${round} absolute top-1/2 right-3 -translate-y-1/2`}>
            <Icon d="M9 5l7 7-7 7" />
          </button>
        )}
        <button type="button" aria-label="Cerrar" onClick={onClose} className={`${round} absolute top-3 right-3`}>
          <Icon d="M6 6l12 12M18 6L6 18" />
        </button>
      </div>

      <div className="flex max-h-[42dvh] shrink-0 flex-col gap-4 overflow-y-auto bg-ventana p-5 lg:max-h-none lg:w-80 lg:p-7">
        {inPhoto.length > 0 && (
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {inPhoto.map((cat) => (
              <li key={cat.id}>
                <button type="button" onClick={() => onCat(cat.name)} className="flex items-center gap-2 font-medium underline-offset-4 hover:underline">
                  <CatFace coat={cat.coat} awake className="size-9" />
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        )}
        {photo.description && <p className="leading-relaxed whitespace-pre-line">{photo.description}</p>}
        {photo.tags.length > 0 && (
          <ul className="-ml-1 flex flex-wrap gap-1">
            {photo.tags.map((tag) => (
              <li key={tag}>
                <button type="button" onClick={() => onTag(tag)} className="rounded-full px-2 py-1 text-sm text-bruma hover:bg-papel hover:text-tinta">
                  #{tag}
                </button>
              </li>
            ))}
          </ul>
        )}
        <Share key={photo.id} path={`/foto/${photo.id}`} text={firstLine(photo) || altText(photo, cats)} />
      </div>
    </dialog>
  );
}
