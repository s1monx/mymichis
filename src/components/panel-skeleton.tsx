import { dropzone, primary } from "./ui";

/**
 * Lo que se ve en el panel mientras llegan los datos: la misma página, con siluetas donde
 * van los michis y las fotos. Las medidas copian a las reales para que nada salte.
 */
export function PanelSkeleton() {
  return (
    <main aria-busy="true" className="flex flex-col gap-14">
      <p className="sr-only">Cargando tus fotos</p>
      <section>
        <h1 className="mb-4 text-2xl font-semibold">Subir fotos</h1>
        <div className={`${dropzone} border-bruma/50 bg-papel/60`}>
          <span className={primary}>Elegir fotos</span>
          <p className="text-bruma">También podés arrastrarlas hasta acá.</p>
        </div>
        <div className="mt-5" />
      </section>
      <section>
        <h2 className="mb-4 text-2xl font-semibold">Tus michis</h2>
        <div className="flex flex-wrap gap-2">
          {["w-40", "w-28", "w-32"].map((width) => (
            <div key={width} className={`h-13 rounded-full bg-papel ${width}`} />
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-4 text-2xl font-semibold">Fotos publicadas</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3">
          {Array.from({ length: 10 }, (_, index) => (
            <div key={index} className="aspect-square rounded-lg bg-papel" />
          ))}
        </div>
      </section>
    </main>
  );
}
