// D24 · Varias áreas responsables por recomendación. El backend las guarda unidas con "; " (common/areas.ts)
// y además las manda como lista en areasResponsables.

export const MAX_AREAS = 10;

/** Áreas de una recomendación: la lista nueva o, si viene de una versión anterior, el texto separado. */
export const areasDe = (r: { areasResponsables?: string[]; areaResponsable: string | null }): string[] =>
  r.areasResponsables ?? [...new Set((r.areaResponsable ?? "").split(";").map((a) => a.trim()).filter(Boolean))];
