export const COATS = {
  atigrado: "Atigrado",
  naranja: "Naranja",
  negro: "Negro",
  blanco: "Blanco",
  gris: "Gris",
  esmoquin: "Esmoquin",
  calico: "Calicó",
  siames: "Siamés",
} as const;

export type Coat = keyof typeof COATS;

export type Cat = { id: string; name: string; coat: Coat };

export type Photo = {
  id: string;
  description: string;
  tags: string[];
  width: number;
  height: number;
  url: string;
  thumbUrl: string;
  catIds: string[];
};

/** Lo que se manda al guardar una foto. `file` solo va al publicar una nueva. */
export type PhotoInput = {
  id: string;
  description: string;
  tags: string[];
  catIds: string[];
  file?: { path: string; thumbPath: string; width: number; height: number };
};

export type ActionResult = { error: string } | { error?: undefined };
