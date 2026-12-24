"use client";

import { useState, useTransition } from "react";
import { deleteCat, saveCat } from "@/lib/actions";
import { COATS, type ActionResult, type Cat, type Coat } from "@/lib/types";
import { CatFace } from "./cat-face";
import { Modal } from "./modal";
import { danger, input, label, primary, quiet } from "./ui";

export function CatManager({ cats }: { cats: Cat[] }) {
  const [editing, setEditing] = useState<Cat | "nuevo">();
  return (
    <section aria-labelledby="michis">
      <h2 id="michis" className="mb-4 text-2xl font-semibold">Tus michis</h2>
      <ul className="flex flex-wrap items-center gap-2">
        {cats.map((cat) => (
          <li key={cat.id}>
            <button type="button" aria-label={`Editar a ${cat.name}`} onClick={() => setEditing(cat)} className="michi-boton flex items-center gap-2.5 rounded-full bg-papel py-1.5 pr-5 pl-2.5 font-medium">
              <CatFace coat={cat.coat} className="size-10" />
              {cat.name}
            </button>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => setEditing("nuevo")} className="rounded-full border-2 border-dashed border-bruma/50 px-5 py-3 font-medium hover:bg-papel">
            Agregar michi
          </button>
        </li>
      </ul>
      {editing && <EditCat cat={editing === "nuevo" ? undefined : editing} onClose={() => setEditing(undefined)} />}
    </section>
  );
}

function EditCat({ cat, onClose }: { cat?: Cat; onClose: () => void }) {
  const [name, setName] = useState(cat?.name ?? "");
  const [coat, setCoat] = useState<Coat>(cat?.coat ?? "atigrado");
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
    <Modal title={cat ? `Editar a ${cat.name}` : "Agregar michi"} onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          run(() => saveCat({ id: cat?.id, name, coat }));
        }}
      >
        <label className={label}>
          Nombre
          <input value={name} maxLength={40} required onChange={(e) => setName(e.target.value)} className={input} />
        </label>
        <fieldset className="mt-5">
          <legend className={label}>Pelaje</legend>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {(Object.keys(COATS) as Coat[]).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === coat}
                onClick={() => setCoat(option)}
                className={`michi-boton flex flex-col items-center gap-1 rounded-xl border-2 bg-papel px-1 pt-3 pb-2 text-sm font-medium ${option === coat ? "border-tinta" : "border-transparent"}`}
              >
                <CatFace coat={option} awake={option === coat} className="size-12" />
                {COATS[option]}
              </button>
            ))}
          </div>
        </fieldset>
        {error && <p role="alert" className="mt-4 font-medium text-alerta">{error}</p>}
        {cat && confirming ? (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <p className="w-full font-medium">¿Borrar a {cat.name}? Sus fotos se quedan, pero sin su nombre.</p>
            <button type="button" disabled={pending} onClick={() => run(() => deleteCat(cat.id))} className="rounded-full bg-alerta px-5 py-2.5 font-medium text-papel disabled:opacity-60">Borrar michi</button>
            <button type="button" disabled={pending} onClick={() => setConfirming(false)} className={quiet}>Conservar</button>
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button type="submit" disabled={pending} className={primary}>{cat ? "Guardar cambios" : "Agregar michi"}</button>
            <button type="button" disabled={pending} onClick={onClose} className={quiet}>Cancelar</button>
            {cat && <button type="button" disabled={pending} onClick={() => setConfirming(true)} className={`${danger} ml-auto`}>Borrar</button>}
          </div>
        )}
      </form>
    </Modal>
  );
}
