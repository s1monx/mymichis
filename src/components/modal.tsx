"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Layout effect: al cerrar antes de quitarlo de la página, el foco vuelve a donde estaba.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[92dvh] w-[min(34rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl bg-ventana p-5 text-tinta backdrop:bg-sala/70 sm:p-7"
    >
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      {children}
    </dialog>
  );
}
