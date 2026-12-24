"use client";

import { parseTags } from "@/lib/text";
import type { Cat } from "@/lib/types";
import { CatFace } from "./cat-face";
import { input, label } from "./ui";

export type Fields = { description: string; tags: string; catIds: string[] };
export const EMPTY_FIELDS: Fields = { description: "", tags: "", catIds: [] };

type Props = { cats: Cat[]; tags: string[]; value: Fields; onChange: (value: Fields) => void };

export function PhotoFields({ cats, tags, value, onChange }: Props) {
  const set = (change: Partial<Fields>) => onChange({ ...value, ...change });
  const chosen = parseTags(value.tags, tags);
  return (
    <div className="flex flex-col gap-4">
      {cats.length > 0 && (
        <fieldset>
          <legend className={label}>¿Quién sale en la foto? (opcional)</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {cats.map((cat) => {
              const selected = value.catIds.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    set({ catIds: selected ? value.catIds.filter((id) => id !== cat.id) : [...value.catIds, cat.id] })
                  }
                  className={`michi-boton flex items-center gap-2 rounded-full border py-1 pr-4 pl-2 font-medium ${selected ? "border-tinta bg-nariz text-sobre-nariz" : "border-bruma/40"}`}
                >
                  <CatFace coat={cat.coat} awake={selected} className="size-8" />
                  {cat.name}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      <label className={label}>
        Descripción (opcional)
        <textarea value={value.description} maxLength={2200} rows={3} onChange={(e) => set({ description: e.target.value })} className={input} />
      </label>
      <div>
        <label className={label}>
          Etiquetas (opcional)
          <input value={value.tags} placeholder="Tocá las de abajo o escribí otras, separadas por comas" onChange={(e) => set({ tags: e.target.value })} className={input} />
        </label>
        <div role="group" aria-label="Etiquetas para agregar" className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((tag) => {
            const selected = chosen.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={selected}
                onClick={() => set({ tags: (selected ? chosen.filter((t) => t !== tag) : [...chosen, tag]).join(", ") })}
                className={`rounded-full border px-3 py-1.5 text-sm ${selected ? "border-tinta bg-nariz font-medium text-sobre-nariz" : "border-bruma/40 bg-ventana text-bruma hover:text-tinta"}`}
              >
                #{tag}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
