/** Categorías de la tienda: las usan el formulario y los botones del listado. Agrega aquí las que necesites. */
export const CATEGORIAS = [
  'Playeras',
  'Blusas',
  'Vestidos',
  'Faldas',
  'Pantalones',
  'Shorts',
  'Chamarras',
  'Sudaderas',
  'Accesorios',
];

/** Da el nombre de la lista aunque se haya guardado distinto (por ejemplo, VESTIDOS es Vestidos). */
export function nombreCategoria(categoria: string): string {
  const texto = categoria.trim();
  return CATEGORIAS.find((c) => c.toLowerCase() === texto.toLowerCase()) ?? texto;
}
